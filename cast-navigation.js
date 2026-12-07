(() => {
  const lineup = document.querySelector("#cast-lineup");
  const cards = Array.from(lineup.children);
  const controls = document.querySelector(".cast-controls");
  const previous = controls.querySelector("[data-prev]");
  const next = controls.querySelector("[data-next]");
  const position = controls.querySelector(".cast-position");
  // Scroll offsets can be fractional at different zoom levels.
  const tolerance = 2;

  function update() {
    const maxScroll = lineup.scrollWidth - lineup.clientWidth;
    controls.hidden = maxScroll <= tolerance;
    if (controls.hidden) return;

    previous.setAttribute("aria-disabled", lineup.scrollLeft <= tolerance);
    next.setAttribute("aria-disabled", lineup.scrollLeft >= maxScroll - tolerance);

    const bounds = lineup.getBoundingClientRect();
    const visible = cards.filter(card => {
      const rect = card.getBoundingClientRect();
      return rect.left >= bounds.left - tolerance && rect.right <= bounds.right + tolerance;
    });
    if (!visible.length) return;

    const first = cards.indexOf(visible[0]) + 1;
    const last = cards.indexOf(visible[visible.length - 1]) + 1;
    const label = first === last
      ? `${first} / ${cards.length} · ${visible[0].querySelector(".who").textContent}`
      : `${first}–${last} / ${cards.length}`;
    if (position.textContent !== label) position.textContent = label;
  }

  function move(direction) {
    const current = lineup.scrollLeft;
    const maxScroll = lineup.scrollWidth - lineup.clientWidth;
    const padding = parseFloat(getComputedStyle(lineup).scrollPaddingLeft) || 0;
    const start = lineup.getBoundingClientRect().left + padding;
    const stops = cards.map(card => {
      const offset = current + card.getBoundingClientRect().left - start;
      return Math.max(0, Math.min(offset, maxScroll));
    });
    const target = direction > 0
      ? stops.find(offset => offset > current + tolerance)
      : stops.reverse().find(offset => offset < current - tolerance);
    if (target !== undefined) lineup.scrollLeft = target;
  }

  previous.addEventListener("click", () => move(-1));
  next.addEventListener("click", () => move(1));
  lineup.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
  document.querySelector(".scroll-hint").hidden = true;
})();
