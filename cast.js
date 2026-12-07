(() => {
  const lineup = document.querySelector("#cast-lineup");
  const dialog = document.querySelector("#profile");
  if (!lineup || !dialog) return;

  const cards = Array.from(lineup.children);
  const controls = document.querySelector(".cast-controls");
  const previous = controls.querySelector("[data-prev]");
  const next = controls.querySelector("[data-next]");
  const position = controls.querySelector(".cast-position");
  const hint = document.querySelector(".scroll-hint");
  const portrait = dialog.querySelector(".profile-art img");
  const nameEl = dialog.querySelector("#profile-name");
  const roleEl = dialog.querySelector(".profile-role");
  const bioEl = dialog.querySelector(".profile-bio");
  const closeButton = dialog.querySelector(".profile-close");
  const tolerance = 2;
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const phoneQuery = window.matchMedia("(max-width: 720px)");
  const panel = dialog.querySelector(".profile-panel");

  let opener = null;
  let savedLeft = 0;
  let savedTop = 0;

  function update() {
    const maxScroll = lineup.scrollWidth - lineup.clientWidth;
    controls.hidden = maxScroll <= tolerance;
    if (controls.hidden) return;

    previous.setAttribute("aria-disabled", String(lineup.scrollLeft <= tolerance));
    next.setAttribute("aria-disabled", String(lineup.scrollLeft >= maxScroll - tolerance));

    const bounds = lineup.getBoundingClientRect();
    const visible = cards.filter((card) => {
      const rect = card.getBoundingClientRect();
      return rect.left >= bounds.left - tolerance && rect.right <= bounds.right + tolerance;
    });
    if (!visible.length) return;

    const first = cards.indexOf(visible[0]) + 1;
    const last = cards.indexOf(visible[visible.length - 1]) + 1;
    const name = visible[0].querySelector(".who").textContent.trim();
    const label = first === last
      ? `${first} / ${cards.length} \u00b7 ${name}`
      : `${first}\u2013${last} / ${cards.length}`;
    if (position.textContent !== label) position.textContent = label;
  }

  function move(direction) {
    const current = lineup.scrollLeft;
    const maxScroll = lineup.scrollWidth - lineup.clientWidth;
    const padding = parseFloat(getComputedStyle(lineup).scrollPaddingLeft) || 0;
    const start = lineup.getBoundingClientRect().left + padding;
    const stops = cards.map((card) => {
      const offset = current + card.getBoundingClientRect().left - start;
      return Math.max(0, Math.min(offset, maxScroll));
    });
    const target = direction > 0
      ? stops.find((offset) => offset > current + tolerance)
      : stops.reduce((found, offset) => (offset < current - tolerance ? offset : found), undefined);
    if (target === undefined) return;
    if (motionQuery.matches) lineup.scrollLeft = target;
    else lineup.scrollTo({ left: target, behavior: "smooth" });
  }

  previous.addEventListener("click", () => {
    if (previous.getAttribute("aria-disabled") === "true") return;
    move(-1);
  });
  next.addEventListener("click", () => {
    if (next.getAttribute("aria-disabled") === "true") return;
    move(1);
  });

  lineup.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  if ("ResizeObserver" in window) new ResizeObserver(() => update()).observe(lineup);
  lineup.querySelectorAll("img").forEach((img) => {
    if (!img.complete) img.addEventListener("load", update, { once: true });
  });
  update();
  if (hint) hint.hidden = true;

  function focusable() {
    return [...dialog.querySelectorAll("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])")]
      .filter((el) => !el.disabled && el.getAttribute("aria-hidden") !== "true");
  }

  function restorePlace() {
    lineup.scrollLeft = savedLeft;
    window.scrollTo({ top: savedTop, left: 0, behavior: "auto" });
  }

  function setExpanded(card, open) {
    card.querySelectorAll(".standee-open, .who-open").forEach((el) => {
      el.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  function openProfile(button) {
    const card = button.closest(".standee");
    if (!card) return;
    const img = card.querySelector("img");
    portrait.src = img.getAttribute("src");
    portrait.alt = img.getAttribute("alt") || "";
    nameEl.textContent = card.querySelector(".who").textContent.trim();
    roleEl.textContent = card.querySelector(".role").textContent.trim();
    bioEl.textContent = card.querySelector(".bio").textContent.trim();
    const glow = card.style.getPropertyValue("--glow").trim();
    if (glow) dialog.style.setProperty("--glow", glow);

    cards.forEach((item) => setExpanded(item, false));
    setExpanded(card, true);
    opener = button;
    savedLeft = lineup.scrollLeft;
    savedTop = window.scrollY;
    if (!dialog.open) dialog.showModal();
    closeButton.focus({ preventScroll: true });
    restorePlace();
  }

  lineup.addEventListener("click", (event) => {
    const button = event.target.closest(".standee-open, .who-open");
    if (!button || !lineup.contains(button)) return;
    openProfile(button);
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
    cards.forEach((item) => setExpanded(item, false));
    restorePlace();
    if (opener) opener.focus({ preventScroll: true });
    restorePlace();
    requestAnimationFrame(restorePlace);
  });

  let touchStart = null;
  panel.addEventListener("touchstart", (event) => {
    if (!phoneQuery.matches || event.touches.length !== 1) return;
    const touch = event.touches[0];
    touchStart = {
      id: touch.identifier,
      x: touch.clientX,
      y: touch.clientY,
      top: panel.scrollTop
    };
  }, { passive: true });

  panel.addEventListener("touchend", (event) => {
    if (!touchStart) return;
    const touch = [...event.changedTouches].find((item) => item.identifier === touchStart.id);
    const start = touchStart;
    touchStart = null;
    if (!touch || start.top > 2) return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (dy > 72 && dy > Math.abs(dx) * 1.2) dialog.close();
  }, { passive: true });

  panel.addEventListener("touchcancel", () => {
    touchStart = null;
  });
})();
