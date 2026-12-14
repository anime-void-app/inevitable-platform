(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  const header = $(".site-header");
  const updateHeader = () => {
    if (header) header.classList.toggle("scrolled", window.scrollY > 12);
  };
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  const menuButton = $(".menu-toggle");
  const nav = $(".main-nav");
  if (menuButton && nav) {
    menuButton.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      menuButton.setAttribute("aria-expanded", String(open));
      menuButton.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
    });
    $$("a", nav).forEach(link => link.addEventListener("click", () => {
      nav.classList.remove("open");
      menuButton.setAttribute("aria-expanded", "false");
    }));
    document.addEventListener("keydown", event => {
      if (event.key === "Escape") {
        nav.classList.remove("open");
        menuButton.setAttribute("aria-expanded", "false");
      }
    });
  }

  const animatedItems = $$(".module-row, .method-step, .rule-item, .preview-panel, .status-console");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    animatedItems.forEach(item => {
      item.classList.add("will-reveal");
      observer.observe(item);
    });
  } else {
    animatedItems.forEach(item => item.classList.add("in-view"));
  }

  const translations = {
    en: {
      topline:"PUBLIC INTERFACE / RESEARCH SYSTEM",
      toplineStatus:"CONCEPT · IN DEVELOPMENT",
      navSystem:"SYSTEM",navWorkspace:"TOOLS",navMethod:"METHOD",navStatus:"STATUS",navEnter:"ENTER WORKSPACE",
      heroEyebrow:"OPEN SOURCE INTELLIGENCE PLATFORM",
      heroTitle:"EVERY<br><span>TRACE HAS</span><br>A STORY<span class=\"title-period\">.</span>",
      heroDescription:"INEVITABLE is an OSINT research platform for finding, connecting and verifying information from open sources. From the first signal to a structured case file.",
      heroPrimary:"ENTER WORKSPACE",heroSecondary:"EXPLORE CAPABILITIES",heroFootnote:"SEARCH · CONNECTIONS · VERIFICATION · ANALYSIS",
      bootOne:"INTERFACE INITIALIZATION",bootTwo:"CASE MANAGEMENT MODULE",bootThree:"SOURCE REGISTRY",bootFour:"LIVE INDEX CONNECTION",
      systemMarker:"PLATFORM CAPABILITIES",systemEyebrow:"NOT ANOTHER SEARCH ENGINE",
      systemTitle:"SEARCH IS<br><em>ONLY THE BEGINNING.</em>",
      systemIntro:"INEVITABLE brings together tools that turn scattered public information into a structured research picture: with context, relationships, sources and a record of verification.",
      moduleSearch:"Global search",moduleSearchText:"Search permitted public sources, documents, registers, publications and archives.",
      moduleGraph:"Relationship graph",moduleGraphText:"Connect people, companies, domains, documents and events in one interactive map.",
      moduleVerify:"Source verification",moduleVerifyText:"Record material provenance, cross-check claims and document uncertainty.",
      moduleDossier:"Research dossiers",moduleDossierText:"One workspace for documents, notes, timelines, maps, findings and expert review.",
      workspaceMarker:"WORKSPACE PREVIEW",workspaceEyebrow:"OPEN DATA. STRUCTURED ANALYSIS.",
      workspaceTitle:"ONE CASE.<br><em>THE FULL PICTURE.</em>",
      previewOverview:"Case overview",previewSources:"Sources",previewRelations:"Connections",previewTimeline:"Timeline",previewEvidence:"Evidence",
      previewState:"INTERFACE PREVIEW",previewCaseTitle:"Research case",previewCaseSub:"Demonstration data. Not a real investigation.",
      previewSourceTitle:"SOURCE REGISTER",previewSourceFoot:"Synthetic entries for interface demonstration.",previewGraphTitle:"ENTITY RELATIONSHIPS",
      workspaceDisclaimer:"This is a visual prototype of the workspace. The records shown are synthetic; live sources and server-side processing are not connected.",
      methodMarker:"METHODOLOGY",methodEyebrow:"FROM QUESTION TO RESULT",
      methodTitle:"DON'T TRUST<br><em>THE INTERFACE.</em><br>VERIFY THE DATA.",
      methodIntro:"Every research project should leave a verifiable trail: where a source came from, and why it can or cannot be trusted. The system assists analysis; it does not replace human judgment.",
      stepOne:"FIND",stepOneText:"Locate a public source and record its context.",
      stepTwo:"COLLECT",stepTwoText:"Preserve the document, URL and retrieval date.",
      stepThree:"CONNECT",stepThreeText:"Find independent corroboration and contradictions.",
      stepFour:"VERIFY",stepFourText:"Assess provenance, reliability and limitations.",
      stepFive:"REPORT",stepFiveText:"Present findings with evidence and caveats.",
      rulesMarker:"OPERATING PRINCIPLES",
      ruleOne:"Permitted sources only",ruleOneText:"Work with public information and data accessed lawfully.",
      ruleTwo:"Trace every claim",ruleTwoText:"Assertions must link to sources, dates and a verification history.",
      ruleThree:"People make decisions",ruleThreeText:"AI assists discovery and analysis; it does not issue final accusations or decisions.",
      ruleFour:"Independent review",ruleFourText:"Errors, conflicts of interest and limits of findings must remain visible.",
      statusEyebrow:"CURRENT PROJECT STATUS",statusTitle:"FOUNDATION<br><em>BEFORE SCALE.</em>",
      statusText:"INEVITABLE is in development. The interface, module architecture and research standards are being built. Full search, server database, AI agents and external integrations have not launched.",
      backTop:"BACK TO TOP ↑",footerNote:"DO NOT SUBMIT CONFIDENTIAL INFORMATION THROUGH THIS WEBSITE."
    }
  };

  const langToggle = $("[data-lang-toggle]");
  let language = "ru";
  const setLanguage = next => {
    language = next;
    document.documentElement.lang = next;
    if (langToggle) langToggle.textContent = next === "ru" ? "EN" : "RU";
    $$("[data-i18n]").forEach(node => {
      const key = node.dataset.i18n;
      if (next === "en" && translations.en[key]) node.innerHTML = translations.en[key];
      else if (node.dataset.originalHtml) node.innerHTML = node.dataset.originalHtml;
    });
    try { localStorage.setItem("inevitable-language", next); } catch (_) {}
  };
  $$("[data-i18n]").forEach(node => { node.dataset.originalHtml = node.innerHTML; });
  if (langToggle) {
    langToggle.addEventListener("click", () => setLanguage(language === "ru" ? "en" : "ru"));
    try {
      if (localStorage.getItem("inevitable-language") === "en") setLanguage("en");
    } catch (_) {}
  }
})();