(() => {
  "use strict";
  const { $, T } = window.MS;
  const N = window.MSNum, D = window.MSDate;
  let basis = "join";
  const dd = (n) => T(`${N.show(n, 1)}일`, `${N.show(n, 1)} ${n === 1 ? "day" : "days"}`);

  // n개월을 채운 다음 날. 그 달에 같은 날이 없으면(1/31 → 2월) 다음 달 1일
  function monthsAfter(day, n) {
    const p = D.parts(day), i = p.y * 12 + p.m - 1 + n, y = Math.floor(i / 12), m = (i % 12) + 1;
    return p.d <= D.lastDay(y, m) ? D.make(y, m, p.d) : D.make(y, m, D.lastDay(y, m)) + 1;
  }
  const byYears = (y) => Math.min(25, 15 + Math.floor((y - 1) / 2)); // y: 채운 근속연수

  // 발생 내역 [{ day, n, name }] (until 까지, 그 뒤 첫 발생분 하나 포함)
  function accruals(join, until) {
    const list = [];
    for (let m = 1; m <= 11; m++) list.push({ day: monthsAfter(join, m), n: 1, name: T(`${m}개월 개근`, `Month ${m} completed`), monthly: true });
    const p = D.parts(join);
    if (basis === "join" || (p.m === 1 && p.d === 1)) {
      for (let y = 1; y <= 60; y++) list.push({ day: monthsAfter(join, 12 * y), n: byYears(y), name: T(`근속 ${y}년`, `${y} ${y === 1 ? "year" : "years"} of service`) });
    } else {
      const first = D.make(p.y + 1, 1, 1), total = first - D.make(p.y, 1, 1);
      list.push({ day: first, n: Math.ceil(((15 * (first - join)) / total) * 10 - 1e-9) / 10, name: T(`입사 첫해 비례 (15일 × ${first - join}/${total})`, `First-year share (15 × ${first - join}/${total})`) });
      for (let y = 1; y <= 60; y++) list.push({ day: D.make(p.y + 1 + y, 1, 1), n: byYears(y), name: T(`${p.y + 1 + y}년 회계연도`, `Fiscal year ${p.y + 1 + y}`) });
    }
    list.sort((a, b) => a.day - b.day);
    const next = list.findIndex((x) => x.day > until);
    return { done: next < 0 ? list : list.slice(0, next), next: next < 0 ? null : list[next] };
  }

  function render() {
    document.querySelectorAll("[data-basis]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.basis === basis)));
    const join = D.parse($("join").value), asof = D.parse($("asof").value) ?? D.today();
    const reset = (t) => {
      ["v-now", "v-sum", "v-next"].forEach((id) => ($(id).textContent = "-"));
      $("s-now").textContent = t; $("s-sum").textContent = $("s-next").textContent = "";
      $("table").hidden = true;
    };
    if (join === null) return reset(T("입사일을 입력하세요", "Enter your start date"));
    if (asof < join) return reset(T("기준일이 입사일보다 빨라요", "The reference date is before the start date"));
    const { done, next } = accruals(join, asof);
    const big = done.filter((x) => !x.monthly).pop();
    const months = done.filter((x) => x.monthly);
    const now = big || (months.length ? { n: months.length, day: months[months.length - 1].day, name: T("월 단위 연차 합계", "Monthly leave so far") } : null);
    $("v-now").textContent = now ? dd(now.n) : dd(0);
    $("s-now").textContent = now ? `${D.label(now.day)} · ${now.name}` : T("한 달을 개근하면 1일이 생겨요", "You earn 1 day after a full month");
    $("v-sum").textContent = dd(done.reduce((a, x) => a + x.n, 0));
    $("s-sum").textContent = T("쓴 연차를 빼지 않은 합계", "Total before leave taken");
    $("v-next").textContent = next ? dd(next.n) : "-";
    $("s-next").textContent = next ? D.label(next.day) : "";
    $("table").hidden = !done.length;
    $("body").innerHTML = done.slice().reverse().map((x) => `<tr><td>${D.label(x.day)}</td><td>${x.name}</td><td class="num">${dd(x.n)}</td></tr>`).join("");
  }

  function renderPay() {
    const o = N.read($("ordinary").value), l = N.read($("left").value);
    const ok = o > 0 && l > 0;
    const day = (o / 209) * 8;
    const pay = Math.floor(day * l);
    $("v-pay").textContent = ok ? N.show(pay, 0) : "-";
    $("v-pay").dataset.copy = ok ? String(pay) : "";
    $("s-pay").textContent = ok ? T(`1일 통상임금 ${N.show(day, 0)}원 × ${N.show(l, 2)}일`, `Ordinary daily wage ${N.show(day, 0)} won × ${N.show(l, 2)}`) : "";
  }

  $("basis").addEventListener("click", (e) => { const b = e.target.closest("[data-basis]"); if (b) { basis = b.dataset.basis; render(); } });
  $("asof").value = D.iso(D.today());
  ["join", "asof"].forEach((id) => $(id).addEventListener("input", render));
  N.commaInput($("ordinary"), false);
  ["ordinary", "left"].forEach((id) => $(id).addEventListener("input", renderPay));
  render();
  renderPay();
})();
