(() => {
  "use strict";
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const Store = window.InevitableStore;
  const panels = $$(".view-panel");
  const navButtons = $$(".side-link");
  const sidebar = $("#sidebar");
  const mobileMenu = $("#mobile-menu");
  const modal = $("#modal-backdrop");
  const form = $("#demo-form");
  const toast = $("#toast");
  const search = $("#command-search");
  const titleField = $("#field-title");
  const secondaryField = $("#field-secondary");
  const urlField = $("#field-url");
  const statusField = $("#field-status");
  const dueField = $("#field-due");
  const caseField = $("#field-case");
  const frequencyField = $("#field-frequency");
  let modalType = "";
  let editingId = "";
  let caseFilter = "all";
  let state = null;
  let toastTimer = 0;

  const labels = {
    overview:"COMMAND CENTER",cases:"CASE LIFECYCLE",tasks:"TASK MANAGEMENT",
    evidence:"SOURCE REGISTER",watch:"GLOBAL WATCH",knowledge:"KNOWLEDGE GRAPH",
    verification:"EVIDENCE REVIEW",audit:"AUDIT LOG",agents:"INTELLIGENCE COUNCIL",
    governance:"GOVERNANCE",security:"SECURITY & CONTINUITY",settings:"WORKSPACE SETTINGS"
  };
  const statusLabels = {draft:"Черновик",active:"В работе",review:"На проверке",closed:"Закрыто"};
  const sourceLabels = {unreviewed:"Не проверен",reviewed:"Проверен вручную",disputed:"Есть противоречия",archived:"В архиве"};
  const taskLabels = {todo:"К выполнению",doing:"В работе",done:"Выполнено"};
  const frequencyLabels = {daily:"Ежедневно",weekly:"Еженедельно",monthly:"Ежемесячно",manual:"По необходимости"};
  const collectionViews = {cases:"cases",tasks:"tasks",sources:"evidence",monitors:"watch"};

  const safeText = value => String(value == null ? "" : value).replace(/[&<>"']/g,char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
  const safeUrl = value => {
    try { const url = new URL(String(value)); return url.protocol === "https:" ? url.href : ""; }
    catch (_) { return ""; }
  };
  const dateText = value => {
    if (!value) return "—";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("ru-RU",{year:"numeric",month:"2-digit",day:"2-digit"});
  };
  const timeText = value => {
    if (!value) return "—";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString("ru-RU",{dateStyle:"short",timeStyle:"short"});
  };
  const showToast = message => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("show"),3200);
  };
  const current = () => state || Store.getState();
  const byId = (collection,id) => (current()[collection] || []).find(item => item.id === id);
  const openView = name => {
    const target = panels.find(panel => panel.dataset.panel === name);
    if (!target) return;
    panels.forEach(panel => panel.classList.toggle("active",panel === target));
    navButtons.forEach(button => button.classList.toggle("active",button.dataset.view === name));
    const crumb = $("#breadcrumb-current");
    if (crumb) crumb.textContent = labels[name] || "COMMAND CENTER";
    sidebar.classList.remove("open");
    window.scrollTo({top:0,behavior:"smooth"});
  };
  const setMetric = (name,value) => {
    const target = $("[data-metric='" + name + "']");
    if (target) target.textContent = String(value).padStart(2,"0");
  };
  const updateMetrics = () => {
    const data = current();
    setMetric("sources",data.sources.length);
    setMetric("cases",data.cases.filter(item => item.status !== "closed").length);
    setMetric("tasks",data.tasks.filter(item => item.status !== "done").length);
    setMetric("review",data.sources.filter(item => item.reviewStatus === "unreviewed").length);
    const localStatus = $("#storage-status");
    if (localStatus) localStatus.innerHTML = "<i></i> ЛОКАЛЬНАЯ БАЗА";
  };
  const statusOptions = (selected,labelsMap) => Object.keys(labelsMap).map(key => "<option value='" + key + "'" + (key === selected ? " selected" : "") + ">" + safeText(labelsMap[key]) + "</option>").join("");
  const recordActions = (collection,id) =>
    "<span class='row-actions'><button type='button' class='record-action' data-record-action='edit' data-collection='" + collection + "' data-id='" + safeText(id) + "' aria-label='Изменить запись' title='Изменить'>✎</button><button type='button' class='record-action danger' data-record-action='delete' data-collection='" + collection + "' data-id='" + safeText(id) + "' aria-label='Удалить запись' title='Удалить'>×</button></span>";

  function renderCases() {
    const rows = $("#case-rows");
    if (!rows) return;
    const items = current().cases.filter(item => caseFilter === "all" || item.status === caseFilter);
    rows.innerHTML = items.map(item =>
      "<tr data-record-id='" + safeText(item.id) + "'>" +
      "<td><span class='record-id'>" + safeText(item.id) + "</span></td>" +
      "<td><b class='table-title'>" + safeText(item.title) + "</b><small class='table-subtitle'>" + safeText(item.question || "") + "</small></td>" +
      "<td>ИССЛЕДОВАНИЕ</td><td><span class='table-badge'>" + safeText(statusLabels[item.status] || "Черновик") + "</span></td>" +
      "<td>" + dateText(item.updatedAt) + "</td><td>" + recordActions("cases",item.id) + "</td></tr>"
    ).join("");
    const empty = $("#case-empty");
    if (empty) empty.hidden = items.length > 0;
    const count = $("#case-count");
    if (count) count.textContent = String(current().cases.length).padStart(2,"0") + " ЗАПИСЕЙ";
  }

  function renderSources() {
    const root = $("#source-list");
    if (!root) return;
    const items = current().sources;
    root.innerHTML = items.length ? items.map(item => {
      const url = safeUrl(item.url);
      return "<article class='record-item' data-record-id='" + safeText(item.id) + "'>" +
        "<span class='record-icon'><svg><use href='#i-book'></use></svg></span>" +
        "<div class='record-main'><b>" + safeText(item.title) + "</b>" +
        "<small>" + (url ? "<a href='" + safeText(url) + "' target='_blank' rel='noopener noreferrer'>" + safeText(item.url) + "</a>" : "Некорректный или отсутствующий HTTPS URL") +
        (item.notes ? " · " + safeText(item.notes) : "") + "</small></div>" +
        "<select class='record-status-select' data-record-action='source-status' data-collection='sources' data-id='" + safeText(item.id) + "' aria-label='Статус проверки источника'>" +
        statusOptions(item.reviewStatus || "unreviewed",sourceLabels) + "</select>" + recordActions("sources",item.id) + "</article>";
    }).join("") : "<div class='empty-state'>Реестр пока пуст. Добавьте публичную ссылку, зафиксируйте её происхождение и вручную укажите статус проверки.</div>";
    const summary = $$(".evidence-summary strong");
    if (summary[0]) summary[0].textContent = String(items.filter(item => item.reviewStatus === "reviewed").length);
    if (summary[1]) summary[1].textContent = String(items.filter(item => item.reviewStatus === "unreviewed").length);
    if (summary[2]) summary[2].textContent = String(items.length);
  }

  function renderMonitors() {
    const root = $("#monitor-list");
    if (!root) return;
    const items = current().monitors;
    root.innerHTML = items.length ? items.map(item =>
      "<article class='record-item' data-record-id='" + safeText(item.id) + "'><span class='record-icon'><svg><use href='#i-globe'></use></svg></span>" +
      "<div class='record-main'><b>" + safeText(item.title) + "</b><small>" + safeText(item.note || "Без примечания") +
      " · " + safeText(frequencyLabels[item.frequency] || "По необходимости") + "</small></div><span class='record-state'>РУЧНОЙ КОНТРОЛЬ</span>" +
      recordActions("monitors",item.id) + "</article>"
    ).join("") : "<div class='empty-state'>Правила наблюдения не созданы. Здесь хранятся только планы ручной проверки. Фоновый сбор данных и автоматические уведомления не подключены.</div>";
  }

  function renderTasks() {
    const root = $("#task-rows");
    if (!root) return;
    const items = current().tasks.slice().sort((a,b) => (a.dueDate || "9999").localeCompare(b.dueDate || "9999"));
    root.innerHTML = items.map(item => {
      const linked = byId("cases",item.caseId);
      return "<tr data-record-id='" + safeText(item.id) + "'><td><span class='record-id'>" + safeText(item.id) + "</span></td>" +
        "<td><b class='table-title'>" + safeText(item.title) + "</b><small class='table-subtitle'>" + safeText(item.description || "") + "</small></td>" +
        "<td>" + safeText(linked ? linked.title : "Без дела") + "</td><td>" + dateText(item.dueDate) + "</td>" +
        "<td><select class='record-status-select' data-record-action='task-status' data-collection='tasks' data-id='" + safeText(item.id) + "' aria-label='Статус задачи'>" + statusOptions(item.status || "todo",taskLabels) + "</select></td>" +
        "<td>" + recordActions("tasks",item.id) + "</td></tr>";
    }).join("");
    const empty = $("#task-empty");
    if (empty) empty.hidden = items.length > 0;
  }

  function renderAudit() {
    const root = $("#audit-list");
    if (!root) return;
    const items = current().audit;
    root.innerHTML = items.length ? items.map(item =>
      "<article class='record-item'><span class='record-icon'><svg><use href='#i-clock'></use></svg></span>" +
      "<div class='record-main'><b>" + safeText(item.action) + " · " + safeText(item.collection || "workspace") + "</b>" +
      "<small>" + safeText(item.summary) + " · " + safeText(item.recordId) + "</small></div>" +
      "<span class='record-state'>" + timeText(item.at) + "</span></article>"
    ).join("") : "<div class='empty-state'>Журнал действий пока пуст. Изменения локального рабочего пространства будут записываться здесь.</div>";
  }

  function renderCaseOptions(selected) {
    if (!caseField) return;
    caseField.innerHTML = "<option value=''>Без привязки к делу</option>" + current().cases.map(item =>
      "<option value='" + safeText(item.id) + "'" + (item.id === selected ? " selected" : "") + ">" + safeText(item.title) + "</option>"
    ).join("");
  }

  function renderGraph() {
    const root = $("#knowledge-graph-live");
    if (!root) return;
    const data = current();
    const cases = data.cases.slice(0,4);
    const sources = data.sources.slice(0,4);
    const tasks = data.tasks.slice(0,4);
    const nodes = [];
    const edges = [];
    const addNodes = (items,type,x) => items.forEach((item,index) => nodes.push({
      id:item.id,type,title:item.title,x,y:55+index*92
    }));
    addNodes(cases,"cases",35);
    addNodes(sources,"sources",270);
    addNodes(tasks,"tasks",505);
    sources.forEach(item => { if(item.caseId && cases.some(c => c.id === item.caseId)) edges.push([item.caseId,item.id]); });
    tasks.forEach(item => { if(item.caseId && cases.some(c => c.id === item.caseId)) edges.push([item.caseId,item.id]); });
    if (!nodes.length) {
      root.innerHTML = "<div class='empty-state'>Граф строится автоматически из созданных дел, источников и задач. Пока нет записей для отображения.</div>";
      return;
    }
    const byNode = Object.fromEntries(nodes.map(node => [node.id,node]));
    const lines = edges.map(edge => {
      const a=byNode[edge[0]],b=byNode[edge[1]];
      return "<path d='M " + (a.x+170) + " " + (a.y+24) + " L " + b.x + " " + (b.y+24) + "'/>";
    }).join("");
    const groups = nodes.map(node => {
      const shortTitle = node.title.length > 23 ? node.title.slice(0,22) + "…" : node.title;
      const typeLabel = node.type === "cases" ? "ДЕЛО" : node.type === "sources" ? "ИСТОЧНИК" : "ЗАДАЧА";
      return "<g class='graph-node' data-node-type='" + node.type + "' data-node-id='" + safeText(node.id) + "' tabindex='0' role='button'>" +
        "<rect x='" + node.x + "' y='" + node.y + "' width='170' height='49' rx='6'/>" +
        "<text x='" + (node.x+10) + "' y='" + (node.y+18) + "'>" + safeText(typeLabel) + "</text>" +
        "<text x='" + (node.x+10) + "' y='" + (node.y+36) + "' class='node-sub'>" + safeText(shortTitle) + "</text></g>";
    }).join("");
    root.innerHTML = "<svg class='knowledge-graph' viewBox='0 0 720 440' role='img' aria-label='Граф связей рабочих записей'><defs><filter id='nodeGlow'><feGaussianBlur stdDeviation='7' result='blur'/><feMerge><feMergeNode in='blur'/><feMergeNode in='SourceGraphic'/></feMerge></filter></defs><g class='graph-lines'>" + lines + "</g>" + groups + "</svg>" +
      "<div class='graph-legend'><span><i class='legend-dot'></i> " + cases.length + " дел</span><span><i class='legend-line'></i> " + sources.length + " источников</span><span>" + tasks.length + " задач</span></div>";
  }

  function renderAll() {
    state = Store.getState();
    renderCases();
    renderSources();
    renderMonitors();
    renderTasks();
    renderAudit();
    renderGraph();
    updateMetrics();
    renderCaseOptions(caseField ? caseField.value : "");
  }

  function closeModal() {
    if (modal) modal.hidden = true;
    editingId = "";
    modalType = "";
  }

  function openModal(type,id) {
    modalType = type;
    editingId = id || "";
    form.reset();
    const record = id ? byId(type === "case" ? "cases" : type === "source" ? "sources" : type === "monitor" ? "monitors" : "tasks",id) : null;
    const config = {
      case:{title:"Исследование",titleLabel:"Название исследования",secondaryLabel:"Исследовательский вопрос / цель",secondaryPlaceholder:"Сформулируйте проверяемый вопрос. Не добавляйте персональные данные."},
      source:{title:"Источник",titleLabel:"Название публичного источника",secondaryLabel:"Примечание и происхождение",secondaryPlaceholder:"Укажите автора, дату публикации, тип документа или контекст."},
      monitor:{title:"Правило наблюдения",titleLabel:"Что отслеживать",secondaryLabel:"Область и примечание",secondaryPlaceholder:"Опишите публичный ресурс или тему для ручной проверки."},
      task:{title:"Задача",titleLabel:"Название задачи",secondaryLabel:"Описание / следующий шаг",secondaryPlaceholder:"Опишите проверяемое действие или ожидаемый результат."}
    }[type];
    $("#modal-title").textContent = (record ? "Изменить: " : "Создать: ") + config.title;
    $("#field-title-label").textContent = config.titleLabel;
    $("#field-secondary-label").textContent = config.secondaryLabel;
    titleField.placeholder = config.titleLabel;
    secondaryField.placeholder = config.secondaryPlaceholder;
    $("#field-url-wrap").hidden = type !== "source";
    $("#field-status-wrap").hidden = type !== "case" && type !== "source" && type !== "task";
    $("#field-due-wrap").hidden = type !== "task";
    $("#field-case-wrap").hidden = type !== "source" && type !== "task";
    $("#field-frequency-wrap").hidden = type !== "monitor";
    $("#field-secondary-wrap").hidden = false;
    if (statusField) {
      const statusMap = type === "case" ? statusLabels : type === "source" ? sourceLabels : taskLabels;
      statusField.innerHTML = statusOptions(record ? (type === "case" ? record.status : type === "source" ? record.reviewStatus : record.status) : (type === "case" ? "draft" : type === "source" ? "unreviewed" : "todo"),statusMap);
    }
    if (record) {
      titleField.value = record.title || "";
      secondaryField.value = record.question || record.notes || record.note || record.description || "";
      if (urlField) urlField.value = record.url || "";
      if (statusField) statusField.value = type === "case" ? (record.status || "draft") : type === "source" ? (record.reviewStatus || "unreviewed") : (record.status || "todo");
      if (dueField) dueField.value = record.dueDate || "";
      if (frequencyField) frequencyField.value = record.frequency || "weekly";
    } else {
      if (statusField) statusField.value = type === "case" ? "draft" : type === "source" ? "unreviewed" : "todo";
      if (dueField) dueField.value = "";
      if (frequencyField) frequencyField.value = "weekly";
    }
    renderCaseOptions(record ? record.caseId : "");
    const warning = $(".modal-warning");
    if (warning) warning.textContent = "Не вводите конфиденциальную информацию, персональные данные или сведения о частных лицах. Данные сохраняются только в этом браузере и не синхронизируются с сервером.";
    modal.hidden = false;
    titleField.focus();
  }

  async function submitForm(event) {
    event.preventDefault();
    const title = titleField.value.trim();
    const secondary = secondaryField.value.trim();
    if (!title) return;
    const wasEditing = Boolean(editingId);
    try {
      if (modalType === "case") {
        const payload = {title,question:secondary,status:statusField.value || "draft"};
        if (editingId) await Store.update("cases",editingId,payload);
        else await Store.create("cases",payload);
        openView("cases");
      } else if (modalType === "source") {
        const url = safeUrl(urlField.value.trim());
        if (!url) { showToast("Нужна корректная публичная HTTPS-ссылка."); return; }
        const payload = {title,url,notes:secondary,caseId:caseField.value,reviewStatus:statusField.value || "unreviewed"};
        if (editingId) await Store.update("sources",editingId,payload);
        else await Store.create("sources",payload);
        openView("evidence");
      } else if (modalType === "monitor") {
        const payload = {title,note:secondary,frequency:frequencyField.value || "weekly",status:"manual"};
        if (editingId) await Store.update("monitors",editingId,payload);
        else await Store.create("monitors",payload);
        openView("watch");
      } else if (modalType === "task") {
        const payload = {title,description:secondary,caseId:caseField.value,dueDate:dueField.value,status:statusField.value || "todo"};
        if (editingId) await Store.update("tasks",editingId,payload);
        else await Store.create("tasks",payload);
        openView("tasks");
      }
      closeModal();
      renderAll();
      showToast(wasEditing ? "Изменения сохранены в локальном рабочем пространстве." : "Запись сохранена в локальном рабочем пространстве.");
    } catch (error) {
      showToast(error.message || "Не удалось сохранить запись.");
    }
  }

  async function handleRecordAction(button) {
    const action = button.dataset.recordAction;
    const collection = button.dataset.collection;
    const id = button.dataset.id;
    if (action === "edit") {
      const type = collection === "cases" ? "case" : collection === "sources" ? "source" : collection === "monitors" ? "monitor" : "task";
      openModal(type,id);
    } else if (action === "delete") {
      const item = byId(collection,id);
      if (!item || !window.confirm("Удалить запись «" + item.title + "»? Это действие нельзя отменить.")) return;
      await Store.remove(collection,id);
      renderAll();
      showToast("Запись удалена.");
    }
  }

  function downloadBackup() {
    Store.exportBackup().then(json => {
      const blob = new Blob([json],{type:"application/json;charset=utf-8"});
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "inevitable-workspace-backup-" + new Date().toISOString().slice(0,10) + ".json";
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      showToast("Резервная копия подготовлена.");
    }).catch(error => showToast(error.message));
  }

  async function importBackup(file) {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) { showToast("Файл больше 10 МБ. Импорт отменён."); return; }
    if (!window.confirm("Импорт заменит текущие локальные записи. Перед продолжением рекомендуется экспортировать резервную копию. Продолжить?")) return;
    try {
      await Store.importBackup(await file.text());
      renderAll();
      showToast("Резервная копия импортирована.");
    } catch (error) {
      showToast(error.message || "Не удалось прочитать резервную копию.");
    }
  }

  function searchWorkspace(query) {
    const q = query.trim().toLocaleLowerCase("ru");
    if (!q) return;
    const matches = [];
    const groups = [
      ["cases","cases",item => [item.title,item.question,item.id].join(" ")],
      ["sources","evidence",item => [item.title,item.url,item.notes,item.id].join(" ")],
      ["tasks","tasks",item => [item.title,item.description,item.id].join(" ")],
      ["monitors","watch",item => [item.title,item.note,item.id].join(" ")]
    ];
    groups.forEach(([collection,view,makeText]) => current()[collection].forEach(item => {
      if (makeText(item).toLocaleLowerCase("ru").includes(q)) matches.push({collection,view,id:item.id,title:item.title});
    }));
    if (!matches.length) { showToast("По запросу ничего не найдено в локальном рабочем пространстве."); return; }
    openView(matches[0].view);
    showToast("Найдено записей: " + matches.length + ". Первый результат: " + matches[0].title);
    window.setTimeout(() => {
      const row = $$("[data-record-id]").find(element => element.dataset.recordId === matches[0].id);
      if (row) row.scrollIntoView({behavior:"smooth",block:"center"});
    },120);
  }

  function selectGraphNode(node) {
    const item = byId(node.dataset.nodeType,node.dataset.nodeId);
    if (!item) return;
    $("#node-title").textContent = item.title;
    $("#node-description").textContent = item.question || item.notes || item.description || item.note || "Запись без дополнительного описания.";
    $("#node-provenance").textContent = item.id;
    $$(".graph-node").forEach(element => element.classList.toggle("selected",element === node));
  }

  function bindEvents() {
    navButtons.forEach(button => button.addEventListener("click",() => openView(button.dataset.view)));
    $$("[data-open-view]").forEach(button => button.addEventListener("click",() => openView(button.dataset.openView)));
    $$("[data-open-modal]").forEach(button => button.addEventListener("click",() => openModal(button.dataset.openModal)));
    if (mobileMenu) mobileMenu.addEventListener("click",() => sidebar.classList.toggle("open"));
    document.addEventListener("click",event => {
      if (window.innerWidth <= 820 && sidebar.classList.contains("open") && !sidebar.contains(event.target) && !mobileMenu.contains(event.target)) sidebar.classList.remove("open");
      const action = event.target.closest("[data-record-action]");
      if (action && action.tagName !== "SELECT") handleRecordAction(action);
      const graphNode = event.target.closest(".graph-node[data-node-id]");
      if (graphNode) selectGraphNode(graphNode);
    });
    document.addEventListener("keydown",event => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") { event.preventDefault(); search.focus(); }
      if (event.key === "Escape") { closeModal(); sidebar.classList.remove("open"); }
      if ((event.key === "Enter" || event.key === " ") && event.target.matches(".graph-node[data-node-id]")) { event.preventDefault(); selectGraphNode(event.target); }
    });
    if (search) search.addEventListener("keydown",event => { if (event.key === "Enter") searchWorkspace(search.value); });
    if (form) form.addEventListener("submit",submitForm);
    $("#modal-close").addEventListener("click",closeModal);
    $("#modal-cancel").addEventListener("click",closeModal);
    modal.addEventListener("click",event => { if (event.target === modal) closeModal(); });
    const dismiss = $("#dismiss-banner");
    if (dismiss) dismiss.addEventListener("click",() => $(".demo-banner").remove());
    $$(".filter-tab").forEach(tab => tab.addEventListener("click",() => {
      caseFilter = tab.dataset.caseFilter;
      $$(".filter-tab").forEach(item => item.classList.toggle("active",item === tab));
      renderCases();
    }));
    document.addEventListener("change",async event => {
      const target = event.target;
      if (target.matches("[data-record-action='source-status']")) await Store.update("sources",target.dataset.id,{reviewStatus:target.value});
      if (target.matches("[data-record-action='task-status']")) await Store.update("tasks",target.dataset.id,{status:target.value});
    });
    const exportButton = $("#export-data");
    if (exportButton) exportButton.addEventListener("click",downloadBackup);
    const importButton = $("#import-data");
    if (importButton) importButton.addEventListener("click",() => $("#import-file").click());
    const importInput = $("#import-file");
    if (importInput) importInput.addEventListener("change",() => { importBackup(importInput.files[0]); importInput.value = ""; });
    const settingsExport = $("#settings-export");
    if (settingsExport) settingsExport.addEventListener("click",downloadBackup);
    const settingsImport = $("#settings-import");
    if (settingsImport) settingsImport.addEventListener("click",() => $("#import-file").click());
    const clearButton = $("#clear-workspace");
    if (clearButton) clearButton.addEventListener("click",async () => {
      if (!window.confirm("Удалить все локальные дела, источники, задачи, правила и журнал? Это действие нельзя отменить.")) return;
      await Store.clearAll();
      renderAll();
      showToast("Локальное рабочее пространство очищено.");
    });
  }

  async function init() {
    if (!Store) { showToast("Модуль локального хранилища не загружен."); return; }
    await Store.init();
    state = Store.getState();
    bindEvents();
    renderAll();
    window.addEventListener("inevitable:data-changed",event => { state = event.detail.state; renderAll(); });
    const mode = $("#storage-mode");
    if (mode) mode.textContent = Store.getStorageMode().toUpperCase();
  }

  init().catch(error => showToast("Ошибка запуска: " + error.message));
})();

[executed on device: SMK_DOMTIGO (26f0a9db-473e-4880-a51e-7e644784bc07)]