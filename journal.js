(() => {
  const { state, read, courses, badges, save, explore, award } = Meadow;
  const dialog = document.querySelector(".journal");
  const pages = dialog.querySelector(".pages");
  const tabs = [...dialog.querySelectorAll("[data-tab]")];
  const wind = document.querySelector(".wind");
  const links = [...document.querySelectorAll(".course")];
  links.forEach((link,i) => {
    const record = () => explore(courses[i]);
    link.addEventListener("click", record);
    link.addEventListener("auxclick", e => { if (e.button === 1) record(); });
  });
  const t = (zh,en) => document.documentElement.lang === "en" ? en : zh;
  const lessonNames = () => links.map(link => link.querySelector("strong").textContent);
  const quizKey = "zhanke.pages.v1";
  const campKey = "c-xiezuo-done";
  const reviewKey = "heus-c-practice1";
  const cppKey = "mandong-cpp-pages-v1";
  let tab = "archive", promptInstall, offline = "pending";
  let syllabus;
  async function loadCourse(path) {
    const response = await fetch("/" + path + "/course.json");
    if (!response.ok) throw Error("Course unavailable");
    return response.json();
  }

  function address(i, page) {
    const url = links[i].getAttribute("href");
    if (!page) return url;
    if (i === 1 && /^[a-z0-9-]+$/.test(page)) return url + "#/l/" + page;
    if (i === 2 && /^[1-8]$/.test(page)) return url + "#level-" + page;
    if (i === 3 && /^(0[1-9]|1[0-3])$/.test(page)) return url + "#/c/" + page;
    if (i === 5 && /^(0[1-9]|1[0-7])$/.test(page)) return url + "lessons/" + page + ".html";
    if (i === 6 && /^([0-9]|1[0-9]|2[0-3])$/.test(page)) return url + "#q-" + page;
    return url;
  }

  function progress(lessons, chapters) {
    const c = read(quizKey, {});
    const cpp = read(cppKey, {});
    const camp = read(campKey, []);
    const review = read(reviewKey, {});
    const count = Object.values(review).filter(v => v === 1).length;
    let tasks = camp.length + count;
    const units = {};
    if (lessons) {
      let mastered = 0;
      for (const lesson of lessons) {
        const writes = lesson.blocks.filter(b => b.type === "write");
        const correct = lesson.quiz.filter(q => c.answers?.[q.id] === q.answer).length;
        const written = writes.filter(w => c.writes?.[w.id]).length;
        tasks += correct + written;
        if (correct === lesson.quiz.length && written === writes.length && correct + written > 0) mastered++;
      }
      units[1] = [mastered, lessons.length, t("课","lessons")];
    }
    if (chapters) {
      const sections = chapters.flatMap(ch => ch.sections);
      const done = sections.filter(section => cpp.done?.includes(section.id));
      tasks += done.filter(section => section.kind === "quiz").length;
      units[3] = [done.length,sections.length,t("节","sections")];
    }
    units[2] = [camp.length,8,t("关","levels")];
    units[5] = [state.unity.length,17,t("课","lessons")];
    units[6] = [count,24,t("题","tasks")];
    return { tasks, units, recent: c.recent };
  }

  // These independent projects keep their own storage schemas. Only read
  // aggregate counts, never include their records in a restore operation.
  function independentStats(i) {
    const label = t("独立站","Separate site");
    if (i === 0) {
      const answers = read("prompt-guide-progress-v1",{}).answers || {};
      const count = Object.values(answers).reduce((n,row) =>
        n + Object.values(row || {}).filter(Number.isInteger).length, 0);
      if (count) return label + t(" · 已答 " + count + " 题"," · " + count + " answered");
    }
    if (i === 4) {
      const { answered, correct } = read("gaoshu-review-v1",{});
      if (Number.isInteger(answered) && answered > 0 && Number.isInteger(correct)) {
        return label + t(" · 答对 "," · ") + correct + " / " + answered + t(" 次"," correct");
      }
    }
    return label;
  }

  async function showArchive() {
    const page = pages.querySelector("#archive");
    if (!syllabus) {
      page.textContent = t("正在读取课程…","Reading courses…");
      syllabus = Promise.all(["zhanke","manmandong-cpp"].map(slug => loadCourse(slug).catch(() => null)));
    }
    const [c,cpp] = await syllabus;
    if (!c || !cpp) syllabus = null;
    const { tasks, units, recent } = progress(c?.lessons,cpp);
    const names = lessonNames();
    const last = state.last ? courses.indexOf(state.last) : (recent ? 1 : -1);
    const url = i => address(i, state.pages[courses[i]] || (i === 1 && recent));
    const rows = names.map((name,i) => {
      const independent = i === 0 || i === 4;
      const item = units[i];
      const status = independent ? independentStats(i) :
        item ? item[0] + " / " + item[1] + " " + item[2] : t("课程未载入","Unavailable");
      return '<a class="course-row" href="' + url(i) + '"><span>' + name + '</span><small>' + status +
        ' ↗</small>' + (item ? '<progress aria-label="' + name + '" max="' + item[1] + '" value="' + item[0] + '"></progress>' : '') + '</a>';
    });
    const local = [1,2,3,5,6];
    const order = [...local,0,4];
    const stat = (n,text) => '<div><b>' + n + '</b><small>' + text + '</small></div>';
    page.innerHTML = '<div class="metrics">' + stat(state.days.length,t("学习天数","Study days")) +
      stat(!cpp || !c ? "—" : tasks,t("已完成练习","Exercises")) +
      stat(Object.keys(state.badges).length + " / 8",t("已获成就","Badges")) + '</div>' +
      (local.includes(last) ? '<a class="resume" href="' + url(last) + '">' + t("继续学习","Resume") +
        '　·　' + names[last] + ' <span>→</span></a>' : '') +
      order.map(i => rows[i]).join("") +
      '<p class="note">' + t("统计来自本站五门课，学习天数从启用档案后开始累计。独立站仅显示此浏览器已有的答题记录。",
        "Totals cover five local courses. Days start with this journal. Separate sites show existing records from this browser only.") + '</p>';
    page.querySelectorAll(".course-row").forEach((row,i) => {
      row.addEventListener("click", () => explore(courses[order[i]]));
    });
  }

  const symbols = [
    "M2 19l7-13 4 7 3-5 6 11zM7 19l6-6",
    "M12 2q1 9 10 10-9 1-10 10-1-9-10-10 9-1 10-10Z",
    "M18 18A10 10 0 0 1 7 3a10 10 0 1 0 11 15Zm-1-14v8m-4-4h8",
    "M3 4h18v13H10l-5 4v-4H3zM7 9h10M7 12h6",
    "M4 18 2 7l6 4 4-8 4 8 6-4-2 11ZM5 21h14",
    "m7 6-5 6 5 6m10-12 5 6-5 6M14 3 10 21",
    "M2 18h20M5 15a7 7 0 0 1 14 0M12 2v3M3 6l2 2m16-2-2 2",
    "M3 8h9a2.5 2.5 0 1 0-2.5-2.5M2 12h17a2.5 2.5 0 1 0-2.5-2.5M5 16h10a2.5 2.5 0 1 1-2.5 2.5"
  ];
  function showBadges() {
    const count = Object.keys(state.badges).length;
    const items = badges.map(([id,zh,en,desc,hint],i) => {
      const date = state.badges[id];
      return '<li class="' + (date ? 'earned' : '') + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' +
        symbols[i] + '"/></svg><div><b>' + t(zh,en) + '</b><small>' + (date || t(desc,hint)) + '</small></div></li>';
    });
    pages.querySelector("#badges").innerHTML = '<div class="collection">' + t("原野奇遇","Meadow encounters") +
      '　' + count + ' / 8' + (count === 8 ? t("　✦ 原野收藏家","　✦ Meadow collector") : "") +
      '</div><ul class="medals">' + items.join("") + '</ul>';
  }

  function offlineLabel() {
    const info = pages.querySelector("#offline");
    if (info) info.textContent = offline === "ready" ? t("已可离线阅读","Ready offline") :
      offline === "pending" ? t("正在准备离线内容…","Preparing offline content…") : t("离线内容暂不可用","Offline content unavailable");
  }
  function unavailable() { offline = "unavailable"; offlineLabel(); }
  if ("serviceWorker" in navigator && isSecureContext && /^https?:$/.test(location.protocol)) {
    document.addEventListener("offline-unavailable", unavailable);
    navigator.serviceWorker.ready.then(() => { offline = "ready"; offlineLabel(); });
    setTimeout(() => { if (offline === "pending") unavailable(); },30000);
  } else unavailable();
  window.addEventListener("beforeinstallprompt", e => {
    e.preventDefault();
    promptInstall = e;
    pages.querySelector("#install")?.removeAttribute("hidden");
  });

  function settings() {
    const page = pages.querySelector("#prefs");
    const languages = t("界面语言","Language");
    const row = (name,control) => '<label><span>' + name + '</span>' + control + '</label>';
    const check = (id,on) => '<input id="' + id + '" type="checkbox"' + (on ? " checked" : "") + '>';
    const select = (id,options) => '<select id="' + id + '">' + options.map(option => '<option>' + option + '</option>').join("") + '</select>';
    const characters = [...document.querySelectorAll(".who-open")].map(button => button.textContent);
    page.innerHTML = row(languages,select("language",["中文","English"])) +
      row(t("默认助理","Assistant"),select("assistant",[t("上次选择","Last used"),...characters])) +
      row(t("页面动效","Page motion"),check("motion",document.documentElement.dataset.motion === "on")) +
      row(t("环境动效强度","Intensity"),select("intensity",[t("轻柔","Gentle"),t("标准","Standard")])) +
      row(t("省电模式","Low power"),check("power",state.power)) +
      '<h3>' + t("离线学习","Offline study") + ' · <span id="offline"></span></h3>' +
      '<p class="note">' + t("准备完成后，首页和五门本站课程可离线使用。通过浏览器菜单安装，iPhone 可在 Safari 的分享菜单中选「添加到主屏幕」。",
        "Home and five local courses work offline when ready. Install via your browser menu, or use Share → Add to Home Screen in Safari on iPhone.") + '</p>' +
      '<button class="journal-action" id="install" hidden>' + t("安装到设备","Install app") + '</button>' +
      '<h3>' + t("备份与恢复","Backups") + '</h3><p class="note">' +
      (Meadow.persistent ? t("包含本站五门课的进度、写作营草稿、成就和偏好。独立站数据除外。导入前请先备份本机记录。","Includes five local courses, C drafts, badges and preferences. Separate sites are excluded. Back up before restoring.") :
        t("浏览器未允许保存，本次记录只在当前页面有效。","Storage disabled. This session will not be saved.")) +
      '</p><button class="journal-action" id="export">' + t("导出记录","Export") +
      '</button> <button class="journal-action" id="import">' + t("导入记录","Import") +
      '</button><input hidden type="file" accept=".json,application/json"><p class="note" role="status"></p>';
    const get = selector => page.querySelector(selector);
    const language = get("#language");
    language.selectedIndex = t(0,1);
    language.onchange = () => document.querySelectorAll(".lang button")[language.selectedIndex].click();
    get("#assistant").selectedIndex = state.pinned + 1;
    get("#assistant").onchange = e => {
      state.pinned = e.target.selectedIndex - 1;
      save();
      document.dispatchEvent(new Event("pin-assistant"));
    };
    get("#motion").onchange = () => wind.click();
    get("#intensity").selectedIndex = state.intensity === "gentle" ? 0 : 1;
    get("#intensity").onchange = get("#power").onchange = () => {
      document.documentElement.dataset.intensity = state.intensity = get("#intensity").selectedIndex ? "normal" : "gentle";
      state.power = get("#power").checked;
      document.documentElement.classList.toggle("low-power",state.power);
      save();
      document.dispatchEvent(new Event("site-motion"));
    };
    offlineLabel();
    const install = get("#install");
    install.hidden = !promptInstall;
    install.onclick = () => { promptInstall.prompt(); promptInstall = null; install.hidden = true; };
    const status = get('[role="status"]');
    const file = get('[type="file"]');
    get("#export").onclick = () => {
      try { StudyBackup.download(); }
      catch { status.textContent = t("导出失败，请检查本机记录和存储权限。","Check local records and browser storage access."); }
    };
    get("#import").onclick = () => file.click();
    file.onchange = async () => {
      if (!file.files.length) return;
      try {
        await StudyBackup.restore(file.files[0], t("用备份覆盖本机学习记录、草稿、成就和网站偏好？",
          "Replace local study progress, drafts, badges and preferences with this backup?"));
      } catch {
        status.textContent = t("未导入。请检查备份文件和浏览器存储空间。","Import failed. Check your backup and browser storage.");
      }
      file.value = "";
    };
  }

  function display(name) {
    tab = name;
    for (const button of tabs) {
      const active = name === button.dataset.tab;
      button.setAttribute("aria-pressed", active);
      pages.querySelector("#" + button.dataset.tab).hidden = !active;
    }
    pages.scrollTop = 0;
    if (tab === "archive") showArchive();
    if (tab === "badges") showBadges();
    if (tab === "prefs") settings();
  }
  function open(name) {
    display(name);
    if (!dialog.open) dialog.showModal();
  }
  function fromHash() {
    if (tabs.some(b => "#" + b.dataset.tab === location.hash)) open(location.hash.slice(1));
  }
  for (const button of document.querySelectorAll("[data-journal]")) {
    button.hidden = false;
    button.onclick = () => open(button.dataset.journal);
  }
  tabs.forEach(b => { b.onclick = () => display(b.dataset.tab); });
  dialog.querySelector(".dismiss").onclick = () => dialog.close();
  dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener("close", () => {
    if (tabs.some(b => "#" + b.dataset.tab === location.hash)) history.replaceState(null,"",location.pathname + location.search);
  });
  window.addEventListener("hashchange", fromHash);
  window.addEventListener("pageshow", () => { if (dialog.open) display(tab); });
  document.addEventListener("site-lang", () => {
    document.querySelector(".open-settings").title = t("原野手记与设置","Journal and settings");
    if (dialog.open) display(tab);
  });
  window.addEventListener("DOMContentLoaded", () => {
    award("arrival");
    if (new Date().getHours() < 5) award("night");
    if (read(campKey,[]).length || Object.values(read(quizKey,{}).writes || {}).some(Boolean)
        || Object.entries(read(reviewKey,{})).some(([k,v]) => +k >= 18 && v === 1)) award("code");
    fromHash();
  });
})();
