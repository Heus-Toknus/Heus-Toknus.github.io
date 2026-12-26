(() => {
  const lineup = document.querySelector("#cast-lineup");
  const dialog = document.querySelector("#profile");
  if (!lineup || !dialog) return;

  const cards = Array.from(lineup.children);
  const controls = document.querySelector(".cast-controls");
  const previous = controls.querySelector("[data-prev]");
  const next = controls.querySelector("[data-next]");
  const position = controls.querySelector(".cast-position");
  const portrait = dialog.querySelector(".profile-art img");
  const nameEl = dialog.querySelector("#profile-name");
  const roleEl = dialog.querySelector(".profile-role");
  const bioEl = dialog.querySelector(".profile-bio");
  const closeButton = dialog.querySelector(".profile-close");
  const phoneQuery = window.matchMedia("(max-width: 720px)");
  const panel = dialog.querySelector(".profile-panel");
  const bar = dialog.querySelector(".profile-bar");

  const cast = document.querySelector(".cast");
  const roster = cast.querySelector(".roster");
  const faces = cast.querySelector(".faces");
  const selection = cast.querySelector(".selection");
  const actions = cast.querySelector(".cast-actions");
  const details = actions.querySelector(".details");
  const speech = cast.querySelector(".speech");

  let opener = null;
  let savedTop = 0;
  let current = 0;
  let lines = [];
  const visits = cards.map(() => 0);
  let speechTimer;

  function clearSpeech() {
    clearTimeout(speechTimer);
    speech.textContent = "";
  }

  function speak() {
    clearSpeech();
    const phrases = lines[current];
    speech.textContent = phrases[visits[current]++ % phrases.length];
    if (document.documentElement.dataset.motion === "on") {
      speech.animate({ opacity: [0, 1], scale: [.95, 1] }, { duration: 250, easing: "ease-out" });
    }
    speechTimer = setTimeout(clearSpeech, 5200);
  }

  const portraits = cards.map((card, i) => {
    const button = document.createElement("button");
    button.type = "button";
    const crop = document.createElement("span");
    const face = card.querySelector("img").cloneNode();
    face.alt = "";
    face.removeAttribute("data-i18n");
    face.removeAttribute("data-i18n-attr");
    crop.append(face);
    button.append(crop);
    button.addEventListener("click", () => select(i));
    faces.append(button);
    return button;
  });

  function select(index, direction = index - current) {
    clearSpeech();
    current = (index + cards.length) % cards.length;
    roster.style.setProperty("--slide", direction < 0 ? "max(-4vw, -22px)" : "min(4vw, 22px)");
    roster.style.setProperty("--glow", cards[current].style.getPropertyValue("--glow"));
    cards.forEach((card, i) => {
      card.classList.toggle("selected", i === current);
      card.inert = i !== current;
      portraits[i].setAttribute("aria-pressed", String(i === current));
    });
    position.textContent = String(current + 1).padStart(2, "0") + " / " + String(cards.length).padStart(2, "0");
    selection.textContent = cards[current].querySelector(".who").textContent;
  }
  controls.hidden = actions.hidden = false;
  roster.classList.add("ready");
  select(0);
  new IntersectionObserver(([entry]) => {
    roster.classList.toggle("in-view", entry.isIntersecting);
  }).observe(roster);
  previous.addEventListener("click", () => select(current - 1));
  next.addEventListener("click", () => select(current + 1));
  actions.querySelector(".talk").addEventListener("click", speak);
  details.addEventListener("click", () => openProfile(details));
  cast.addEventListener("keydown", event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const onPortrait = faces.contains(event.target);
    const onArt = event.target.closest(".standee-open");
    const onName = event.target.closest(".who-open");
    select(current + (event.key === "ArrowRight" ? 1 : -1));
    if (onPortrait) portraits[current].focus({ preventScroll: true });
    if (onArt || onName) cards[current].querySelector(onArt ? ".standee-open" : ".who-open").focus({ preventScroll: true });
  });

  // Touch-action leaves vertical navigation to the browser. Only a horizontal
  // gesture changes the selection, and a drag never doubles as a greeting.
  cards.forEach(card => {
    const art = card.querySelector(".standee-open");
    const name = card.querySelector(".who-open");
    let start = null;
    let moved = false;
    name.addEventListener("click", () => openProfile(name));
    art.addEventListener("pointerdown", event => {
      if (!event.isPrimary || event.button !== 0) return;
      moved = false;
      start = { id: event.pointerId, x: event.clientX, y: event.clientY };
      art.setPointerCapture(event.pointerId);
    });
    art.addEventListener("pointermove", event => {
      if (!start || event.pointerId !== start.id) return;
      const dx = event.clientX - start.x;
      if (Math.hypot(dx, event.clientY - start.y) > 10) moved = true;
      if (moved && document.documentElement.dataset.motion === "on") {
        art.style.transform = "translateX(" + Math.max(-45, Math.min(45, dx * .35)) + "px)";
      }
    });
    art.addEventListener("pointerup", event => {
      if (!start || event.pointerId !== start.id) return;
      const dx = event.clientX - start.x;
      const dy = event.clientY - start.y;
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.25) {
        moved = true;
        select(current + (dx < 0 ? 1 : -1));
      }
    });
    art.addEventListener("lostpointercapture", event => {
      if (!start || event.pointerId !== start.id) return;
      art.style.transform = "";
      start = null;
    });
    art.addEventListener("click", event => {
      if (event.detail === 0 || !moved) speak();
    });
  });

  document.addEventListener("site-lang", event => {
    lines = event.detail.lines;
    portraits.forEach((portrait, i) => {
      portrait.setAttribute("aria-label", cards[i].querySelector(".who").textContent);
    });
    select(current);
  });

  function focusable() {
    return [...dialog.querySelectorAll("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])")]
      .filter((el) => !el.disabled && el.getAttribute("aria-hidden") !== "true");
  }

  function restorePlace() {
    window.scrollTo({ top: savedTop, left: 0, behavior: "instant" });
  }

  function setExpanded(card, open) {
    card.querySelector(".who-open").setAttribute("aria-expanded", String(open));
    details.setAttribute("aria-expanded", String(open));
  }

  function syncSheet() {
    const viewport = window.visualViewport;
    if (!dialog.open || !phoneQuery.matches || !viewport) {
      dialog.style.removeProperty("top");
      dialog.style.removeProperty("height");
      dialog.style.removeProperty("bottom");
      return;
    }
    const height = viewport.height + "px";
    if (dialog.style.bottom !== "auto") dialog.style.bottom = "auto";
    if (dialog.style.height !== height) dialog.style.height = height;
    const parsed = dialog.style.top === "" ? 0 : parseFloat(dialog.style.top);
    const base = Number.isFinite(parsed) ? parsed : 0;
    const delta = viewport.offsetTop - dialog.getBoundingClientRect().top;
    if (Math.abs(delta) > 0.5) dialog.style.top = (base + delta) + "px";
    else if (dialog.style.top === "") dialog.style.top = "0px";
  }

  function openProfile(button) {
    const card = cards[current];
    clearSpeech();
    const img = card.querySelector("img");
    portrait.src = img.getAttribute("src");
    portrait.alt = img.getAttribute("alt") || "";
    nameEl.textContent = card.querySelector(".who").textContent.trim();
    roleEl.textContent = card.querySelector(".role").textContent.trim();
    bioEl.textContent = card.querySelector(".bio").textContent.trim();
    const glow = card.style.getPropertyValue("--glow").trim();
    if (glow) dialog.style.setProperty("--glow", glow);

    setExpanded(card, true);
    opener = button;
    savedTop = window.scrollY;
    panel.scrollTop = 0;
    if (!dialog.open) dialog.showModal();
    syncSheet();
    closeButton.focus({ preventScroll: true });
    restorePlace();
  }

  closeButton.addEventListener("click", () => {
    dialog.close();
  });

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });

  dialog.addEventListener("keydown", (event) => {
    if (event.key !== "Tab") return;
    const items = focusable();
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (event.shiftKey && (active === first || !dialog.contains(active))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (active === last || !dialog.contains(active))) {
      event.preventDefault();
      first.focus();
    }
  });

  dialog.addEventListener("close", () => {
    setExpanded(cards[current], false);
    syncSheet();
    restorePlace();
    if (opener) opener.focus({ preventScroll: true });
    restorePlace();
    requestAnimationFrame(restorePlace);
  });

  let drag = null;

  bar.addEventListener("pointerdown", (event) => {
    if (!phoneQuery.matches || !dialog.open) return;
    if (event.target.closest(".profile-close")) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
  }, { passive: true });

  bar.addEventListener("pointerup", (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    drag = null;
    if (dy > 56 && dy > Math.abs(dx) * 1.25) dialog.close();
  }, { passive: true });

  bar.addEventListener("pointercancel", (event) => {
    if (drag && event.pointerId === drag.id) drag = null;
  });

  if (window.visualViewport) {
    visualViewport.addEventListener("resize", syncSheet);
    visualViewport.addEventListener("scroll", syncSheet);
  }
  window.addEventListener("resize", syncSheet);
  phoneQuery.addEventListener("change", syncSheet);
})();
