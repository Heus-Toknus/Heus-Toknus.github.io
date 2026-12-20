const KEY = "zhanke.pages.v1";
const app = document.querySelector("#app");
let course = [];
let state = loadState();

function esc(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function loadState() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) || "{}");
    return {
      answers: data.answers && typeof data.answers === "object" ? data.answers : {},
      writes: data.writes && typeof data.writes === "object" ? data.writes : {},
      step: data.step && typeof data.step === "object" ? data.step : {},
      openChapter: typeof data.openChapter === "string" ? data.openChapter : "",
    };
  } catch {
    return { answers: {}, writes: {}, step: {}, openChapter: "" };
  }
}

function save() {
  localStorage.setItem(KEY, JSON.stringify(state));
}

function chapters() {
  const list = [];
  for (const lesson of course) {
    const last = list[list.length - 1];
    if (!last || last.id !== lesson.chapter) {
      list.push({ id: lesson.chapter, title: lesson.chapterTitle, lessons: [lesson] });
    } else last.lessons.push(lesson);
  }
  return list;
}

function writesOf(lesson) {
  return lesson.blocks.filter((block) => block.type === "write").map((block) => block.id);
}

function statusOf(lesson) {
  const writes = writesOf(lesson);
  const quizOk = lesson.quiz.every((quiz) => state.answers[quiz.id] === quiz.answer);
  const writeOk = writes.every((id) => state.writes[id]);
  if (quizOk && writeOk && lesson.quiz.length + writes.length > 0) return "已掌握";
  const answered = lesson.quiz.some((quiz) => state.answers[quiz.id] !== undefined);
  const wrote = writes.some((id) => state.writes[id]);
  if (!answered && !wrote) return "未学";
  const correct = lesson.quiz.filter((quiz) => state.answers[quiz.id] === quiz.answer).length;
  return `${correct}/${lesson.quiz.length}`;
}

function buildSteps(lesson) {
  const steps = [{ kind: "cover" }];
  let kicker = "这一课";
  let bucket = [];
  const flush = () => {
    if (!bucket.length) return;
    steps.push({ kind: "read", kicker, blocks: bucket });
    bucket = [];
  };
  for (const block of lesson.blocks) {
    if (block.type === "write") {
      flush();
      steps.push({ kind: "write", block });
      continue;
    }
    if (block.type === "h") {
      flush();
      kicker = block.text;
      continue;
    }
    if (block.type === "trace" || block.type === "lab") {
      flush();
      steps.push({
        kind: "read",
        kicker: block.type === "trace" ? block.title : "试一试",
        blocks: [block],
      });
      continue;
    }
    bucket.push(block);
    if (bucket.length >= 3) {
      flush();
      kicker = "接着看";
    }
  }
  flush();
  steps.push({ kind: "remember" });
  lesson.quiz.forEach((quiz, index) => {
    steps.push({ kind: "quiz", quiz, n: index + 1, total: lesson.quiz.length });
  });
  return steps;
}

function stepName(step) {
  if (step.kind === "cover") return "开始";
  if (step.kind === "read") return step.kicker;
  if (step.kind === "write") return "自己写";
  if (step.kind === "remember") return "先记住";
  return `检查 ${step.n}/${step.total}`;
}

