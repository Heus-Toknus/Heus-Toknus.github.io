// Shared local history. Course answers stay in their original storage formats.
(() => {
  const key = "heustokenas.trail.v1";
  const courses = ["prompt-guide", "zhanke", "c-xiezuo", "manmandong-cpp", "gaoshu-review", "unity-learn", "c-review"];
  const badges = [
    ["arrival", "初入原野", "First steps", "第一次来到这里", "Visit the meadow"],
    ["light", "追光者", "Light chaser", "在草地上唤起萤火", "Call the fireflies in the grass"],
    ["wish", "月下许愿", "Moon wish", "连续轻触月亮三次", "Tap the moon three times"],
    ["hello", "初次相遇", "A new friend", "和一位助理聊一句", "Greet an assistant"],
    ["friends", "全员集合", "All together", "和五位助理都聊过", "Greet all five assistants"],
    ["code", "第一行代码", "First line of code", "完成一次编程练习", "Complete a coding exercise"],
    ["night", "夜行者", "Night owl", "在零点至清晨五点来访", "Visit between midnight and 5 am"],
    ["explore", "风的旅行者", "Wind traveller", "走访七个课程入口", "Explore all seven courses"]
  ];
  function read(name, fallback) {
    try { return JSON.parse(localStorage.getItem(name)) ?? fallback; }
    catch { return fallback; }
  }
  function day() {
    const d = new Date();
    return [d.getFullYear(), d.getMonth()+1, d.getDate()].map(n => String(n).padStart(2, "0")).join("-");
  }
  const defaults = () => ({
    days: [], seen: [], spoken: [], badges: {}, last: "", pages: {}, unity: [],
    pinned: -1, selected: 0, outfit: 0, intensity: "normal", power: false
  });
  const state = Object.assign(defaults(), read(key, {}));
  let persistent = true;
  function save() {
    try { localStorage.setItem(key, JSON.stringify(state)); }
    catch { persistent = false; }
  }
  function refresh() {
    if (persistent) Object.assign(state, defaults(), read(key, {}));
  }
  window.addEventListener("pageshow", e => { if (e.persisted) refresh(); });
  window.addEventListener("storage", e => {
    if (e.key === key || !e.key) refresh();
  });
  function add(array, value) {
    if (!array.includes(value)) array.push(value);
  }
  const queue = [];
  function toast() {
    const message = document.createElement("div");
    message.className = "trail-toast";
    message.setAttribute("role", "status");
    document.body.append(message);
    const en = document.documentElement.lang === "en";
    message.textContent = (en ? "✦  Unlocked  ·  " : "✦  解锁成就  ·  ") + queue[0][en ? 2 : 1];
    setTimeout(() => {
      message.remove();
      queue.shift();
      if (queue.length) toast();
    }, 3100);
  }
  function award(id) {
    if (state.badges[id]) return;
    state.badges[id] = day();
    save();
    if (queue.push(badges.find(b => b[0] === id)) === 1) toast();
  }
  function meet(index) {
    add(state.spoken, index);
    save();
    award("hello");
    if (state.spoken.length === 5) award("friends");
  }
  function explore(course) {
    add(state.seen, course);
    save();
    if (courses.every(c => state.seen.includes(c))) award("explore");
  }
  const slug = location.pathname.split("/")[1];
  function visit(page) {
    if (!courses.includes(slug)) return;
    add(state.days, day());
    state.last = slug;
    if (page !== undefined) state.pages[slug] = String(page);
    explore(slug);
  }

  function unityLesson(id) {
    visit(id);
    const mark = document.createElement("button");
    mark.className = "mark-read";
    function refresh() {
      const done = state.unity.includes(id);
      mark.textContent = (done ? "✓ 已读完本课 · 撤销" : "标记本课已读") + "　" + state.unity.length + " / 17";
      mark.setAttribute("aria-pressed", done);
    }
    mark.addEventListener("click", () => {
      if (state.unity.includes(id)) state.unity = state.unity.filter(n => n !== id);
      else state.unity.push(id);
      visit(id);
      refresh();
    });
    document.querySelector("article .pager").before(mark);
    refresh();
  }
  window.Meadow = { state, key, courses, badges, save, read, visit, meet, award, explore,
    get persistent() { return persistent; } };
  if (courses.includes(slug)) {
    visit();
    const lesson = location.pathname.match(/^\/unity-learn\/lessons\/(\d\d)\.html$/);
    if (lesson) unityLesson(lesson[1]);
  }
  if ("serviceWorker" in navigator && window.isSecureContext && /^https?:$/.test(location.protocol)) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        document.dispatchEvent(new Event("offline-unavailable"));
      });
    });
  }
})();
