/* 날짜 계산 공통 (시간대·서머타임 영향 없이 날짜만 계산) */
(() => {
  "use strict";
  const { T } = window.MS;
  const DAY = 86400000;
  const WEEK = T(["일", "월", "화", "수", "목", "금", "토"], ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]);
  const MONTH = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const D = {
    // "YYYY-MM-DD" → UTC 기준 일 번호
    parse(s) {
      const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || "");
      if (!m) return null;
      const t = Date.UTC(+m[1], +m[2] - 1, +m[3]);
      const d = new Date(t);
      return d.getUTCDate() === +m[3] ? t / DAY : null;
    },
    today() {
      const n = new Date();
      return Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) / DAY;
    },
    parts(day) {
      const d = new Date(day * DAY);
      return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), w: d.getUTCDay() };
    },
    make: (y, m, d) => Date.UTC(y, m - 1, d) / DAY,
    iso(day) {
      const p = D.parts(day);
      return `${p.y}-${String(p.m).padStart(2, "0")}-${String(p.d).padStart(2, "0")}`;
    },
    label(day) {
      const p = D.parts(day);
      return T(`${p.y}년 ${p.m}월 ${p.d}일`, `${MONTH[p.m - 1]} ${p.d}, ${p.y}`) + ` (${WEEK[p.w]})`;
    },
    isLeap: (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0,
    lastDay: (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate(),
    // n개월을 채운 다음 날. 그 달에 같은 날이 없으면(1/31 → 2월) 다음 달 1일
    monthsAfter(day, n) {
      const p = D.parts(day), i = p.y * 12 + p.m - 1 + n, y = Math.floor(i / 12), m = (i % 12) + 1;
      return p.d <= D.lastDay(y, m) ? D.make(y, m, p.d) : D.make(y, m, D.lastDay(y, m)) + 1;
    },
  };
  window.MSDate = D;
})();
