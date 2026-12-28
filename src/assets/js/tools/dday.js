(() => {
  "use strict";
  const { $, T, fmt, store } = window.MS;
  const D = window.MSDate;
  const KEY = "dday";
  const s = Object.assign({ tab: "dday", target: "", title: "", start: "", first: true, from: "", days: "" }, store.get(KEY, {}));
  const save = () => store.set(KEY, s);
  const ddayText = (n) => (n === 0 ? "D-Day" : n > 0 ? `D-${fmt(n)}` : `D+${fmt(-n)}`);
  const days = (n) => T(`${fmt(n)}일`, `${fmt(n)} ${n === 1 ? "day" : "days"}`);
  const weeks = (n) => { n = Math.abs(n); return T(`${fmt(Math.floor(n / 7))}주 ${n % 7}일`, `${fmt(Math.floor(n / 7))}w ${n % 7}d`); };

  function showTab() {
    document.querySelectorAll("[data-tab]").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.tab === s.tab)));
    document.querySelectorAll("[data-panel]").forEach((p) => (p.hidden = p.dataset.panel !== s.tab));
  }

  function renderDday() {
    const t = D.parse(s.target);
    $("dd-k").textContent = s.title ? T(`${s.title}까지`, `Until ${s.title}`) : "D-day";
    if (t === null) { $("dd-v").textContent = "-"; $("dd-s").textContent = T("목표일을 입력하세요", "Enter a target date"); $("dd-w").textContent = "-"; return; }
    const n = t - D.today();
    $("dd-v").textContent = ddayText(n);
    $("dd-s").textContent = `${D.label(t)} · ${n === 0 ? T("오늘이에요", "Today") : n > 0 ? days(n) + T(" 남았어요", " left") : days(-n) + T(" 지났어요", " ago")}`;
    $("dd-w").textContent = n === 0 ? T("오늘", "Today") : weeks(n);
  }

  function renderAnniv() {
    const st = D.parse(s.start);
    if (st === null) { $("an-v").textContent = "-"; $("an-s").textContent = T("시작일을 입력하세요", "Enter a start date"); $("an-table").hidden = true; return; }
    const today = D.today();
    const off = s.first ? 1 : 0;
    const nth = today - st + off;
    $("an-v").textContent = nth >= off ? T(`${fmt(nth)}일${s.first ? "째" : ""}`, s.first ? `Day ${fmt(nth)}` : days(nth)) : days(st - today) + T(" 전", " before");
    $("an-s").textContent = T(`${D.label(st)} 시작`, `Since ${D.label(st)}`);
    const rows = [];
    for (const n of [100, 200, 300, 365, 500, 1000, 1500, 2000, 3000]) rows.push([T(`${fmt(n)}일`, s.first ? `Day ${fmt(n)}` : `${fmt(n)} days`), st + n - off]);
    const sp = D.parts(st);
    for (let y = 1; y <= 10; y++) {
      const yy = sp.y + y;
      const dd = Math.min(sp.d, D.lastDay(yy, sp.m));
      rows.push([T(`${y}주년`, `${y}-year anniversary`), D.make(yy, sp.m, dd)]);
    }
    rows.sort((a, b) => a[1] - b[1]);
    $("an-body").innerHTML = rows
      .map(([name, day]) => {
        const left = day - today;
        return `<tr${left < 0 ? ' style="color:var(--muted)"' : ""}><td>${name}</td><td>${D.label(day)}</td><td class="num">${left === 0 ? T("<b>오늘</b>", "<b>Today</b>") : left > 0 ? ddayText(left) : T("지남", "Passed")}</td></tr>`;
      })
      .join("");
    $("an-table").hidden = false;
  }

  function renderAdd() {
    const f = D.parse(s.from) ?? D.today();
    const n = parseInt(String(s.days).replace(/[^\d-]/g, ""), 10);
    if (!Number.isFinite(n)) { $("ad-v").textContent = "-"; $("ad-s").textContent = T("더할 날 수를 입력하세요", "Enter the number of days"); return; }
    $("ad-v").textContent = D.label(f + n);
    $("ad-s").textContent = T(`${D.label(f)}에서 ${fmt(Math.abs(n))}일 ${n < 0 ? "전" : "뒤"}`, `${days(Math.abs(n))} ${n < 0 ? "before" : "after"} ${D.label(f)}`);
  }

  function render() { renderDday(); renderAnniv(); renderAdd(); }

  // 입력값 연결
  const bind = (id, key, prop = "value") => {
    $(id)[prop] = s[key];
    $(id).addEventListener(prop === "checked" ? "change" : "input", () => { s[key] = $(id)[prop]; save(); render(); });
  };
  if (!s.from) s.from = D.iso(D.today());
  bind("target", "target"); bind("title", "title"); bind("start", "start"); bind("first", "first", "checked"); bind("from", "from"); bind("days", "days");
  $("tabs").addEventListener("click", (e) => {
    const b = e.target.closest("[data-tab]");
    if (b) { s.tab = b.dataset.tab; save(); showTab(); }
  });
  $("quick").addEventListener("click", (e) => {
    const b = e.target.closest("[data-add]");
    if (b) { s.days = b.dataset.add; $("days").value = s.days; save(); renderAdd(); }
  });
  showTab();
  render();
})();
