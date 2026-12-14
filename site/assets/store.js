(() => {
  "use strict";
  const DB_NAME = "inevitable-workspace";
  const DB_VERSION = 1;
  const STORE_NAME = "workspace";
  const FALLBACK_KEY = "inevitable.workspace.v1";
  const COLLECTIONS = ["cases", "sources", "monitors", "tasks", "audit"];
  let dbPromise;
  let state;
  let storageMode = "indexeddb";

  const now = () => new Date().toISOString();
  const uid = prefix => prefix + "-" + (window.crypto && crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2, 10)).toUpperCase();
  const clone = value => JSON.parse(JSON.stringify(value));
  const emptyState = () => ({schemaVersion:1,createdAt:now(),updatedAt:now(),cases:[],sources:[],monitors:[],tasks:[],audit:[]});

  function openDb() {
    if (!("indexedDB" in window)) return Promise.reject(new Error("IndexedDB unavailable"));
    if (!dbPromise) dbPromise = new Promise((resolve,reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) db.createObjectStore(STORE_NAME);
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error("Database open failed"));
      request.onblocked = () => reject(new Error("Database upgrade blocked"));
    });
    return dbPromise;
  }

  async function readPersisted() {
    try {
      const db = await openDb();
      const value = await new Promise((resolve,reject) => {
        const tx = db.transaction(STORE_NAME,"readonly");
        const request = tx.objectStore(STORE_NAME).get("current");
        request.onsuccess = () => resolve(request.result || null);
        request.onerror = () => reject(request.error);
      });
      if (value) return value;
    } catch (_) {}
    try {
      const raw = localStorage.getItem(FALLBACK_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) { return null; }
  }

  async function persist(value) {
    value.updatedAt = now();
    try {
      const db = await openDb();
      await new Promise((resolve,reject) => {
        const tx = db.transaction(STORE_NAME,"readwrite");
        tx.objectStore(STORE_NAME).put(value,"current");
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error || new Error("Database write aborted"));
      });
      try { localStorage.removeItem(FALLBACK_KEY); } catch (_) {}
      storageMode = "indexeddb";
      return storageMode;
    } catch (_) {
      try {
        localStorage.setItem(FALLBACK_KEY,JSON.stringify(value));
        storageMode = "localstorage";
        return storageMode;
      } catch (error) {
        throw new Error("Не удалось сохранить данные в этом браузере: " + error.message);
      }
    }
  }

  function normalize(value) {
    const next = value && typeof value === "object" ? value : emptyState();
    next.schemaVersion = 1;
    COLLECTIONS.forEach(name => { if (!Array.isArray(next[name])) next[name] = []; });
    next.createdAt = next.createdAt || now();
    next.updatedAt = next.updatedAt || now();
    return next;
  }

  function emit(action, collection) {
    window.dispatchEvent(new CustomEvent("inevitable:data-changed",{detail:{action,collection,state:clone(state)}}));
  }

  function log(action, collection, recordId, summary) {
    state.audit.unshift({id:uid("LOG"),action,collection:collection || "",recordId:recordId || "",summary:String(summary || "").slice(0,240),at:now()});
    state.audit = state.audit.slice(0,300);
  }

  async function init() {
    state = normalize(await readPersisted() || emptyState());
    await persist(state);
    return getState();
  }

  function getState() {
    return clone(state || emptyState());
  }

  async function create(collection, fields) {
    if (!["cases","sources","monitors","tasks"].includes(collection)) throw new Error("Unknown collection");
    const record = Object.assign({},fields,{id:uid(collection.slice(0,-1).toUpperCase()),createdAt:now(),updatedAt:now()});
    state[collection].unshift(record);
    log("CREATE",collection,record.id,record.title || record.name || "Новая запись");
    await persist(state);
    emit("CREATE",collection);
    return clone(record);
  }

  async function update(collection, recordId, fields) {
    if (!["cases","sources","monitors","tasks"].includes(collection)) throw new Error("Unknown collection");
    const record = state[collection].find(item => item.id === recordId);
    if (!record) throw new Error("Запись не найдена");
    Object.assign(record,fields,{updatedAt:now()});
    log("UPDATE",collection,recordId,record.title || "Изменение записи");
    await persist(state);
    emit("UPDATE",collection);
    return clone(record);
  }

  async function remove(collection, recordId) {
    if (!["cases","sources","monitors","tasks"].includes(collection)) throw new Error("Unknown collection");
    const index = state[collection].findIndex(item => item.id === recordId);
    if (index < 0) return false;
    const record = state[collection].splice(index,1)[0];
    log("DELETE",collection,recordId,record.title || "Удалена запись");
    await persist(state);
    emit("DELETE",collection);
    return true;
  }

  async function importBackup(input) {
    const incoming = typeof input === "string" ? JSON.parse(input) : input;
    if (!incoming || typeof incoming !== "object" || incoming.schemaVersion !== 1) throw new Error("Неподдерживаемый формат резервной копии.");
    const next = normalize(incoming);
    const total = next.cases.length + next.sources.length + next.monitors.length + next.tasks.length;
    if (total > 10000) throw new Error("В резервной копии слишком много записей.");
    ["cases","sources","monitors","tasks"].forEach(name => {
      next[name] = next[name].filter(item => item && typeof item === "object" && typeof item.id === "string" && typeof item.title === "string");
    });
    next.audit = next.audit.filter(item => item && typeof item === "object").slice(0,300);
    state = next;
    log("IMPORT","workspace","","Импорт резервной копии");
    await persist(state);
    emit("IMPORT","workspace");
    return getState();
  }

  async function clearAll() {
    state = emptyState();
    log("RESET","workspace","","Локальное рабочее пространство очищено");
    await persist(state);
    emit("RESET","workspace");
  }

  async function exportBackup() {
    const data = getState();
    data.exportedAt = now();
    return JSON.stringify(data,null,2);
  }

  const getStorageMode = () => storageMode;
  window.InevitableStore = {init,getState,create,update,remove,importBackup,clearAll,exportBackup,getStorageMode};
})();

[executed on device: SMK_DOMTIGO (26f0a9db-473e-4880-a51e-7e644784bc07)]