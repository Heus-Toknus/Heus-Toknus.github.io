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
      revision: data.revision,
      recent: data.recent,
      openChapter: typeof data.openChapter === "string" ? data.openChapter : "",
    };
  } catch {
    return { answers: {}, writes: {}, step: {}, openChapter: "" };
  }
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // The lesson still works in memory when browser storage is disabled.
  }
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
  const recent = course.find((lesson) => lesson.id === state.recent);
  const unfinished = lesson => statusOf(lesson) !== "已掌握";
  const next = course.slice(recent ? course.indexOf(recent) : 0).find(unfinished)
    || course.find(unfinished) || course.at(-1);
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
        <a class="function-link" href="#/l/functions">
          <strong>已经会写 if 和 for？从函数开始</strong>
          <span>用两次捡金币，看懂参数和 return</span>
        </a>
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
        mastered === course.length ? "再看结业" : !recent && mastered === 0 ? "从第一课开始" : `继续 · ${esc(next.title)}`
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
  Meadow.visit(id);
  const steps = buildSteps(lesson);
  let index = Number(state.step[id] ?? 0);
  if (!Number.isFinite(index)) index = 0;
  index = Math.min(Math.max(index, 0), steps.length - 1);
  const step = steps[index];
  const at = course.findIndex((item) => item.id === id);
  const next = course[at + 1];
  if (state.recent !== id) {
    state.recent = id;
    state.openChapter = lesson.chapter;
    save();
  }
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
        <select id="steps" aria-label="跳到本课的其他步骤">
          ${steps.map((item, i) => {
            const label = item.kind === "write" ? item.block.title : stepName(item);
            return `<option value="${i}" ${i === index ? "selected" : ""}>${i + 1} · ${esc(label)}</option>`;
          }).join("")}
        </select>
        <div id="body"></div>
        <details class="help"><summary>怎样在 Windows 上运行？</summary><p>第一次先按<a href="/zhanke/#/l/hello">第一课</a>准备 CPractice 文件夹。没有编译器时可看<a href="https://learn.microsoft.com/zh-cn/cpp/build/walkthrough-compile-a-c-program-on-the-command-line?view=msvc-170" target="_blank" rel="noopener">微软安装说明</a>。</p><p>把完整程序用 UTF-8 保存到这个文件夹，文件名为 main.c。下载的文件也要移到这里，遇到重名先备份。打开「开发人员命令提示符」，逐行执行。第一课把 main 换成 hello。</p><pre>cd /d "%USERPROFILE%\\CPractice"\nchcp 65001\ncl /nologo /W4 /utf-8 /std:c11 /D_CRT_SECURE_NO_WARNINGS main.c &amp;&amp; main.exe</pre><p>如果光标停着，按题目输入数字并回车。按 Ctrl + C 可停止。C1083 核对文件名，C2143 检查上一行分号，LNK1168 先关掉上次运行的程序。</p></details>
      </article>
    </div>
    <footer class="dock"><div class="dock-inner">
      ${index > 0 ? `<button type="button" class="ghost" id="prev">上一步</button>` : ""}
      <button type="button" class="primary" id="next">${esc(label)}</button>
    </div></footer>`;
  document.querySelector("#body").append(stepBody(lesson, step));
  document.querySelector("#steps").addEventListener("change", event => {
    state.step[id] = Number(event.target.value);
    save();
    render();
    document.querySelector("#steps").focus();
  });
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
      box.append(sourceNode(block.code, block.filename));
      if (block.output !== undefined) box.append(resultNode(block));
    } else if (block.type === "predict") {
      const reveal = document.createElement("details");
      reveal.className = "predict";
      reveal.innerHTML = `<summary>${esc(block.question)}</summary><p>${esc(block.answer)}</p>`;
      box.append(reveal);
    } else if (block.type === "addLab") {
      box.append(addLab());
    } else if (block.type === "trace") {
      box.append(traceNode(block));
    } else if (block.type === "lab") {
      box.append(labNode());
    }
  }
  return box;
}

function sourceNode(code, filename) {
  const container = document.createElement("div");
  container.innerHTML = codeHtml(code);
  const panel = container.firstChild;
  if (filename) {
    const download = document.createElement("button");
    download.className = "copy";
    download.textContent = "下载 " + filename;
    download.onclick = () => {
      const link = document.createElement("a");
      link.href = URL.createObjectURL(new Blob([code + "\n"], {type:"text/plain;charset=utf-8"}));
      link.download = filename;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    };
    const actions = document.createElement("div");
    actions.className = "file-actions";
    actions.append(download, panel.querySelector(".copy"));
    panel.prepend(actions);
  }
  return panel;
}

function resultNode(block) {
  const result = document.createElement("div");
  result.className = "results";
  if (block.command) {
    result.append("本题在开发人员命令提示符里运行以下命令", sourceNode(block.command));
  }
  if (block.input) {
    const input = document.createElement("pre");
    input.textContent = block.input;
    result.append("运行后输入，每行按一次回车", input);
  }
  const details = document.createElement("details");
  details.className = "predict";
  details.innerHTML = "<summary>对照运行结果</summary><pre></pre>";
  details.querySelector("pre").textContent = block.output;
  result.append(details);
  return result;
}

function addLab() {
  const panel = document.createElement("section");
  panel.className = "add-lab";
  panel.innerHTML =
    '<div class="sliders">' +
      '<label>原有金币<input type="range" min="0" max="20" value="2"></label>' +
      '<label>捡到金币<input type="range" min="0" max="20" value="5"></label>' +
    '</div>' +
    '<ol><li>main 发起调用<code></code></li>' +
    '<li>add 收到两个数<code></code></li>' +
    '<li>return 交回结果<code></code></li>' +
    '<li>回到 main<code></code></li></ol>' +
    '<output aria-live="polite"></output>';
  const [a, b] = panel.querySelectorAll("input");
  const steps = panel.querySelectorAll("code");
  function update() {
    const x = a.valueAsNumber;
    const y = b.valueAsNumber;
    steps[0].textContent = "int n = add(" + x + ", " + y + ");";
    steps[1].textContent = "x = " + x + "，y = " + y;
    steps[2].textContent = "return " + x + " + " + y + ";";
    steps[3].textContent = "int n = " + (x + y) + ";";
    panel.querySelector("output").textContent = "printf 模拟输出  " + (x + y);
  }
  panel.addEventListener("input", update);
  update();
  return panel;
}

function traceNode(block) {
  const wrap = document.createElement("div");
  wrap.className = "stack";
  let i = 0;
  const draw = () => {
    const frame = block.frames[i];
    wrap.innerHTML = `${codeHtml(block.code, frame.line)}
      <div class="rowbtns">
        <button type="button" class="textbtn" id="tprev" ${i === 0 ? "disabled" : ""}>上一行</button>
        <button type="button" class="textbtn" id="tnext" ${i === block.frames.length - 1 ? "disabled" : ""}>跟着执行</button>
        <span class="nums muted">${i + 1}/${block.frames.length}</span>
      </div>
      <p class="trace-note" aria-live="polite"></p>
      <pre class="out"></pre>`;
    wrap.querySelector(".trace-note").textContent = frame.note;
    const vars = frame.vars.map((item) => `${item.name}  ${item.value}`).join("\n");
    const output = frame.output || "（还没有输出）";
    wrap.querySelector(".out").textContent = (vars ? vars + "\n" : "") + "屏幕输出\n" + output;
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
    open = false;
    answer.textContent = "对一下参考写法";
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
    for (const [file, contents] of Object.entries(block.files || {})) {
      extra.append(sourceNode(contents, file));
    }
    extra.append(sourceNode(block.solution, block.output !== undefined ? "main.c" : null));
  });
  done.addEventListener("click", () => {
    state.writes[block.id] = !state.writes[block.id];
    if (state.writes[block.id]) Meadow.award("code");
    save();
    done.className = "textbtn" + (state.writes[block.id] ? " on" : "");
    done.textContent = state.writes[block.id] ? "已在自己的编辑器里写过" : "我已经自己写过";
  });
  buttons.append(hint, answer, done);
  wrap.append(title, task);
  if (block.start) {
    const starter = document.createElement("details");
    starter.className = "predict";
    starter.innerHTML = "<summary>不知道怎么开头？从这份代码改起</summary>";
    starter.append(sourceNode(block.start, "main.c"));
    wrap.append(starter);
  }
  wrap.append(list);
  if (block.output !== undefined) wrap.append(resultNode(block));
  wrap.append(buttons, extra);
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
  // Keep the original choice index in saved progress, even when the display order changes.
  const order = quiz.order || quiz.choices.map((_, i) => i);
  order.forEach(index => {
    const choice = quiz.choices[index];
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

// Old lessons used numeric page positions. Anchor saved exercises to the
// same task or quiz after the new explanations are inserted.
function migrateSteps() {
  if (state.revision === 2) return;
  const oldFirstExercise = {
    functions: 4, scope: 4, arrays: 4, strings: 4, pointers: 4,
    "ptr-array": 4, "ptr-func": 4, "ptr-pit": 5, structs: 4, memory: 4,
    files: 3, chars: 6, plan: 6, "struct-arr": 5, search: 4, sort: 5,
    validate: 3, split: 4, errors: 5, argv: 3, blueprint: 3,
    project: 2, ledger: 3, exam: 2,
  };
  for (const lesson of course) {
    const id = lesson.id;
    const offset = state.step[id] - oldFirstExercise[id];
    if (!(offset >= 0)) continue;
    const steps = buildSteps(lesson);
    const tasks = steps.flatMap((s, i) => s.kind === "write" ? [i] : []);
    // The old gradebook also had a short reading between exercises and recap.
    const recap = steps.findIndex(s => s.kind === "remember");
    const after = offset - tasks.length - (id === "project" ? 1 : 0);
    state.step[id] = tasks[offset] ?? recap + Math.max(0, after);
  }
  state.revision = 2;
  save();
}

fetch("./course.json?v=win2")
  .then((response) => {
    if (!response.ok) throw new Error("course");
    return response.json();
  })
  .then((data) => {
    course = data.lessons;
    migrateSteps();
    render();
    window.addEventListener("hashchange", render);
  })
  .catch(() => {
    app.textContent = "课程没打开。请刷新再试。";
  });
