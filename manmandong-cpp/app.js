const KEY = "mandong-cpp-pages-v1";

function esc(value) {
  return String(value)
    .replace(/&/g, "&" + "amp;")
    .replace(/</g, "&" + "lt;")
    .replace(/>/g, "&" + "gt;")
    .replace(/"/g, "&" + "quot;");
}

function todayKey(offset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

function emptyState() {
  return { done: [], chapterSection: {}, streak: 0, lastStudyDate: null };
}

function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptyState();
    const data = JSON.parse(raw);
    return {
      done: Array.isArray(data.done) ? data.done : [],
      chapterSection: data.chapterSection && typeof data.chapterSection === "object" ? data.chapterSection : {},
      streak: Number(data.streak) || 0,
      lastStudyDate: data.lastStudyDate || null,
    };
  } catch {
    return emptyState();
  }
}

function saveState(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); }
  catch { document.querySelector(".study-bar a:last-child").textContent = "本次记录无法保存"; }
}

function chapterDone(chapter, done) {
  return chapter.sections.every((section) => done.includes(section.id));
}

const app = document.querySelector("#app");
let chapters = [];
let state = loadState();
let picked = null;

function route() {
  const hash = location.hash || "#/";
  const lesson = hash.match(/^#\/c\/([^/]+)$/);
  if (lesson) return { name: "lesson", id: decodeURIComponent(lesson[1]) };
  return { name: "home" };
}

function go(hash) {
  if (location.hash === hash) render();
  else location.hash = hash;
}

function render() {
  const current = route();
  if (current.name === "lesson") renderLesson(current.id);
  else renderHome();
}

function renderHome() {
  const finished = chapters.filter((chapter) => chapterDone(chapter, state.done)).length;
  const current = chapters.find((chapter) => !chapterDone(chapter, state.done)) ?? chapters[0];
  const allDone = finished === chapters.length;
  const studiedToday = state.lastStudyDate === todayKey();
  const title = allDone ? "第一阶段学完了" : studiedToday ? "今天已经看过" : "今天还没学";
  const copy = allDone
    ? "可以按章节再看一遍。指针和继承先不在这门课里。"
    : studiedToday
      ? "还想再看一节也行。不用先去找视频。"
      : "不用先去找视频。点开下一节，几分钟就能看完。";
  const cta = allDone
    ? "从第 1 章再看"
    : finished === 0
      ? "从第 1 章开始"
      : `继续第 ${current.id} 章 · ${current.title}`;
  const streak =
    state.streak > 0 ? `<p class="nums">连续 ${state.streak} 天</p>` : "";

  app.innerHTML = `
    <main class="wrap">
      <header class="row">
        <div class="mark">C++</div>
        <div>
          <h1 class="title">慢慢懂</h1>
          <p class="kicker">讲解写在课里。视频可以先不看。</p>
        </div>
      </header>
      <section class="hero">
        <div class="hero-top">
          <p>第一阶段 · ${chapters.length} 章</p>
          ${streak}
        </div>
        <h2>${esc(title)}</h2>
        <p>${esc(copy)}</p>
        <a class="cta" href="#/c/${esc(current.id)}">${esc(cta)}</a>
      </section>
      <div class="section-head">
        <h2>目录</h2>
        <p class="muted nums">已学完 ${finished} / ${chapters.length}</p>
      </div>
      <ol class="list">
        ${chapters
          .map((chapter) => {
            const done = chapterDone(chapter, state.done);
            return `<li><a class="card" href="#/c/${esc(chapter.id)}">
              <span class="card-row">
                <span class="id">${esc(chapter.id)}</span>
                <span>
                  <span class="name">${esc(chapter.title)}${done ? " ✓" : ""}</span>
                  <span class="blurb">${esc(chapter.blurb)}</span>
                  <span class="mins nums">大约 ${chapter.minutes} 分钟</span>
                </span>
              </span>
            </a></li>`;
          })
          .join("")}
      </ol>
      <footer class="foot">
        <p>每一章只用到那一章和前面学过的写法。进度存在这台手机或电脑的浏览器里，换设备不会自动带上。</p>
        <div id="reset"></div>
      </footer>
    </main>`;

  const reset = document.querySelector("#reset");
  const ask = document.createElement("button");
  ask.type = "button";
  ask.className = "linkish";
  ask.textContent = "清除学习记录";
  ask.addEventListener("click", () => {
    reset.replaceChildren();
    const yes = document.createElement("button");
    yes.type = "button";
    yes.className = "btn ghost";
    yes.textContent = "确认清除";
    yes.addEventListener("click", () => {
      state = emptyState();
      saveState(state);
      render();
    });
    const no = document.createElement("button");
    no.type = "button";
    no.className = "btn ghost";
    no.textContent = "取消";
    no.addEventListener("click", render);
    const row = document.createElement("div");
    row.className = "actions";
    row.append(yes, no);
    reset.append(row);
  });
  reset.append(ask);
}

function renderLesson(id) {
  const chapter = chapters.find((item) => item.id === id);
  if (!chapter) {
    app.innerHTML = `<main class="wrap"><h1 class="title">没有这一章</h1><p style="margin-top:1rem"><a class="back" href="#/">回目录</a></p></main>`;
    return;
  }
  Meadow.visit(id);
  const total = chapter.sections.length;
  let index = Number(state.chapterSection[id] ?? 0);
  if (!Number.isFinite(index)) index = 0;
  index = Math.min(Math.max(index, 0), total - 1);
  const section = chapter.sections[index];
  const solved = section.kind === "quiz" && picked != null && section.choices[picked]?.ok === true;
  const blocked = section.kind === "quiz" && !solved;
  const last = index === total - 1;
  const next = chapters[chapters.findIndex((item) => item.id === id) + 1];
  const nextLabel = blocked ? "先选对答案" : last ? (next ? "下一章" : "学完，回目录") : "下一节";

  app.innerHTML = `
    <div class="wrap">
      <header class="top">
        <div class="top-row">
          <a class="back" href="#/">‹ 目录</a>
          <p class="muted nums" style="margin-left:auto">${index + 1} / ${total}</p>
        </div>
        <h1 class="lesson-title">第 ${esc(chapter.id)} 章 · ${esc(chapter.title)}</h1>
        <p class="scope">新学：${esc(chapter.fresh.join("、"))}。先不用：${esc(chapter.notYet.join("、"))}。</p>
        <div class="bar" role="progressbar" aria-valuemin="1" aria-valuemax="${total}" aria-valuenow="${index + 1}">
          <span style="width:${((index + 1) / total) * 100}%"></span>
        </div>
      </header>
      <article class="lesson">
        <h2>${esc(section.title)}</h2>
        <div id="body"></div>
        <details class="toc">
          <summary>本章小节</summary>
          <ul class="toc-list" id="toc"></ul>
        </details>
      </article>
    </div>
    <div class="dock">
      <div class="dock-inner">
        <button type="button" class="btn ghost" id="prev" ${index === 0 ? "disabled" : ""}>上一节</button>
        <button type="button" class="btn primary" id="next" ${blocked ? "disabled" : ""}>${esc(nextLabel)}</button>
      </div>
    </div>`;

  document.querySelector("#body").append(sectionBody(section));
  const toc = document.querySelector("#toc");
  chapter.sections.forEach((item, i) => {
    const li = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.className = "jump" + (i === index ? " on" : "");
    const tick = document.createElement("span");
    tick.className = "tick";
    tick.textContent = state.done.includes(item.id) ? "✓" : "";
    const label = document.createElement("span");
    label.textContent = `${i + 1}. ${item.title}`;
    button.append(tick, label);
    button.addEventListener("click", () => {
      picked = null;
      state.chapterSection[id] = i;
      saveState(state);
      window.scrollTo(0, 0);
      render();
    });
    li.append(button);
    toc.append(li);
  });

  document.querySelector("#prev").addEventListener("click", () => move(chapter, index, index - 1));
  document.querySelector("#next").addEventListener("click", () => move(chapter, index, index + 1));
}

function sectionBody(section) {
  const box = document.createElement("div");
  box.className = "stack";
  if (section.kind === "read") {
    for (const paragraph of section.body) {
      const p = document.createElement("p");
      p.textContent = paragraph;
      box.append(p);
    }
    return box;
  }
  if (section.kind === "code") {
    const hint = document.createElement("p");
    hint.className = "muted";
    hint.textContent = "先看懂它会做什么。这一课不在网页里编译。";
    box.append(hint, codeBlock(section.code));
    const notes = document.createElement("ol");
    notes.className = "notes";
    for (const note of section.notes) {
      const li = document.createElement("li");
      li.textContent = note;
      notes.append(li);
    }
    box.append(notes);
    if (section.output) {
      const out = document.createElement("div");
      out.className = "out";
      const label = document.createElement("p");
      label.textContent = section.outputHint || "屏幕上会看到";
      const pre = document.createElement("pre");
      pre.textContent = section.output;
      out.append(label, pre);
      box.append(out);
    }
    return box;
  }
  const prompt = document.createElement("p");
  prompt.textContent = section.prompt;
  box.append(prompt);
  if (section.code) box.append(codeBlock(section.code));
  section.choices.forEach((choice, i) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "choice" + (picked === i ? (choice.ok ? " ok" : " bad") : "");
    button.textContent = choice.text;
    if (picked === i) {
      const why = document.createElement("span");
      why.className = "why";
      why.textContent = choice.why;
      button.append(why);
    }
    button.addEventListener("click", () => {
      picked = i;
      render();
    });
    box.append(button);
  });
  return box;
}

