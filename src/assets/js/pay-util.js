/*
 * 급여 계산 공통: 요율, 간이세액, 통상임금 기준시간. 브라우저와 build(설명 글의 표)에서 같이 씁니다.
 * 해가 바뀌면 YEARS 와 MIN_WAGE 에 새 연도를 추가하고, 간이세액표가 개정되면 tax-table.js 를 바꿉니다.
 */
(() => {
  "use strict";
  const root = typeof window === "undefined" ? globalThis : window;
  const floor10 = (x) => Math.floor(x / 10 + 1e-9) * 10;

  // 근로자 부담분. pensionMin/Max: 기준소득월액 (2026.7~2027.6), healthMin/Max: 월 보험료 본인부담 하한·상한
  const YEARS = {
    2026: { pension: 0.0475, health: 0.03595, care: 0.1314, employ: 0.009, pensionMin: 410000, pensionMax: 6590000, healthMin: 10080, healthMax: 4591740 },
    2027: { pension: 0.05, health: 0.03595, care: 0.139, employ: 0.01, pensionMin: 410000, pensionMax: 6590000, healthMin: 10080, healthMax: 4715790 },
  };
  const MIN_WAGE = { 2026: 10320, 2027: 10700 };

  let table;
  function rowIndex(k) { // k: 천원 단위 월급여
    if (k < 1500) return Math.floor((k - 770) / 5);
    if (k < 3000) return 146 + Math.floor((k - 1500) / 10);
    return 296 + Math.floor((k - 3000) / 20);
  }
  // 월 소득세 (간이세액표 100%). pay: 비과세를 뺀 월급여, family: 본인 포함 공제대상가족, kids: 그중 8~20세 자녀
  function incomeTax(pay, family = 1, kids = 0) {
    if (!table) table = root.MS_TAX_TABLE.split(";").map((r) => r.split(",").map((v) => Number(v) * 10));
    const k = pay / 1000;
    if (k < 770) return 0;
    const col = Math.min(Math.max(family, 1), 11) - 1;
    let tax = table[rowIndex(Math.min(k, 10000))][col] || 0;
    if (k > 10000) {
      const over = (from) => pay - from * 1000;
      if (k <= 14000) tax += over(10000) * 0.98 * 0.35 + 25000;
      else if (k <= 28000) tax += 1397000 + over(14000) * 0.98 * 0.38;
      else if (k <= 30000) tax += 6610600 + over(28000) * 0.98 * 0.4;
      else if (k <= 45000) tax += 7394600 + over(30000) * 0.4;
      else if (k <= 87000) tax += 13394600 + over(45000) * 0.42;
      else tax += 31034600 + over(87000) * 0.45;
    }
    const cut = kids <= 0 ? 0 : kids === 1 ? 20830 : 45830 + (kids - 2) * 33330;
    return Math.max(0, floor10(tax - cut));
  }

  // 한 달 실수령액. gross: 세전 월급, free: 비과세 금액
  function net({ gross, free = 0, family = 1, kids = 0, year = 2027 }) {
    const r = YEARS[year];
    const pay = Math.max(0, gross - free);
    const clamp = (x, lo, hi) => Math.min(Math.max(x, lo), hi);
    const zero = pay <= 0;
    const pension = zero ? 0 : floor10(clamp(Math.floor(pay / 1000) * 1000, r.pensionMin, r.pensionMax) * r.pension);
    const health = zero ? 0 : clamp(floor10(pay * r.health), r.healthMin, r.healthMax);
    const care = floor10(health * r.care);
    const employ = floor10(pay * r.employ);
    const tax = incomeTax(pay, family, kids);
    const local = floor10(tax * 0.1);
    const total = pension + health + care + employ + tax + local;
    return { pay, pension, health, care, employ, tax, local, total, net: gross - total };
  }

  // 1주 소정근로시간 → 유급주휴시간, 월 기준시간(주 40시간이면 209시간)
  const holidayHours = (week) => (week >= 15 ? (Math.min(week, 40) / 40) * 8 : 0);
  const monthHours = (week, holiday = true) => Math.round(((week + (holiday ? holidayHours(week) : 0)) * 365) / 7 / 12);
  const minWage = (year) => {
    const ys = Object.keys(MIN_WAGE).map(Number);
    const y = MIN_WAGE[year] ? year : Math.max(...ys);
    return { year: y, wage: MIN_WAGE[y] };
  };

  // 퇴직소득세 (지방소득세 별도). pay: 퇴직금, years: 근속연수(1년 미만은 올림)
  function severanceTax(pay, years) {
    const M = 10000;
    const y = Math.max(1, Math.ceil(years));
    const byYears = y <= 5 ? 100 * y : y <= 10 ? 500 + 200 * (y - 5) : y <= 20 ? 1500 + 250 * (y - 10) : 4000 + 300 * (y - 20);
    const conv = (Math.max(0, pay - byYears * M) / y) * 12;
    const ded = conv <= 800 * M ? conv
      : conv <= 7000 * M ? 800 * M + (conv - 800 * M) * 0.6
      : conv <= 10000 * M ? 4520 * M + (conv - 7000 * M) * 0.55
      : conv <= 30000 * M ? 6170 * M + (conv - 10000 * M) * 0.45
      : 15170 * M + (conv - 30000 * M) * 0.35;
    const base = conv - ded;
    const [, rate, minus] = [[1400, 0.06, 0], [5000, 0.15, 126], [8800, 0.24, 576], [15000, 0.35, 1544], [30000, 0.38, 1994], [50000, 0.4, 2594], [100000, 0.42, 3594], [Infinity, 0.45, 6594]].find((b) => base <= b[0] * M);
    return floor10((Math.max(0, base * rate - minus * M) / 12) * y);
  }

  root.MSPay = { YEARS, MIN_WAGE, incomeTax, net, holidayHours, monthHours, minWage, severanceTax, floor10 };
})();
