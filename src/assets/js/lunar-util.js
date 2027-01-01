/* 한국 음력 1900~2050년. 한국천문연구원 기준 데이터(korean-lunar-calendar, MIT, Copyright (c) 2022 Jinil Lee)로 만든 표.
   라이선스 전문: /assets/vendor/korean-lunar-calendar/LICENSE
   해마다 36진수 4글자: 윤달 번호 << 13 | 달마다 30일이면 1 (1월이 맨 아래 비트, 윤달은 그 달 바로 뒤) */
(() => {
  "use strict";
  const TABLE = "1j2q01g202w5100a018r023f0thy012i028p0h8y01g217ad027902170za3023x012i0ew902ax1dn602oi02lh10st01ue00j90tkd01ck02p50ihe02vm14iu010n021j0zau025601ck0lux01ft1cpf0237010r13yz01v102960uok02as02890hw302391cff010t023x0zu202pe02p00oqx02mi1jth023a011y141h025101ci0s6d02w502tm0lg6023f1cgm012i028p107m01g201et0tor02171i9700j1012j146h02p502oi0un902lh1wel021i00ja167h01ck02p511g202vm02li0l06021j1i9i028q01ck0yix01ft01ar0tgn010r021n0guy00oa1dn902as028910ur0239010t0l0d023x1p62015e02p111e202mi02390tgt011y02450gx601ci14th02w502tm0y3a02hn01220l3p0295224y01g2027916bv021700x70wnv012l02950i1e02oi1e0502lh02190zot00ja014l0k2x";
  const D = window.MSDate, FIRST = 1900, LAST = 2050;
  const START = D.make(1900, 1, 31), END = D.make(2050, 12, 31); // 음력 1900-1-1 ~ 양력 2050-12-31
  const years = [];
  for (let y = FIRST, day = START; y <= LAST; y++) {
    const v = parseInt(TABLE.substr((y - FIRST) * 4, 4), 36), leap = v >> 13, months = [];
    for (let i = 0; i < (leap ? 13 : 12); i++) {
      const isLeap = leap > 0 && i === leap, n = (v >> i) & 1 ? 30 : 29;
      months.push({ m: leap && i >= leap ? i : i + 1, leap: isLeap, days: n, start: day });
      day += n;
    }
    years.push({ y, leap, months });
  }
  const L = {
    FIRST, LAST, START, END,
    leapOf: (y) => years[y - FIRST]?.leap || 0,
    // 음력 → 일 번호. 없는 날짜거나 표 밖이면 null
    toDay(y, m, d, leap = false) {
      const x = years[y - FIRST]?.months.find((k) => k.m === m && k.leap === leap);
      if (!x || d < 1 || d > x.days) return null;
      return x.start + d - 1 <= END ? x.start + d - 1 : null;
    },
    daysIn: (y, m, leap = false) => years[y - FIRST]?.months.find((k) => k.m === m && k.leap === leap)?.days || 0,
    // 일 번호 → 음력
    fromDay(day) {
      if (day < START || day > END) return null;
      const year = years.filter((x) => x.months[0].start <= day).pop(), mon = year.months.filter((x) => x.start <= day).pop();
      return { y: year.y, m: mon.m, d: day - mon.start + 1, leap: mon.leap, days: mon.days };
    },
  };
  window.MSLunar = L;
})();
