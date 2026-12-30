(() => {
  "use strict";
  const { $, T } = window.MS;
  const N = window.MSNum, P = window.MSPay, D = window.MSDate;
  const num = (id) => { const v = N.read($(id).value); return v > 0 ? v : 0; };
  const won = (n) => N.show(n, 0) + T("원", " won");
  // n개월 전 같은 날 (그 달에 없는 날이면 말일)
  const monthsBefore = (day, n) => {
    const p = D.parts(day), i = p.y * 12 + p.m - 1 - n, y = Math.floor(i / 12), m = (i % 12) + 1;
    return D.make(y, m, Math.min(p.d, D.lastDay(y, m)));
  };

  function render() {
    ["v-pay", "v-tax", "v-net", "r-days", "r-period", "r-avg", "r-ord"].forEach((id) => ($(id).textContent = "-"));
    $("w-pay").textContent = $("w-net").textContent = "";
    $("v-pay").dataset.copy = "";
    const msg = $("msg");
    msg.className = "note";
    const join = D.parse($("join").value), last = D.parse($("last").value), pay = num("pay");
    if (join === null || last === null) { msg.textContent = T("입사일과 마지막 근무일을 입력하세요.", "Enter your start date and last working day."); return; }
    const bad = (t) => { msg.className = "note msg-over"; msg.textContent = t; };
    if (last < join) return bad(T("마지막 근무일이 입사일보다 빨라요.", "The last working day is before the start date."));
    const out = last + 1; // 퇴직일 = 마지막 근무일의 다음 날
    const days = out - join;
    $("r-days").textContent = T(`${N.show(days)}일`, `${N.show(days)} days`);
    if (monthsBefore(out, 12) < join) return bad(T("계속 근무한 기간이 1년 미만이면 법정 퇴직금이 생기지 않아요.", "Statutory severance pay requires at least one year of continuous service."));
    const from = monthsBefore(out, 3), span = out - from;
    $("r-period").textContent = T(`${D.iso(from)} ~ ${D.iso(last)} (${span}일)`, `${D.iso(from)} to ${D.iso(last)} (${span} days)`);
    if (!pay) { msg.textContent = T("최근 3개월 월평균 급여를 입력하세요.", "Enter your average monthly pay for the last 3 months."); return; }
    const avg = (pay * 3 + ((num("bonus") + num("leave")) * 3) / 12) / span;
    const ord = (num("ordinary") / 209) * 8;
    const day = Math.max(avg, ord);
    const total = Math.floor((day * 30 * days) / 365);
    const tax = P.severanceTax(total, serviceYears(join, out));
    const all = tax + P.floor10(tax * 0.1);
    $("r-avg").textContent = won(avg);
    $("r-ord").textContent = ord ? won(ord) : "-";
    $("v-pay").textContent = N.show(total, 0);
    $("v-pay").dataset.copy = String(total);
    $("w-pay").textContent = N.won(total);
    $("v-tax").textContent = N.show(all, 0);
    $("v-net").textContent = N.show(total - all, 0);
    $("w-net").textContent = N.won(total - all);
    msg.textContent = ord > avg
      ? T("1일 평균임금보다 통상임금이 커서 통상임금으로 계산했어요.", "Your ordinary daily wage is higher than the average daily wage, so it was used.")
      : ord ? T("1일 평균임금으로 계산했어요.", "The average daily wage was used.")
      : T("월 통상임금을 넣으면 평균임금과 비교해 더 큰 쪽으로 계산해요. 기본급 비중이 크면 퇴직금이 늘어날 수 있어요.", "Add your monthly ordinary wage to compare it with the average wage and use the higher one. This can raise the result if most of your pay is base salary.");
  }
  // 근속연수: 만으로 채운 해, 남는 기간이 있으면 1년으로 올림
  function serviceYears(join, out) {
    let y = 0;
    while (monthsBefore(out, 12 * (y + 1)) >= join) y++;
    return monthsBefore(out, 12 * y) > join ? y + 1 : y;
  }

  ["pay", "bonus", "leave", "ordinary"].forEach((id) => { N.commaInput($(id), false); $(id).addEventListener("input", render); });
  ["join", "last"].forEach((id) => $(id).addEventListener("input", render));
  $("last").value = D.iso(D.today());
  render();
})();