function codeBlock(code) {
  const wrap = document.createElement("div");
  wrap.className = "code";
  const pre = document.createElement("pre");
  pre.textContent = String(code).replace(/\n$/, "");
  wrap.append(pre);
  return wrap;
}

function move(chapter, index, nextIndex) {
  const section = chapter.sections[index];
  if (nextIndex > index && section.kind === "quiz") {
    const choice = picked != null ? section.choices[picked] : undefined;
    if (!choice?.ok) return;
  }
  if (nextIndex > index) {
    if (!state.done.includes(section.id)) state.done.push(section.id);
    const today = todayKey(0);
    if (state.lastStudyDate !== today) {
      state.streak = state.lastStudyDate === todayKey(-1) ? state.streak + 1 : 1;
      state.lastStudyDate = today;
    }
    state.chapterSection[chapter.id] = Math.min(nextIndex, chapter.sections.length - 1);
  } else {
    state.chapterSection[chapter.id] = nextIndex;
  }
  picked = null;
  saveState(state);
  if (nextIndex >= chapter.sections.length) {
    const upcoming = chapters[chapters.findIndex((item) => item.id === chapter.id) + 1];
    window.scrollTo(0, 0);
    go(upcoming ? `#/c/${upcoming.id}` : "#/");
    return;
  }
  window.scrollTo(0, 0);
  render();
}

fetch("./course.json")
  .then((response) => {
    if (!response.ok) throw new Error("course");
    return response.json();
  })
  .then((data) => {
    chapters = data;
    render();
    window.addEventListener("hashchange", () => {
      picked = null;
      render();
    });
  })
  .catch(() => {
    app.textContent = "课程没打开。请刷新再试。";
  });
