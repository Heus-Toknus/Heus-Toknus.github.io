(() => {
  const root = document.documentElement;
  const text = [...document.querySelectorAll("[data-en]")];
  const buttons = [...document.querySelectorAll("[data-lang]")];
  const dialog = document.querySelector(".lightbox");
  const photo = dialog.querySelector("img");
  const shots = [...document.querySelectorAll(".shots button")];
  const video = document.querySelector("video");
  const prev = dialog.querySelector(".prev");
  const next = dialog.querySelector(".next");
  const close = dialog.querySelector(".close");
  let current = 0;
  let lang = "zh";
  let reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  try {
    if (localStorage.getItem("heustokenas.lang") === "en") lang = "en";
    reduced ||= localStorage.getItem("heustokenas.motion") === "off";
  } catch {}
  root.dataset.motion = reduced ? "off" : "on";
  text.forEach(el => { el.dataset.zh = el.textContent; });
  function translate(language) {
    root.lang = language === "en" ? "en" : "zh-Hans";
    text.forEach(el => { el.textContent = el.dataset[language]; });
    buttons.forEach(b => b.setAttribute("aria-pressed", b.dataset.lang === language));
    [prev,next,close,video].forEach((el,i) => {
      el.setAttribute("aria-label", (language === "en"
        ? ["Previous","Next","Close","Xiaoqing model turntable"]
        : ["上一张","下一张","关闭","小晴的三维模型转身展示"])[i]);
    });
  }
  buttons.forEach(b => b.onclick = () => {
    translate(b.dataset.lang);
    try { localStorage.setItem("heustokenas.lang", b.dataset.lang); } catch {}
  });
  translate(lang);
  function show(index) {
    current = (index + shots.length) % shots.length;
    const selected = shots[current];
    photo.src = selected.querySelector("img").src;
    photo.alt = selected.textContent;
    dialog.querySelector("#caption").textContent = (current+1) + " / " + shots.length + "　" + photo.alt;
    if (!dialog.open) dialog.showModal();
    if (!reduced) photo.animate({ opacity: [.54,1] }, {duration: 280, easing: "ease-out"});
  }
  shots.forEach((button,i) => { button.onclick = () => show(i); });
  prev.onclick = () => show(current-1);
  next.onclick = () => show(current+1);
  close.onclick = () => dialog.close();
  dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
  dialog.onkeydown = e => {
    if (e.key === "ArrowLeft") prev.click();
    if (e.key === "ArrowRight") next.click();
  };
  let start;
  photo.onpointerdown = e => {
    if (e.isPrimary) start = { x:e.clientX, y:e.clientY };
  };
  photo.onpointerup = e => {
    if (!start || !e.isPrimary) return;
    const dx = e.clientX - start.x;
    if (Math.abs(dx) > Math.max(45, Math.abs(start.y-e.clientY))) show(current + Math.sign(-dx));
    start = null;
  };
  photo.onpointercancel = () => { start = null; };
  document.addEventListener("visibilitychange", () => { if (document.hidden) video.pause(); });
})();
