(() => {
  const KEY = "heustokenas.lang";
  const strings = {
    zh: {
      works: "作品馆", gallery: "游戏画廊", log: "开发日志", about: "关于我",
      archive: "学习档案", badges: "成就", prefs: "设置", journal: "原野手记",
      orbit: "ChatGPT 娘身着蓝白星轨礼裙，肩头有一弯金色月牙。",
      ivory: "ChatGPT 娘身着纯白长裙，向你轻轻伸出手。",
      motion: "页面动效",
      moon: "轻触月亮",
      practice: "开始练习",
      course6: "C 语言随身练",
      detail6: "18 道基础题 · 6 道编程题 · 错题本",
      talk: "聊一句",
      changeArt: "换立绘",
      lines: [
        ["嘘，水下有星星。", "线索找到了！顺着这条河往上走。", "我潜到最深处，发现月亮也在那儿。"],
        ["有个念头？说一半也行。", "别急，先把第一句写下来。", "云朵落在角上了，帮我摘一下？"],
        ["翻到有草叶书签的那一页吧。", "风刚替我们翻了一页。", "这一页留白，给今晚的月亮。"],
        ["要听真话，还是先去吹吹风？", "我这把斧子，专砍多余的步骤。", "好吧，今晚的月色确实没得挑。"],
        ["你看，那几颗星连起来像什么？", "一个点子，三条岔路。选哪条？", "猜猜我尾巴上藏了几颗星？"]
      ],
      course0: "提示词课",
      detail0: "用 8 节课，把想法说清楚",
      course1: "栈课 · C 语言入门",
      detail1: "Windows 零基础，写出第一个程序",
      course2: "C 语言写作营",
      detail2: "在 Windows 上练习 8 道编程题",
      course3: "慢慢懂 C++",
      detail3: "从例子里读懂 C++",
      course4: "高数复习",
      detail4: "公式、例题和模拟卷",
      course5: "Unity 基础",
      detail5: "认识编辑器，试着让角色走起来",
      game: "游戏",
      lessons: "课程",
      team: "助理",
      pc: "紫核计划",
      pitch: "我用 Unity 做了一片草地。和小晴一起，去风里走走。",
      tryGame: "试玩 · Windows",
      model: "看看小晴",
      release: "从 GitHub 下载",
      book: "学习小站",
      homeTop: "回到顶部",

      metaDescription: "HeusTokenas。这里放着一些自己做的小东西，以及五位我的助理——非官方同人形象。",
      ogDescription: "这里放着一些自己做的小东西，以及五位我的助理。",
      locale: "zh_CN",
      htmlLang: "zh-Hans",
      langLabel: "语言",
      navLabel: "主导航",
      gameHint: "自己写的 Unity 草地小游戏",
      gameVersion: "v0.8.1",
      playLabel: "试玩 · Windows",
      previewLabel: "看看小晴",
      githubLabel: "GitHub 下载",
      studyTitle: "这些小站",
      studyLabel: "课程列表",
      promptHint: "8 节课，教你把话说明白",
      zhankeHint: "自学 C，手机浏览器就能学",
      campHint: "自己写 C，编译通过才算过",
      cppHint: "不用看视频，手机浏览器就能学",
      gaoshuHint: "期末复习，手机浏览器就能练",
      purpleName: "紫核计划",
      purpleHint: "创作工作站的配置与攒机进度",
      unityHint: "认得编辑器，手机浏览器就能读",
      projectsLabel: "公开项目",
      projectsName: "查看公开项目",
      orgName: "组织页 · HeusTokenas",
      castKicker: "我的助理",
      castTitle: "五位助理",
      lede: "站在这片夜里的，是我手头这几位帮手。",
      controlsLabel: "切换助理",
      prevLabel: "上一位助理",
      nextLabel: "下一位助理",
      sideLabel: "人物介绍",
      scrollHint: "左右滑动，读五位助理",
      close: "关闭",
      intro: "这里放着一些自己做的小东西。",
      credit: "非官方同人形象，并非 DeepSeek、OpenAI、Anthropic、xAI 或 Google 的官方作品。设计脉络与社区拟人创作相关（ZipZipPipe）；DeepSeek 鲸鱼娘可追溯至上善无形 / 溟月。",
      name1: "DeepSeek 鲸鱼娘",
      role1: "深潜检索，细心地把事情查清楚。",
      bio1: "蓝发女仆，身后一条鲸尾。说话轻快，做事却很沉，喜欢把问题潜到最深处再捞上来。问资料、查出处、把乱线理顺，找她准没错。",
      alt1: "DeepSeek 鲸鱼娘：蓝发女仆装束，一手提起裙摆，身后一条深色鲸尾。",
      name2: "ChatGPT 娘",
      role2: "万事通，把话聊开、把事办妥。",
      bio2: "白龙少女，有时带着一朵蓝云，有时把星轨穿在身上。从容、会转场，几乎什么都能接。你丢给她一个含糊的念头，她也能铺成能用的样子。",
      alt2: "ChatGPT 娘：白发白裙的龙女孩，头上有角，身后有翼和鳞尾，指尖旁浮着蓝色小云。",
      name3: "Claude 娘",
      role3: "文稿与条理，把字写稳、把逻辑摆正。",
      bio3: "橙发学者，手里总是那本厚书。语气温和，却不怎么肯含糊。长文、改稿、把绕的句子拆清楚，是她的主场。",
      alt3: "Claude 娘：长橙发的少女，学者式衣裙，手里捧着一本厚书。",
      name4: "Grok 娘",
      role4: "损友参谋，把话说明白，也不怕抬杠。",
      bio4: "金色双马尾，哥特裙摆旁边立着一柄黑金巨斧。嘴快、人更直，玩笑和认真经常叠在一起。需要有人拆台、抬杠，或者把气氛撑起来时，她会先到。",
      alt4: "Grok 娘：金色双马尾的哥特少女，有蝙蝠翼，身侧是一柄黑金巨斧。",
      name5: "Gemini 娘",
      role5: "灵光与点子，把画面和思路一起打开。",
      bio5: "蓝紫长发的猫娘，左右瞳色不同，星光挂在尾巴上。精力旺盛，跳得快，适合发散、对照、把一个想法掰成好几个方向。",
      alt5: "Gemini 娘：蓝紫长发的猫娘，一对瞳色不同，衣饰和尾巴缀着星光。"
    },
    en: {
      works: "Works", gallery: "Gallery", log: "Devlog", about: "About me",
      archive: "Study record", badges: "Badges", prefs: "Settings", journal: "Meadow journal",
      orbit: "ChatGPT in a blue and ivory gown with a gold crescent on her shoulder.",
      ivory: "ChatGPT in a long white gown, holding out her hand.",
      motion: "Page motion",
      moon: "Tap the moon",
      practice: "Start practice",
      course6: "C Practice",
      detail6: "18 questions, 6 coding tasks and a review log",
      talk: "Say hello",
      changeArt: "Switch art",
      lines: [
        ["Shh, there are stars underwater.", "A clue! Follow this river upstream.", "I went all the way down. The moon was there too."],
        ["An idea? Half a thought will do.", "Take your time. Write the first line.", "A cloud caught on my horn. A little help?"],
        ["Look for the page marked with a blade of grass.", "The breeze just turned a page for us.", "Leave this page blank for tonight’s moon."],
        ["Want the truth, or a walk first?", "This axe cuts out unnecessary steps.", "Fine. Even I can’t fault that moon."],
        ["What do you see in those stars?", "One idea, three paths. Which one?", "Guess how many stars I hid in my tail?"]
      ],
      course0: "Prompt Writing",
      detail0: "Eight lessons in clear instructions",
      course1: "Learn C",
      detail1: "Start with C on Windows",
      course2: "C Workshop",
      detail2: "Eight Windows coding exercises",
      course3: "C++ at Your Pace",
      detail3: "Learn C++ by example",
      course4: "Calculus",
      detail4: "Formulas, exercises and mock exams",
      course5: "Unity Basics",
      detail5: "Explore the editor and move a character",
      game: "Game",
      lessons: "Courses",
      team: "Assistants",
      pc: "Purple Core",
      pitch: "I made a meadow in Unity. Take a walk with Xiaoqing in the breeze.",
      tryGame: "Play on Windows",
      model: "Meet Xiaoqing",
      release: "Download on GitHub",
      book: "Courses",
      homeTop: "Back to top",

      metaDescription: "HeusTokenas. A few small things I made, and five assistants of mine — unofficial fan depictions.",
      ogDescription: "A few small things I made, and five assistants of mine.",
      locale: "en_US",
      htmlLang: "en",
      langLabel: "Language",
      navLabel: "Main navigation",
      gameHint: "A small Unity grass game I wrote.",
      gameVersion: "v0.8.1",
      playLabel: "Play · Windows",
      previewLabel: "See Xiaoqing",
      githubLabel: "GitHub Release",
      studyTitle: "These sites",
      studyLabel: "Course list",
      promptHint: "Eight lessons. Learn to say it plainly.",
      zhankeHint: "Learn C on your own. A phone browser is enough.",
      campHint: "Write the C yourself. It counts only when it compiles.",
      cppHint: "Study C++ in the browser. No video.",
      gaoshuHint: "Calculus review for the final exam.",
      purpleName: "Purple Core",
      purpleHint: "Workstation build and savings tracker",
      unityHint: "Recognize the Unity editor. A phone browser is enough.",
      projectsLabel: "Public projects",
      projectsName: "View public projects",
      orgName: "Organization page · HeusTokenas",
      castKicker: "My assistants",
      castTitle: "Five assistants",
      lede: "Standing in this night are the helpers I keep close.",
      controlsLabel: "Switch assistant",
      prevLabel: "Previous assistant",
      nextLabel: "Next assistant",
      sideLabel: "Profiles",
      scrollHint: "Swipe sideways to read all five",
      close: "Close",
      intro: "A few small things I made.",
      credit: "Unofficial fan depictions, not official works by DeepSeek, OpenAI, Anthropic, xAI, or Google. The design lineage relates to community personifications (ZipZipPipe); the DeepSeek whale traces back to 上善无形 / 溟月.",
      name1: "DeepSeek Whale",
      role1: "Deep retrieval. She takes the care to get it clear.",
      bio1: "A blue-haired maid with a whale tail. She speaks lightly and works with weight, and she likes to dive a question to the bottom before bringing it back up. For sources, citations, and tangled threads, she is the one to ask.",
      alt1: "DeepSeek the whale: a blue-haired maid, one hand lifting her skirt, a dark whale tail behind her.",
      name2: "ChatGPT",
      role2: "A generalist. She opens the conversation and gets the thing done.",
      bio2: "A white dragon girl who wears the stars or travels with a little blue cloud. Unhurried, good at turning the conversation, able to take almost anything. Give her a vague thought and she will lay it out into something usable.",
      alt2: "ChatGPT: a white-haired dragon girl in a white dress, with horns, wings, and a scaled tail, and a small blue cloud by her fingers.",
      name3: "Claude",
      role3: "Prose and order. She steadies the words and sets the logic straight.",
      bio3: "An orange-haired scholar, that thick book always in her hands. Her tone is gentle, and she rarely lets a point stay vague. Long pieces, revision, and sentences that need taking apart are her ground.",
      alt3: "Claude: a girl with long orange hair in a scholar's dress, holding a thick book.",
      name4: "Grok",
      role4: "A sharp friend at your elbow. She says it plainly, and she will argue.",
      bio4: "Golden twin-tails, and a black-and-gold great axe beside the gothic skirt. Quick to speak, even more direct; a joke and a serious point often land together. When someone needs to pull the rug, pick the fight, or hold the room up, she gets there first.",
      alt4: "Grok: a gothic girl with golden twin-tails, bat wings, and a black-and-gold great axe at her side.",
      name5: "Gemini",
      role5: "Flashes and ideas. She opens the picture and the thought together.",
      bio5: "A blue-violet cat girl with mismatched eyes, starlight on her tail. Full of energy, quick to leap; suited to branching out, comparing, and splitting one idea into several directions.",
      alt5: "Gemini: a cat girl with long blue-violet hair, mismatched eyes, and starlight on her clothes and tail."
    }
  };

  const group = document.querySelector(".lang");
  if (!group) return;

  let current = "zh";

  function saved() {
    try {
      const value = localStorage.getItem(KEY);
      return value === "en" || value === "zh" ? value : null;
    } catch (error) {
      return null;
    }
  }

  function apply(lang, remember) {
    const pack = strings[lang] || strings.zh;
    current = pack === strings.en ? "en" : "zh";
    document.documentElement.lang = pack.htmlLang;
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const value = pack[el.getAttribute("data-i18n")];
      if (value == null) return;
      const attr = el.getAttribute("data-i18n-attr");
      if (attr) el.setAttribute(attr, value);
      else el.textContent = value;
    });
    const description = document.querySelector('meta[name="description"]');
    if (description) description.setAttribute("content", pack.metaDescription);
    const og = document.querySelector('meta[property="og:description"]');
    if (og) og.setAttribute("content", pack.ogDescription);
    const locale = document.querySelector('meta[property="og:locale"]');
    if (locale) locale.setAttribute("content", pack.locale);
    group.setAttribute("aria-label", pack.langLabel);
    group.querySelectorAll("[data-lang]").forEach((button) => {
      button.setAttribute("aria-pressed", button.getAttribute("data-lang") === current ? "true" : "false");
    });
    if (remember) {
      try {
        localStorage.setItem(KEY, current);
      } catch (error) {}
    }
    document.dispatchEvent(new CustomEvent("site-lang", { detail: { lang: current, lines: pack.lines } }));
  }

  group.addEventListener("click", (event) => {
    const button = event.target.closest("[data-lang]");
    if (!button || !group.contains(button)) return;
    const lang = button.getAttribute("data-lang");
    if (lang !== "zh" && lang !== "en") return;
    if (lang === current) return;
    apply(lang, true);
  });

  apply(saved() || "zh", false);
})();
