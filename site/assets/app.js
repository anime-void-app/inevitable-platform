(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  const header = $(".site-header");
  const progress = $("#scroll-progress");
  const updateScroll = () => {
    const y = window.scrollY || document.documentElement.scrollTop;
    if (header) header.classList.toggle("scrolled", y > 12);
    if (progress) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
    }
  };
  window.addEventListener("scroll", updateScroll, { passive: true });
  updateScroll();

  const menuButton = $(".menu-toggle");
  const nav = $("#main-nav");
  if (menuButton && nav) {
    menuButton.addEventListener("click", () => {
      const open = menuButton.getAttribute("aria-expanded") !== "true";
      menuButton.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("open", open);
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

  const revealItems = $$(".reveal");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach(item => observer.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add("visible"));
  }

  const search = $("#focus-search");
  const cards = $$(".focus-card");
  const empty = $("#focus-empty");
  if (search && cards.length) {
    search.addEventListener("input", () => {
      const query = search.value.trim().toLocaleLowerCase();
      let shown = 0;
      cards.forEach(card => {
        const match = (card.dataset.search + " " + card.textContent).toLocaleLowerCase().includes(query);
        card.hidden = !match;
        if (match) shown++;
      });
      if (empty) empty.hidden = shown !== 0;
    });
  }

  const translations = {
    en: {
      announcement:"INDEPENDENT RESEARCH · PUBLIC INTEREST · ACCOUNTABILITY",
      navMission:"Mission",navFocus:"Focus areas",navMethod:"Methodology",navGovernance:"Oversight",navAbout:"About",navCommand:"Command Center",navCta:"Open workspace",
      heroEyebrow:"INDEPENDENT RESEARCH PLATFORM",heroTitle:"TRUTH SHOULD NEVER<br><em>DEPEND ON INFLUENCE.</em>",
      heroLead:"Public-interest research. Verifiable facts. Protection of human dignity. Accountability without exceptions.",
      heroPrimary:"Explore the mission",heroSecondary:"Open platform",heroProof:"Evidence over assumptions. Human rights over outcomes.",
      missionKicker:"FOUNDATIONAL PRINCIPLES",missionEyebrow:"OUR MISSION",missionTitle:"NOT INFLUENCE.<br><em>EVIDENCE.</em>",
      missionIntro:"INEVITABLE is being designed as an independent research platform for matters of public interest. Its legitimacy must rest on verifiable methods, respect for people and accountability.",
      pillarJustice:"Justice",pillarJusticeText:"Equal treatment regardless of a person's status, resources, influence or position.",
      pillarTruth:"Truth",pillarTruthText:"Facts, sources and evidence matter more than assumptions, emotion or predetermined conclusions.",
      pillarHumanity:"Humanity",pillarHumanityText:"Human dignity, rights, safety and privacy are never bargaining chips.",
      pillarAccountability:"Accountability",pillarAccountabilityText:"No institution, leader or algorithm should be beyond independent review.",
      platformKicker:"PLATFORM ARCHITECTURE",platformEyebrow:"ONE WORKING ENVIRONMENT",platformTitle:"FROM RESEARCH<br><em>TO A VERIFIABLE RESULT.</em>",platformIntro:"A unified architecture for research work: from defining a question and working with sources to expert review, publication and independent oversight.",platformButton:"Open Command Center",platformIntelligence:"Research & monitoring",platformIntelligenceText:"Search across permitted sources, monitor official publications and analyze information with clear provenance.",platformCases:"Case management",platformCasesText:"Structure research tasks, timelines, materials, roles and independent review stages.",platformEvidence:"Evidence & verification",platformEvidenceText:"Provenance, integrity, source comparison, expert assessment and documented limitations.",platformKnowledge:"Memory & knowledge graph",platformKnowledgeText:"Connections between verified facts, documents, topics and research with a transparent change history.",platformGovernance:"Law & governance",platformGovernanceText:"Legal assessment, human rights, conflicts of interest, privilege controls and mandatory human approval.",platformTrust:"Public accountability",platformTrustText:"Editorial standards, corrections, right of reply, public oversight and independent audit.",platformDisclaimer:"The Command Center is currently a demonstration interface. Backend integrations, AI agents, secure channels and live data are not connected.",
      focusKicker:"AREAS OF WORK",focusEyebrow:"RESEARCH FOCUS",focusTitle:"COMPLEX QUESTIONS.<br><em>RESPONSIBLE METHODS.</em>",
      focusIntro:"Areas where careful research, verification and independent expertise can serve the public interest.",
      focusDemo:"AREAS DIRECTORY / CONCEPT",focusHuman:"Human rights",focusHumanText:"Research into rights violations, protection of dignity and analysis of issues of public concern.",
      focusCorporate:"Corporate intelligence",focusCorporateText:"Research using public corporate data, ownership structures and institutional relationships.",
      focusFinancial:"Financial analysis",focusFinancialText:"Analysis of lawfully accessible financial information and verification of documented claims.",
      focusLegal:"Law & regulation",focusLegalText:"Comparison of legislation, official documents and enforcement practice.",
      focusForensic:"Digital forensics",focusForensicText:"Methodical work with digital materials, data provenance and integrity.",
      focusPublic:"Public interest",focusPublicText:"Research into systemic issues, public institutions and accountability mechanisms.",
      learnApproach:"Explore the method",noResults:"No focus areas match this search.",
      methodKicker:"RESEARCH METHODOLOGY",methodEyebrow:"FROM SOURCE TO CONCLUSION",
      methodTitle:"NO CONCLUSION<br>SHOULD BE<br><em>STRONGER THAN ITS EVIDENCE.</em>",
      methodIntro:"Every study should leave a verifiable trail: from the origin of material to the limitations of its conclusions. Automation can assist analysis, but cannot replace professional judgment.",
      methodButton:"Oversight principles",stepSource:"Source",stepSourceText:"Origin, lawful access and context of the material.",
      stepVerify:"Verification",stepVerifyText:"Corroboration of facts through independent sources.",
      stepAnalyze:"Analysis",stepAnalyzeText:"Comparison of data, alternatives and uncertainty.",
      stepReview:"Independent review",stepReviewText:"Review of reasoning, limitations and potential errors.",
      stepPublish:"Publication",stepPublishText:"Human approval, clear conclusions and corrections.",
      boardFooter:"Every stage is documented. No stage overrides human rights.",
      govKicker:"INDEPENDENT OVERSIGHT",govEyebrow:"REVIEW STARTS AT HOME",govTitle:"NO ONE<br><em>IS ABOVE THE RULES.</em>",
      govText:"Independence must be built into the system, not used as a slogan. Leadership, researchers and AI tools must all be subject to the same review standards.",
      govItem1:"Independent oversight and audit",govItem2:"Human approval of external actions",govItem3:"Conflict-of-interest controls",govItem4:"Corrections and right of reply",
      statusKicker:"TRANSPARENCY & STATUS",statusEyebrow:"HONEST ABOUT THE PROJECT STAGE",
      statusTitle:"FOUNDATION<br><em>BEFORE SCALE.</em>",statusChip:"IN DEVELOPMENT",
      statusText:"INEVITABLE is currently in the design and digital-platform development stage. This website presents the concept and principles. Organizational units, investigative operations and secure channels have not yet launched.",
      statusNotice:"Do not submit confidential information, personal data, documents or investigative materials through this website. A secure submission channel is not yet available.",
      closingEyebrow:"THE INEVITABLE PRINCIPLE",closingTitle:"TRUTH DOES NOT NEED<br><em>PERMISSION FROM INFLUENCE.</em>",
      closingText:"It needs an honest method, verifiable evidence and people prepared to take responsibility for their conclusions.",
      backTop:"Back to top",footerLine:"Independent research. Human dignity. Institutional accountability.",rights:"ALL RIGHTS RESERVED.",footerStatus:"CONCEPT · IN DEVELOPMENT"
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
    if (search) search.placeholder = search.dataset["placeholder" + (next === "ru" ? "Ru" : "En")];
    try { localStorage.setItem("inevitable-language", next); } catch (_) {}
  };
  $$("[data-i18n]").forEach(node => { node.dataset.originalHtml = node.innerHTML; });
  if (langToggle) {
    langToggle.addEventListener("click", () => setLanguage(language === "ru" ? "en" : "ru"));
    try {
      const saved = localStorage.getItem("inevitable-language");
      if (saved === "en") setLanguage("en");
    } catch (_) {}
  }

  const toast = $("#toast");
  if (toast) {
    const showToast = message => {
      toast.textContent = message;
      toast.classList.add("show");
      window.setTimeout(() => toast.classList.remove("show"), 2600);
    };
    $$('a[href="#about"]').forEach(link => link.addEventListener("click", () => {
      if (window.location.hash === "#about") showToast(language === "ru" ? "Статус проекта: в разработке" : "Project status: in development");
    }));
  }
})();