function route() {
  const match = (location.hash || "#/").match(/^#\/l\/([^/]+)$/);
  if (match) return { name: "lesson", id: decodeURIComponent(match[1]) };
  return { name: "home" };
}

function go(hash) {
  if (location.hash === hash) render();
  else location.hash = hash;
}

const KW = new Set(
  "int char void return if else for while do switch case default break continue struct sizeof const static unsigned long short float double typedef enum NULL include define FILE size_t".split(
    " ",
  ),
);

function highlight(code) {
  const re =
    /\/\*[\s\S]*?\*\/|\/\/.*|#\s*[A-Za-z_]\w*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b[A-Za-z_]\w*\b|\n|./g;
  return (code.match(re) || [])
    .map((text) => {
      const safe = esc(text);
      if (text.startsWith("//") || text.startsWith("/*")) return `<span class="com">${safe}</span>`;
      if (text.startsWith('"') || text.startsWith("'")) return `<span class="str">${safe}</span>`;
      if (text.startsWith("#") || KW.has(text)) return `<span class="kw">${safe}</span>`;
      return safe;
    })
    .join("");
}

function codeHtml(code, hot) {
  const lines = String(code).replace(/\n$/, "").split("\n");
  return `<div class="code"><button type="button" class="copy">复制</button><pre>${lines
    .map((line, i) => {
      const body = line.length ? highlight(line) : " ";
      const cls = hot === i + 1 ? "hot" : "";
      return `<div class="${cls}">${body}</div>`;
    })
    .join("")}</pre></div>`;
}

function render() {
  const current = route();
  if (current.name === "lesson") renderLesson(current.id);
  else renderHome();
}

function renderHome() {
  const groups = chapters();
  const next = course.find((lesson) => statusOf(lesson) !== "已掌握") || course[0];
  const mastered = course.filter((lesson) => statusOf(lesson) === "已掌握").length;
  const openId = state.openChapter || next.chapter;
  const wrong = course.flatMap((lesson) =>
    lesson.quiz
      .filter((quiz) => state.answers[quiz.id] !== undefined && state.answers[quiz.id] !== quiz.answer)
      .map((quiz) => ({ lesson, quiz })),
  );
  app.innerHTML = `
    <header class="top">
      <div class="top-inner">
        <span class="mark" aria-hidden="true"><i></i><i></i><i></i></span>
        <div style="flex:1">
          <h1>栈课</h1>
          <p class="sub">Windows · C 语言零基础</p>
        </div>
        <p class="nums muted">${mastered}/${course.length}</p>
      </div>
    </header>
    <div class="scroll">
      <div class="pad">
        <section class="begin"><p class="kicker">第一次写代码</p><h2>先让电脑说一句话</h2><p>用记事本写下几行字，交给 Visual Studio 的编译器，亲手做出第一个 .exe 文件。</p><a href="#/l/hello" id="restart">从准备工具开始</a> · <a href="#/l/toolchain">看懂报错</a><details><summary>接下来练什么？</summary><p>学完变量和输出，做<a href="/c-xiezuo/">写作营第 1 关</a>。学完输入、判断和循环，再做第 2 至 5 关。数组和函数学完后，挑战最后三关。</p></details></section>
        ${
          wrong.length
            ? `<p><a class="lesson-link" style="border:1px solid var(--border);background:var(--surface)" href="#/l/${esc(wrong[0].lesson.id)}"><span><span>有 ${wrong.length} 题还没做对</span><small>${esc(wrong[0].quiz.prompt)}</small></span></a></p>`
            : ""
        }
        <ol class="chapters">
          ${groups
            .map((chapter, index) => {
              const open = chapter.id === openId;
              const done = chapter.lessons.filter((lesson) => statusOf(lesson) === "已掌握").length;
              return `<li>
                <button type="button" class="chap" data-chapter="${esc(chapter.id)}" aria-expanded="${open}">
                  <span class="chap-name">${String(index + 1).padStart(2, "0")} ${esc(chapter.title)}</span>
                  <span class="muted nums">${done}/${chapter.lessons.length} <span class="chev${open ? " open" : ""}">›</span></span>
                </button>
                ${
                  open
                    ? `<ul class="lessons">${chapter.lessons
                        .map(
                          (lesson) => `<li><a class="lesson-link" href="#/l/${esc(lesson.id)}">
                            <span><span>${esc(lesson.title)}</span><small>${lesson.minutes} 分钟</small></span>
                            <span class="mins">${esc(statusOf(lesson))}</span>
                          </a></li>`,
                        )
                        .join("")}</ul>`
                    : ""
                }
              </li>`;
            })
            .join("")}
        </ol>
      </div>
    </div>
    <footer class="dock"><div class="dock-inner">
      <a class="primary" style="display:flex;align-items:center;justify-content:center;text-decoration:none" href="#/l/${esc(next.id)}">${
        mastered === 0 ? "从第一课开始" : mastered === course.length ? "再看结业" : `继续 · ${esc(next.title)}`
      }</a>
    </div></footer>`;
  app.querySelector("#restart").onclick = () => { state.step.hello = 0; save(); };
  app.querySelectorAll("[data-chapter]").forEach((button) => {
    button.addEventListener("click", () => {
      const id = button.getAttribute("data-chapter");
      state.openChapter = state.openChapter === id || (!state.openChapter && id === next.chapter) ? "none" : id;
      if (state.openChapter === "none") state.openChapter = "none";
      save();
      render();
    });
  });
}

function renderLesson(id) {
  const lesson = course.find((item) => item.id === id);
  if (!lesson) {
    app.innerHTML = `<div class="pad"><p>没有这一课。</p><p><a class="back" href="#/">回目录</a></p></div>`;
    return;
  }
  const steps = buildSteps(lesson);
  let index = Number(state.step[id] ?? 0);
  if (!Number.isFinite(index)) index = 0;
  index = Math.min(Math.max(index, 0), steps.length - 1);
  const step = steps[index];
  const at = course.findIndex((item) => item.id === id);
  const next = course[at + 1];
  const label =
    index === 0 ? "开始" : index === steps.length - 1 ? (next ? "下一课" : "完成") : "下一步";
  app.innerHTML = `
    <header class="top">
      <div class="top-inner">
        <a class="back" href="#/">‹ 目录</a>
        <p style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(lesson.title)}</p>
        <p class="nums muted">${index + 1}/${steps.length}</p>
      </div>
      <div class="bar" aria-hidden="true"><span style="width:${((index + 1) / steps.length) * 100}%"></span></div>
    </header>
    <div class="scroll" id="scroller">
      <article class="pad stack">
        <p class="kicker">${esc(stepName(step))}</p>
        <div id="body"></div>
        <details class="help"><summary>怎样在 Windows 上运行？</summary><p>第一次先按<a href="/zhanke/#/l/hello">第一课</a>准备 CPractice 文件夹。没有编译器时可看<a href="https://learn.microsoft.com/zh-cn/cpp/build/walkthrough-compile-a-c-program-on-the-command-line?view=msvc-170" target="_blank" rel="noopener">微软安装说明</a>。</p><p>把完整程序用 UTF-8 保存到这个文件夹，文件名为 main.c。下载的文件也要移到这里，遇到重名先备份。打开「开发人员命令提示符」，逐行执行。第一课把 main 换成 hello。</p><pre>cd /d "%USERPROFILE%\\CPractice"\nchcp 65001\ncl /nologo /W4 /utf-8 /std:c11 /D_CRT_SECURE_NO_WARNINGS main.c &amp;&amp; main.exe</pre><p>如果光标停着，按题目输入数字并回车。按 Ctrl + C 可停止。C1083 核对文件名，C2143 检查上一行分号，LNK1168 先关掉上次运行的程序。</p></details>
      </article>
    </div>
    <footer class="dock"><div class="dock-inner">
      ${index > 0 ? `<button type="button" class="ghost" id="prev">上一步</button>` : ""}
      <button type="button" class="primary" id="next">${esc(label)}</button>
    </div></footer>`;
  document.querySelector("#body").append(stepBody(lesson, step));
  const prev = document.querySelector("#prev");
  if (prev) {
    prev.addEventListener("click", () => {
      state.step[id] = index - 1;
      save();
      render();
    });
  }
  document.querySelector("#next").addEventListener("click", () => {
    if (index < steps.length - 1) {
      state.step[id] = index + 1;
      save();
      render();
      return;
    }
    if (next) go(`#/l/${next.id}`);
    else go("#/");
  });
}

function stepBody(lesson, step) {
  const box = document.createElement("div");
  box.className = "stack";
  if (step.kind === "cover") {
    box.innerHTML = `<h2 style="font-size:1.5rem">${esc(lesson.title)}</h2>
      <p class="goal">${esc(lesson.goal)}</p>
      <p class="note">${esc(lesson.chapterTitle)} · ${lesson.minutes} 分钟。先看例子，再自己改一个地方，观察结果。</p>`;
    return box;
  }
  if (step.kind === "read") {
    box.append(blocksNode(step.blocks));
    if (lesson.id === "hello" && step.kicker.startsWith("第 4 步")) {
      const demo = document.createElement("section");
      demo.className = "begin stack";
      demo.innerHTML = `<label for="greeting">试着改一下名字（模拟输出）</label>
        <input id="greeting" maxlength="24" value="Ming" autocomplete="off">
        <code></code><div>屏幕上会显示</div><output aria-live="polite"></output>`;
      const input = demo.querySelector("input");
      const update = () => {
        const safe = input.value.replace(/[%"\\]/g, c => c === "%" ? "%%" : "\\" + c);
        demo.querySelector("code").textContent = `printf("${safe}\\n");`;
        demo.querySelector("output").textContent = input.value || "（空行）";
      };
      input.addEventListener("input", update);
      update();
      box.append(demo);
    }
    return box;
  }
  if (step.kind === "write") {
    box.append(writeNode(step.block));
    return box;
  }
  if (step.kind === "remember") {
    const ul = document.createElement("ul");
    for (const item of lesson.remember) {
      const li = document.createElement("li");
      li.textContent = item;
      ul.append(li);
    }
    box.append(ul);
    return box;
  }
  box.append(quizNode(step.quiz));
  return box;
}

function blocksNode(blocks) {
  const box = document.createElement("div");
  box.className = "stack";
  for (const block of blocks) {
    if (block.type === "p" || block.type === "h") {
      const el = document.createElement(block.type === "h" ? "h2" : "p");
      el.textContent = block.text;
      box.append(el);
    } else if (block.type === "note") {
      const aside = document.createElement("aside");
      aside.className = "callout";
      const title = document.createElement("strong");
      title.textContent = block.title;
      const p = document.createElement("p");
      p.className = "note";
      p.textContent = block.text;
      aside.append(title, p);
      box.append(aside);
    } else if (block.type === "code") {
      if (block.caption) {
        const cap = document.createElement("p");
        cap.className = "note";
        cap.textContent = block.caption;
        box.append(cap);
      }
      const holder = document.createElement("div");
      holder.innerHTML = codeHtml(block.code);
      box.append(holder.firstChild);
    } else if (block.type === "trace") {
      box.append(traceNode(block));
    } else if (block.type === "lab") {
      box.append(labNode());
    }
  }
  return box;
}

function traceNode(block) {
  const wrap = document.createElement("div");
  wrap.className = "stack";
  let i = 0;
  const draw = () => {
    const frame = block.frames[i];
    wrap.innerHTML = `${codeHtml(block.code, frame.line)}
      <div class="rowbtns">
        <button type="button" class="textbtn" id="tprev" ${i === 0 ? "disabled" : ""}>上一步</button>
        <button type="button" class="textbtn" id="tnext" ${i === block.frames.length - 1 ? "disabled" : ""}>下一步</button>
        <span class="nums muted">${i + 1}/${block.frames.length}</span>
      </div>
      <p class="trace-note"></p>
      <pre class="out"></pre>`;
    wrap.querySelector(".trace-note").textContent = frame.note;
    const vars = frame.vars.map((item) => `${item.name}  ${item.value}`).join("\n");
    const output = frame.output || "（还没有输出）";
    wrap.querySelector(".out").textContent = vars ? `${vars}\n${output}` : output;
    wrap.querySelector("#tprev").addEventListener("click", () => {
      i -= 1;
      draw();
    });
    wrap.querySelector("#tnext").addEventListener("click", () => {
      i += 1;
      draw();
    });
  };
  draw();
  return wrap;
}

function labNode() {
  const wrap = document.createElement("div");
  wrap.className = "callout stack";
  let n = 42;
  let fmt = "%d";
  const formats = ["%d", "%5d", "%-5d", "%c", "%x", "%.2f"];
  const draw = () => {
    let shown = String(n);
    if (fmt === "%5d") shown = String(n).padStart(5, " ");
    else if (fmt === "%-5d") shown = String(n).padEnd(5, " ");
    else if (fmt === "%c") shown = String.fromCharCode(n & 255);
    else if (fmt === "%x") shown = (n >>> 0).toString(16);
    else if (fmt === "%.2f") shown = n.toFixed(2);
    wrap.innerHTML = `<p>改数字和占位符，看 printf 会打出什么。竖线用来露出空格。</p>
      <label class="field">值<input class="num" id="labn" inputmode="numeric" value="${n}"></label>
      <div class="rowbtns" id="fmts"></div>
      <pre class="out">|${esc(shown)}|</pre>`;
    wrap.querySelector("#labn").addEventListener("input", (event) => {
      n = Number.parseInt(event.target.value, 10) || 0;
      draw();
    });
    const row = wrap.querySelector("#fmts");
    for (const item of formats) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "textbtn" + (item === fmt ? " on" : "");
      button.textContent = item;
      button.addEventListener("click", () => {
        fmt = item;
        draw();
      });
      row.append(button);
    }
  };
  draw();
  return wrap;
}

function writeNode(block) {
  const wrap = document.createElement("section");
  wrap.className = "write stack";
  const title = document.createElement("h3");
  title.textContent = block.title;
  const task = document.createElement("p");
  task.textContent = block.task;
  const list = document.createElement("ul");
  for (const item of block.checks) {
    const li = document.createElement("li");
    li.textContent = item;
    list.append(li);
  }
  const buttons = document.createElement("div");
  buttons.className = "rowbtns";
  const hint = document.createElement("button");
  hint.type = "button";
  hint.className = "textbtn";
  hint.textContent = "提示";
  const answer = document.createElement("button");
  answer.type = "button";
  answer.className = "textbtn";
  answer.textContent = "对一下参考写法";
  const done = document.createElement("button");
  done.type = "button";
  done.className = "textbtn" + (state.writes[block.id] ? " on" : "");
  done.textContent = state.writes[block.id] ? "已在自己的编辑器里写过" : "我已经自己写过";
  const extra = document.createElement("div");
  extra.className = "stack";
  hint.addEventListener("click", () => {
    extra.replaceChildren();
    const p = document.createElement("p");
    p.className = "note";
    p.textContent = block.hint;
    extra.append(p);
  });
  let open = false;
  answer.addEventListener("click", () => {
    open = !open;
    answer.textContent = open ? "收起参考写法" : "对一下参考写法";
    extra.replaceChildren();
    if (!open) return;
    const holder = document.createElement("div");
    holder.innerHTML = codeHtml(block.solution);
    extra.append(holder.firstChild);
  });
  done.addEventListener("click", () => {
    state.writes[block.id] = !state.writes[block.id];
    save();
    done.className = "textbtn" + (state.writes[block.id] ? " on" : "");
    done.textContent = state.writes[block.id] ? "已在自己的编辑器里写过" : "我已经自己写过";
  });
  buttons.append(hint, answer, done);
  wrap.append(title, task, list, buttons, extra);
  return wrap;
}

function quizNode(quiz) {
  const box = document.createElement("fieldset");
  box.className = "stack";
  box.style.border = "1px solid var(--border)";
  box.style.background = "var(--surface)";
  box.style.padding = "0.75rem";
  const legend = document.createElement("legend");
  legend.textContent = quiz.prompt;
  box.append(legend);
  if (quiz.code) {
    const holder = document.createElement("div");
    holder.innerHTML = codeHtml(quiz.code);
    box.append(holder.firstChild);
  }
  const picked = state.answers[quiz.id];
  quiz.choices.forEach((choice, index) => {
    const button = document.createElement("button");
    button.type = "button";
    const selected = picked === index;
    button.className = "choice" + (selected && index === quiz.answer ? " on" : selected ? " bad" : "");
    button.textContent = choice;
    button.addEventListener("click", () => {
      state.answers[quiz.id] = index;
      save();
      render();
    });
    box.append(button);
  });
  if (picked !== undefined) {
    const why = document.createElement("p");
    why.className = "note";
    why.textContent = (picked === quiz.answer ? "对。" : "还不是。") + quiz.why;
    box.append(why);
  }
  return box;
}

app.addEventListener("click", async event => {
  const btn = event.target.closest(".copy");
  if (!btn) return;
  const lines = Array.from(btn.nextElementSibling.children, el => el.textContent);
  try {
    await navigator.clipboard.writeText(lines.join("\n"));
    btn.textContent = "已复制";
  } catch { btn.textContent = "请手动复制"; }
  setTimeout(() => { btn.textContent = "复制"; }, 1800);
});

fetch("./course.json?v=win1")
  .then((response) => {
    if (!response.ok) throw new Error("course");
    return response.json();
  })
  .then((data) => {
    course = data.lessons;
    render();
    window.addEventListener("hashchange", render);
  })
  .catch(() => {
    app.textContent = "课程没打开。请刷新再试。";
  });
