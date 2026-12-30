/* 연봉별 실수령액 표 (설명 글용). 계산기와 같은 코드·요율로 빌드할 때 만듭니다. */
require("../src/assets/js/tax-table.js");
require("../src/assets/js/pay-util.js");
module.exports = (heads, label) => {
  const list = [24, 26, 28, 30, 32, 34, 36, 38, 40, 42, 45, 50, 55, 60, 65, 70, 80, 90, 100, 120, 150].map((m) => m * 1000000);
  const n = (v) => v.toLocaleString("ko-KR");
  const rows = list.map((a) => {
    const gross = Math.floor(a / 12);
    const r = globalThis.MSPay.net({ gross, free: 200000, year: 2027 });
    return `<tr><td>${label(a)}</td><td class="num">${n(gross)}</td><td class="num">${n(r.total)}</td><td class="num"><b>${n(r.net)}</b></td></tr>`;
  });
  return `<div style="overflow-x:auto"><table class="table"><thead><tr>${heads.map((h, i) => `<th${i ? ' style="text-align:right"' : ""}>${h}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody></table></div>`;
};
