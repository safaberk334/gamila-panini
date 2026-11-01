/* Gamila Ristorante — site behaviour (no dependencies) */
(function () {
  "use strict";

  var doc = document.documentElement;
  doc.classList.remove("no-js");
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduceMotion) doc.classList.add("js-anim");

  /* ---------- Business data ---------- */
  var WA_NUMBER = "393522787978";
  var GA_ID = "G-4RT9D8EXCK";
  // Opening hours in minutes from midnight, per weekday (0 = Sunday)
  var LUNCH = [690, 900], DINNER = [1050, 1350];
  var HOURS = { 0: [LUNCH, DINNER], 1: [LUNCH, DINNER], 2: [LUNCH, DINNER], 3: [LUNCH, DINNER], 4: [LUNCH, DINNER], 5: [DINNER], 6: [LUNCH, DINNER] };
  // Online booking slots (last slot one hour before closing)
  var SLOT_LUNCH = [690, 840], SLOT_DINNER = [1050, 1290], SLOT_STEP = 30;
  var MIN_LEAD = 120, MAX_DAYS = 30, MAX_PEOPLE = 6;

  /* ---------- Strings ---------- */
  var T = {
    days: ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"],
    months: ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"],
    openNow: "Aperto ora", closedNow: "Chiuso ora",
    until: "fino alle {t}", reopens: "riapre alle {t}", opensTomorrow: "apre domani alle {t}", opensDay: "apre {d} alle {t}",
    pickDateFirst: "Prima scegli la data", pickTime: "Scegli l'orario",
    lunch: "Pranzo", dinner: "Cena",
    noSlots: "Per questa data non ci sono più orari prenotabili online. Scegli un altro giorno o scrivici su WhatsApp.",
    required: "Campo obbligatorio", phone: "Inserisci un numero di telefono valido", email: "Inserisci un'email valida",
    dateRange: "Puoi prenotare da oggi fino a 30 giorni", privacy: "Per inviare la richiesta devi accettare l'informativa privacy",
    sending: "Invio in corso…", send: "Invia richiesta",
    sendFail: "Non siamo riusciti a registrare la richiesta. Inviala su WhatsApp o chiamaci: la riceviamo lo stesso.",
    mapLoading: "Caricamento mappa…"
  };

  var isBot = /bot|crawl|spider|slurp|lighthouse|headless/i.test(navigator.userAgent);
  function t(key) { return T[key]; }
  function fmt(s, map) { return s.replace(/\{(\w)\}/g, function (_, k) { return map[k]; }); }

  /* ---------- Header ---------- */
  var hdr = document.querySelector(".hdr");
  function onScroll() { if (hdr) hdr.classList.toggle("is-scrolled", window.scrollY > 10); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  var burger = document.querySelector(".burger");
  var panel = document.querySelector(".nav__panel");
  if (burger && panel) {
    burger.addEventListener("click", function () {
      var open = panel.classList.toggle("is-open");
      burger.setAttribute("aria-expanded", String(open));
      burger.querySelector("use").setAttribute("href", "/assets/icons.svg#" + (open ? "x-lg" : "list"));
    });
    panel.addEventListener("click", function (e) {
      if (e.target.closest("a")) { panel.classList.remove("is-open"); burger.setAttribute("aria-expanded", "false"); burger.querySelector("use").setAttribute("href", "/assets/icons.svg#list"); }
    });
  }

  /* ---------- Hero burger: build-up intro + pointer tilt ---------- */
  var heroBurger = document.querySelector("[data-burger]");
  if (heroBurger) {
    var first = heroBurger.querySelector(".burger3d__slice");
    var ready = function () {
      heroBurger.classList.add("is-ready");
      try { sessionStorage.setItem("gamila-intro", "1"); } catch (e) {}
    };
    if (first.complete && first.naturalWidth) ready();
    else { first.addEventListener("load", ready); first.addEventListener("error", function () { doc.classList.remove("intro"); }); }

    var finePointer = window.matchMedia && window.matchMedia("(hover:hover) and (pointer:fine)").matches;
    var hero = document.querySelector(".hero");
    if (finePointer && !reduceMotion && hero) {
      var tx = 0, ty = 0, cx = 0, cy = 0, raf = null;
      var tick = function () {
        cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
        heroBurger.style.setProperty("--ry", (cx * 7).toFixed(2) + "deg");
        heroBurger.style.setProperty("--rx", (-cy * 5).toFixed(2) + "deg");
        heroBurger.style.setProperty("--hx", (cx * 10).toFixed(1) + "px");
        heroBurger.style.setProperty("--hy", (cy * 8).toFixed(1) + "px");
        raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.001 ? requestAnimationFrame(tick) : null;
      };
      hero.addEventListener("pointermove", function (e) {
        var r = hero.getBoundingClientRect();
        tx = (e.clientX - r.left) / r.width * 2 - 1;
        ty = (e.clientY - r.top) / r.height * 2 - 1;
        if (!raf) raf = requestAnimationFrame(tick);
      });
      hero.addEventListener("pointerleave", function () { tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(tick); });
    }
  }

  /* ---------- Reveal on scroll ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && reveals.length) {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-in"); ro.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    reveals.forEach(function (el) { ro.observe(el); });
  } else reveals.forEach(function (el) { el.classList.add("is-in"); });

  /* ---------- Time helpers (always Europe/Rome) ---------- */
  function romeNow() {
    var parts = {};
    new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Rome", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23", weekday: "short" })
      .formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
    var dows = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return { iso: parts.year + "-" + parts.month + "-" + parts.day, dow: dows[parts.weekday], min: (+parts.hour) * 60 + (+parts.minute) };
  }
  function hhmm(m) { return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); }
  function isoAdd(iso, days) {
    var d = new Date(iso + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + days);
    return d.toISOString().slice(0, 10);
  }
  function dowOf(iso) { return new Date(iso + "T12:00:00Z").getUTCDay(); }

  /* ---------- Open / closed status ---------- */
  function renderStatus() {
    var now = romeNow();
    document.querySelectorAll(".hours tr[data-days]").forEach(function (tr) {
      tr.classList.toggle("is-today", tr.dataset.days.split(",").indexOf(String(now.dow)) > -1);
    });
    var els = document.querySelectorAll("[data-status]");
    if (!els.length) return;
    var today = HOURS[now.dow], open = null, next = null, nextDay = 0;
    today.forEach(function (r) { if (now.min >= r[0] && now.min < r[1]) open = r; });
    if (!open) {
      today.forEach(function (r) { if (next === null && now.min < r[0]) next = r[0]; });
      for (var i = 1; next === null && i < 8; i++) { nextDay = i; next = HOURS[(now.dow + i) % 7][0][0]; }
    }
    var label, detail;
    if (open) { label = t("openNow"); detail = fmt(t("until"), { t: hhmm(open[1]) }); }
    else {
      label = t("closedNow");
      if (nextDay === 0) detail = fmt(t("reopens"), { t: hhmm(next) });
      else if (nextDay === 1) detail = fmt(t("opensTomorrow"), { t: hhmm(next) });
      else detail = fmt(t("opensDay"), { d: t("days")[(now.dow + nextDay) % 7], t: hhmm(next) });
    }
    els.forEach(function (el) {
      el.classList.toggle("is-open", !!open);
      el.querySelector("[data-status-label]").textContent = label;
      el.querySelector("[data-status-detail]").textContent = " · " + detail;
    });
  }
  renderStatus();
  setInterval(renderStatus, 60000);

  /* ---------- Featured dishes tabs ---------- */
  var tabs = document.querySelectorAll("[role=tab][data-panel]");
  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      tabs.forEach(function (o) {
        var on = o === tab;
        o.setAttribute("aria-selected", String(on));
        o.tabIndex = on ? 0 : -1;
        document.getElementById(o.dataset.panel).hidden = !on;
      });
    });
    tab.addEventListener("keydown", function (e) {
      var list = Array.prototype.slice.call(tabs), i = list.indexOf(tab);
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        var n = list[(i + (e.key === "ArrowRight" ? 1 : list.length - 1)) % list.length];
        n.focus(); n.click(); e.preventDefault();
      }
    });
  });

  /* ---------- Booking form ---------- */
  var form = document.getElementById("prenota-form");
  if (form) initBooking(form);

  function initBooking(form) {
    var f = form.elements;
    var dateEl = f["data"], timeEl = f["orario"], peopleEl = f["persone"];
    var groupAlert = form.querySelector("[data-group-alert]");
    var failAlert = form.querySelector("[data-fail-alert]");
    var submit = form.querySelector("[type=submit]");
    var waLinks = form.querySelectorAll("[data-wa-link]");

    function setRange() {
      var today = romeNow().iso;
      dateEl.min = today;
      dateEl.max = isoAdd(today, MAX_DAYS);
    }
    function slotsFor(iso) {
      var now = romeNow(), out = [];
      if (!iso || iso < now.iso || iso > isoAdd(now.iso, MAX_DAYS)) return out;
      var dow = dowOf(iso);
      var ranges = dow === 5 ? [["dinner", SLOT_DINNER]] : [["lunch", SLOT_LUNCH], ["dinner", SLOT_DINNER]];
      ranges.forEach(function (r) {
        for (var m = r[1][0]; m <= r[1][1]; m += SLOT_STEP) {
          if (iso === now.iso && m < now.min + MIN_LEAD) continue;
          out.push({ group: r[0], min: m });
        }
      });
      return out;
    }
    function renderSlots() {
      var keep = timeEl.value;
      var slots = slotsFor(dateEl.value);
      timeEl.innerHTML = "";
      var first = document.createElement("option");
      first.value = "";
      first.textContent = dateEl.value ? t("pickTime") : t("pickDateFirst");
      timeEl.appendChild(first);
      var groups = {};
      slots.forEach(function (s) {
        if (!groups[s.group]) { groups[s.group] = document.createElement("optgroup"); groups[s.group].label = t(s.group); timeEl.appendChild(groups[s.group]); }
        var o = document.createElement("option"); o.value = hhmm(s.min); o.textContent = hhmm(s.min);
        groups[s.group].appendChild(o);
      });
      timeEl.disabled = !slots.length;
      if (keep && slots.some(function (s) { return hhmm(s.min) === keep; })) timeEl.value = keep;
      var hint = form.querySelector("[data-slot-hint]");
      if (hint) hint.textContent = dateEl.value && !slots.length ? t("noSlots") : "";
    }
    function isGroup() { return peopleEl.value === "7+"; }
    function syncGroup() {
      var g = isGroup();
      groupAlert.classList.toggle("is-on", g);
      submit.disabled = g;
    }
    function err(name, msg) {
      var field = f[name].closest(".field") || f[name].closest(".check");
      var box = form.querySelector('[data-err="' + name + '"]');
      if (field) field.classList.toggle("has-error", !!msg);
      if (box) box.textContent = msg || "";
      return !msg;
    }
    function validate() {
      var ok = true, first = null;
      function check(name, msg) { if (!err(name, msg) ) { ok = false; first = first || f[name]; } }
      check("nome", f["nome"].value.trim() ? "" : t("required"));
      var digits = f["telefono"].value.replace(/[^\d]/g, "");
      check("telefono", !f["telefono"].value.trim() ? t("required") : (digits.length < 8 || digits.length > 15 ? t("phone") : ""));
      var em = f["email"].value.trim();
      check("email", em && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em) ? t("email") : "");
      var now = romeNow();
      check("data", !dateEl.value ? t("required") : (dateEl.value < now.iso || dateEl.value > isoAdd(now.iso, MAX_DAYS) ? t("dateRange") : ""));
      check("orario", timeEl.value ? "" : t("required"));
      check("persone", peopleEl.value ? "" : t("required"));
      check("privacy", f["privacy"].checked ? "" : t("privacy"));
      if (first) first.focus();
      return ok;
    }
    function readableDate(iso) {
      var d = new Date(iso + "T12:00:00Z");
      return T.days[d.getUTCDay()] + " " + d.getUTCDate() + " " + T.months[d.getUTCMonth()] + " " + d.getUTCFullYear();
    }
    function waUrl() {
      var lines = [
        "Ciao Gamila! Vorrei prenotare un tavolo.",
        "",
        "Nome: " + f["nome"].value.trim(),
        "Data: " + readableDate(dateEl.value),
        "Orario: " + timeEl.value,
        "Persone: " + peopleEl.value,
        "Telefono: " + f["telefono"].value.trim()
      ];
      if (f["note"].value.trim()) lines.push("Note: " + f["note"].value.trim());
      return "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(lines.join("\n"));
    }

    setRange();
    renderSlots();
    syncGroup();
    dateEl.addEventListener("change", function () { err("data", ""); renderSlots(); });
    dateEl.addEventListener("focus", setRange);
    timeEl.addEventListener("change", function () { err("orario", ""); });
    peopleEl.addEventListener("change", function () { err("persone", ""); syncGroup(); });
    ["nome", "telefono", "email"].forEach(function (n) { f[n].addEventListener("input", function () { err(n, ""); }); });
    f["privacy"].addEventListener("change", function () { err("privacy", ""); });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (isGroup() || !validate()) return;
      f["data_leggibile"].value = readableDate(dateEl.value);
      f["subject"].value = "Nuova prenotazione: " + f["nome"].value.trim() + " · " + readableDate(dateEl.value) + " · " + timeEl.value + " · " + peopleEl.value + (peopleEl.value === "1" ? " persona" : " persone");
      var url = waUrl();
      waLinks.forEach(function (a) { a.href = url; });

      // Desktop: open WhatsApp in a new tab right away (inside the click, so it isn't blocked).
      var coarse = window.matchMedia && window.matchMedia("(pointer:coarse)").matches;
      if (!coarse) window.open(url, "_blank", "noopener");

      submit.disabled = true;
      submit.textContent = t("sending");
      failAlert.classList.remove("is-on");
      var body = new URLSearchParams(new FormData(form)).toString();
      fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: body })
        .then(function (r) { if (!r.ok) throw new Error(r.status); })
        .then(function () {
          form.classList.add("is-done");
          form.scrollIntoView({ block: "center" });
          if (coarse) window.location.href = url;
        })
        .catch(function () {
          failAlert.classList.add("is-on");
          submit.disabled = false;
          submit.textContent = t("send");
        });
    });
  }

  /* ---------- Map (loads only on request) ---------- */
  document.querySelectorAll("[data-map-load]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var box = btn.closest(".map");
      var ifr = document.createElement("iframe");
      ifr.src = box.dataset.src;
      ifr.title = "Google Maps — Gamila, Piazza XX Settembre 37, Lecco";
      ifr.loading = "lazy";
      ifr.referrerPolicy = "no-referrer-when-downgrade";
      ifr.allowFullscreen = true;
      box.appendChild(ifr);
      box.querySelector(".map__ph").remove();
    });
  });

  /* ---------- Cookie consent + analytics ---------- */
  var CONSENT_KEY = "gamila-consent";
  var banner = document.querySelector(".cookie");
  function loadGA() {
    if (window.__gaLoaded) return; window.__gaLoaded = true;
    var s = document.createElement("script");
    s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", GA_ID, { anonymize_ip: true });
  }
  function consent(v) {
    try { localStorage.setItem(CONSENT_KEY, v); } catch (e) {}
    if (banner) banner.classList.remove("is-on");
    if (v === "granted") loadGA();
  }
  var c = null;
  try { c = localStorage.getItem(CONSENT_KEY); } catch (e) {}
  if (c === "granted") loadGA();
  else if (!c && banner && !isBot) banner.classList.add("is-on");
  document.querySelectorAll("[data-consent]").forEach(function (b) {
    b.addEventListener("click", function () { consent(b.dataset.consent); });
  });
  document.querySelectorAll("[data-cookie-prefs]").forEach(function (b) {
    b.addEventListener("click", function () { if (banner) banner.classList.add("is-on"); });
  });

  /* ---------- Menu page: active category ---------- */
  var mtabs = document.querySelector(".mtabs__in");
  var cats = document.querySelectorAll(".mcat");
  if (mtabs && cats.length && "IntersectionObserver" in window) {
    var links = {};
    mtabs.querySelectorAll("a").forEach(function (a) { links[a.getAttribute("href").slice(1)] = a; });
    var current = null;
    var mo = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var id = en.target.id;
        if (id === current || !links[id]) return;
        current = id;
        Object.keys(links).forEach(function (k) { links[k].setAttribute("aria-current", String(k === id)); });
        var a = links[id];
        mtabs.scrollTo({ left: a.offsetLeft - (mtabs.clientWidth - a.offsetWidth) / 2, behavior: "smooth" });
      });
    }, { rootMargin: "-35% 0px -60% 0px" });
    cats.forEach(function (s) { mo.observe(s); });
  }
})();
