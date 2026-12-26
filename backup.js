// Export only this site's learning data, appearance settings and assistant history.
// The other projects on this domain (including Purple Core) are deliberately excluded.
(() => {
  const { key, courses, badges } = Meadow;
  const isMap = x => x && typeof x === "object" && !Array.isArray(x);
  const inRange = (x, from, to) => Number.isInteger(x) && x >= from && x <= to;
  const list = (x, valid) => Array.isArray(x) && x.every(valid) && new Set(x).size === x.length;
  const dict = (x, valid) => isMap(x) && Object.entries(x).every(([k,v]) =>
    /^[a-z0-9-]{1,80}$/i.test(k) && !Object.hasOwn(Object.prototype,k) && valid(v,k));
  const date = d => typeof d === "string" && /^\d{4}-\d\d-\d\d$/.test(d) && Number.isFinite(Date.parse(d));
  const number = n => inRange(n,0,9999);
  const slug = s => typeof s === "string" && /^[a-z0-9-]{0,80}$/i.test(s);
  const assistant = n => inRange(n,0,4);
  function trail(x) {
    return isMap(x) && Object.keys(x).length === Object.keys(Meadow.state).length
      && list(x.days,date) && list(x.seen,c => courses.includes(c)) && list(x.spoken,assistant)
      && dict(x.badges,(d,id) => date(d) && badges.some(b => b[0] === id))
      && (x.last === "" || courses.includes(x.last))
      && dict(x.pages,(page,c) => courses.includes(c) && slug(page))
      && list(x.unity,id => typeof id === "string" && /^(0[1-9]|1[0-7])$/.test(id))
      && inRange(x.pinned,-1,4) && assistant(x.selected) && inRange(x.outfit,0,2)
      && ["gentle","normal"].includes(x.intensity) && typeof x.power === "boolean";
  }
  const validators = {
    [key]: trail,
    "zhanke.pages.v1": x => isMap(x) && dict(x.answers,number)
      && dict(x.writes,v => typeof v === "boolean") && dict(x.step,number)
      && (x.revision == null || number(x.revision)) && slug(x.recent ?? "") && slug(x.openChapter ?? ""),
    "mandong-cpp-pages-v1": x => isMap(x) && list(x.done,slug) && dict(x.chapterSection,number)
      && number(x.streak) && (x.lastStudyDate === null || date(x.lastStudyDate)),
    "c-xiezuo-done": x => list(x,i => inRange(i,1,8)),
    "heus-c-practice1": x => dict(x,(v,k) => inRange(v,-1,1) && /^([0-9]|1[0-9]|2[0-3])$/.test(k)),
    "heustokenas.lang": x => ["zh","en"].includes(x),
    "heustokenas.motion": x => ["on","off"].includes(x)
  };
  for (let i = 1; i <= 8; i++) validators["c-xiezuo-draft-" + i] = x => typeof x === "string";
  const keys = Object.keys(validators);
  const snapshot = () => Object.fromEntries(keys.map(name => [name,localStorage.getItem(name)]));
  const raw = name => name.startsWith("c-xiezuo-draft-") || name === "heustokenas.lang" || name === "heustokenas.motion";
  function decode(text) {
    const { format, data } = JSON.parse(text);
    if (format !== "heustokenas-study/1" || !isMap(data) || !data[key] ||
        Object.keys(data).length !== keys.length) throw Error("Invalid file");
    for (const name of keys) {
      const value = data[name];
      if (value === null) continue;
      if (typeof value !== "string" || !validators[name](raw(name) ? value : JSON.parse(value))) {
        throw Error("Invalid record");
      }
    }
    return data;
  }
  function download() {
    const text = JSON.stringify({ format: "heustokenas-study/1", data: snapshot() }, null, 2);
    decode(text);
    const link = document.createElement("a");
    link.download = "HeusTokenas-" + new Date().toISOString().slice(0,10) + ".json";
    link.href = URL.createObjectURL(new Blob([text], {type:"application/json"}));
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10000);
  }
  function write(data) {
    for (const k of keys) localStorage.removeItem(k);
    for (const k of keys) if (data[k] !== null) localStorage.setItem(k,data[k]);
  }
  async function restore(file, prompt) {
    if (file.size > 12 * 1024 * 1024) throw Error("File too large");
    const data = decode(await file.text());
    if (!confirm(prompt)) return;
    const before = snapshot();
    try { write(data); }
    catch (error) {
      write(before);
      throw error;
    }
    location.reload();
  }
  window.StudyBackup = { download, restore };
})();
