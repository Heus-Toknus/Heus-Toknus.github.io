(() => {
  const root = document.documentElement;
  root.dataset.intensity = Meadow.state.intensity;
  root.classList.toggle("low-power", Meadow.state.power);
  const wind = document.querySelector(".wind");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const key = "heustokenas.motion";
  let paused = false;
  try {
    paused = localStorage.getItem(key) === "off";
  } catch {} // Storage may be disabled.

  function updateMotion(on) {
    if (root.dataset.motion || !on) root.classList.add("settled");
    root.dataset.motion = on ? "on" : "off";
    wind.setAttribute("aria-pressed", String(on));
    document.dispatchEvent(new Event("site-motion"));
  }
  wind.hidden = false;
  updateMotion(!paused && !reduced.matches);
  reduced.addEventListener("change", () => updateMotion(!paused && !reduced.matches));
  wind.addEventListener("click", () => {
    paused = root.dataset.motion === "on";
    updateMotion(!paused);
    try {
      localStorage.setItem(key, root.dataset.motion);
    } catch {}
  });

  // The marker follows the pointer or keyboard, then returns to the reading position.
  const header = document.querySelector(".mast");
  const nav = header.querySelector(".menu");
  const marker = nav.querySelector(".marker");
  const links = Array.from(nav.querySelectorAll('a[href^="#"]'));
  const sections = links.map(link => document.querySelector(link.hash));
  let active = links[0];
  let hover = null;
  function align() {
    const link = hover || nav.querySelector("a:focus-visible") || active;
    marker.style.width = link.offsetWidth + "px";
    marker.style.transform = "translateX(" + link.offsetLeft + "px)";
  }
  nav.querySelectorAll("a").forEach(link => {
    link.addEventListener("pointerenter", event => {
      if (event.pointerType === "touch") return;
      hover = link;
      align();
    });
  });
  nav.addEventListener("pointerleave", () => { hover = null; align(); });
  nav.addEventListener("focusin", align);
  nav.addEventListener("focusout", () => requestAnimationFrame(align));

  function track() {
    const atEnd = window.scrollY + innerHeight >= root.scrollHeight - 2;
    let index = 0;
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= Math.max(110, innerHeight * .32)) index = i;
    });
    const link = atEnd ? links[links.length - 1] : links[index];
    header.classList.toggle("compact", scrollY > 52);
    if (active !== link) {
      active.removeAttribute("aria-current");
      active = link;
      active.setAttribute("aria-current", "location");
      align();
    }
  }
  window.addEventListener("scroll", track, { passive: true });
  window.addEventListener("resize", track);
  new ResizeObserver(align).observe(nav);
  document.addEventListener("site-lang", () => {
    wind.title = wind.getAttribute("aria-label");
    track();
    align();
  });
  document.querySelector(".lang").addEventListener("click", event => {
    if (!event.target.closest("button") || root.dataset.motion !== "on") return;
    document.querySelectorAll(".scene, .library, .roster").forEach(section => {
      section.animate({ opacity: [.66, 1] }, 320);
    });
  });

  const courses = document.querySelectorAll(".course");
  courses.forEach((link, i) => {
    link.style.setProperty("--delay", (i % 3) * 65 + "ms");
    link.addEventListener("pointermove", event => {
      if (event.pointerType !== "mouse" || root.dataset.motion !== "on") return;
      const bounds = link.getBoundingClientRect();
      link.style.setProperty("--x", event.clientX - bounds.left + "px");
      link.style.setProperty("--y", event.clientY - bounds.top + "px");
    }, { passive: true });
  });
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      if (root.dataset.motion === "on") {
        const target = entry.target;
        target.classList.add("entered");
        // Never replay a reveal when a visitor turns motion back on.
        setTimeout(() => target.classList.remove("entered"), 1300);
      }
      reveal.unobserve(entry.target);
    }
  });
  document.querySelectorAll(".heading, .course, .roster").forEach(item => reveal.observe(item));
})();
