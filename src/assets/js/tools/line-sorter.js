(() => {
  "use strict";
  const { $, fmt, copy } = window.MS;
  const cmp = new Intl.Collator(["ko", "en"], { numeric: true }).compare; // 2번이 10번보다 앞에 오게
  const num = (t) => { const m = t.replace(/(\d),(?=\d{3})/g, "$1").match(/-?\d+(\.\d+)?/); return m ? Number(m[0]) : NaN; };
  // 숫자가 없는 줄은 순서와 관계없이 맨 뒤로
  const byNum = (dir) => (a, b) => { const x = num(a), y = num(b); return isNaN(x) || isNaN(y) ? isNaN(x) - isNaN(y) : (x - y) * dir; };
  const len = (t) => [...t].length;
  const SORT = {
    none: (l) => l,
    asc: (l) => l.sort(cmp),
    desc: (l) => l.sort((a, b) => cmp(b, a)),
    numasc: (l) => l.sort(byNum(1)),
    numdesc: (l) => l.sort(byNum(-1)),
    short: (l) => l.sort((a, b) => len(a) - len(b)),
    long: (l) => l.sort((a, b) => len(b) - len(a)),
    reverse: (l) => l.reverse(),
    shuffle: (l) => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; },
  };

  function render() {
    const raw = $("in").value;
    let list = raw ? raw.replace(/\r\n?/g, "\n").split("\n") : [];
    const total = list.length;
    if ($("trim").checked) list = list.map((x) => x.trim());
    if ($("blank").checked) list = list.filter((x) => x.trim());
    const key = (x) => ($("case").checked ? x.toLowerCase() : x);
    const count = new Map();
    list.forEach((x) => count.set(key(x), (count.get(key(x)) || 0) + 1));
    const extra = list.length - count.size;
    const mode = $("dup").value;
    if (mode !== "all") {
      const seen = new Set();
      list = list.filter((x) => {
        const k = key(x);
        if (seen.has(k)) return false;
        seen.add(k);
        return mode === "one" || (mode === "only" ? count.get(k) > 1 : count.get(k) === 1);
      });
    }
    list = SORT[$("sort").value](list);
    $("out").value = list.join("\n");
    $("v-in").textContent = fmt(total);
    $("v-out").textContent = fmt(list.length);
    $("v-dup").textContent = fmt(extra);
    $("again").hidden = $("sort").value !== "shuffle";
  }

  $("in").addEventListener("input", render);
  ["dup", "sort", "trim", "blank", "case"].forEach((id) => $(id).addEventListener("change", render));
  $("copy").addEventListener("click", () => copy($("out").value));
  $("again").addEventListener("click", render);
  render();
})();
