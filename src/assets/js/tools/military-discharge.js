(() => {
  "use strict";
  const { $, T, fmt, store } = window.MS;
  const D = window.MSDate;
  const KEY = "military-discharge";
  const MONTHS = { army: 18, navy: 20, air: 21, social: 21, industry: 34, industry2: 23, research: 36 };
  const RANKED = ["army", "navy", "air"]; // 계급이 있는 현역 병
  const s = Object.assign({ enlist: "", type: "army", custom: "", extra: "" }, store.get(KEY, {}));
  if (!MONTHS[s.type] && s.type !== "custom") s.type = "army";
  const int = (v) => { const d = String(v).replace(/\D/g, ""); return d ? Number(d) : 0; };
  const days = (n) => T(`${fmt(n)}일`, `${fmt(n)} ${n === 1 ? "day" : "days"}`);
  const dd = (n) => (n === 0 ? "D-Day" : n > 0 ? `D-${fmt(n)}` : `D+${fmt(-n)}`);

  function render() {
    $("custom-wrap").hidden = s.type !== "custom";
    const start = D.parse(s.enlist);
    const months = s.type === "custom" ? int(s.custom) : MONTHS[s.type];
    const extra = int(s.extra);
    const stop = (t) => {
      ["v-end", "v-left", "v-rate"].forEach((id) => ($(id).textContent = "-"));
      $("s-end").textContent = t; $("s-left").textContent = $("s-rate").textContent = "";
      $("bar").style.width = "0"; $("meter").setAttribute("aria-valuenow", "0");
      $("table").hidden = true;
    };
    if (start === null) return stop(T("입대일을 입력하세요", "Enter the enlistment date"));
    if (!months || months > 120) return stop(T("복무 개월 수를 1~120 사이로 입력하세요", "Enter 1 to 120 months of service"));
    if (extra > 1000) return stop(T("늘어난 날 수를 확인해 주세요", "Check the extra days"));
    const today = D.today();
    const end = D.monthsAfter(start, months) - 1 + extra; // 개월 수를 채우는 마지막 날
    const total = end - start + 1;
    const served = Math.min(total, Math.max(0, today - start + 1));
    const left = end - today;
    $("v-end").textContent = D.label(end);
    $("s-end").textContent = T(`총 ${fmt(total)}일 복무`, `${fmt(total)} days in total`);
    $("v-left").textContent = dd(left);
    $("s-left").textContent = today < start ? T(`입대까지 ${days(start - today)}`, `${days(start - today)} until enlistment`)
      : left < 0 ? T("전역을 축하해요", "Service completed") : left === 0 ? T("오늘 전역해요", "Discharge is today") : T(`${fmt(Math.floor(left / 7))}주 ${left % 7}일 남음`, `${fmt(Math.floor(left / 7))}w ${left % 7}d left`);
    const rate = (served / total) * 100;
    const shown = (Math.floor(rate * 10) / 10).toFixed(1); // 반올림으로 전역 전에 100%가 되지 않게 버림
    $("v-rate").textContent = shown + "%";
    $("s-rate").textContent = T(`${fmt(served)}일째 / ${fmt(total)}일`, `Day ${fmt(served)} of ${fmt(total)}`);
    $("bar").style.width = rate + "%";
    $("meter").setAttribute("aria-valuenow", shown);

    const rows = [[T("입대", "Enlistment"), start]];
    if (RANKED.includes(s.type)) {
      const p = D.parts(start), first = D.monthsAfter(D.make(p.y, p.m, 1), 1); // 입대 다음 달 1일부터 셈
      [[2, T("일병 진급 (예상)", "Private First Class (est.)")], [8, T("상병 진급 (예상)", "Corporal (est.)")], [14, T("병장 진급 (예상)", "Sergeant (est.)")]]
        .forEach(([m, name]) => rows.push([name, D.monthsAfter(first, m)]));
    }
    rows.push([T("입대 100일째", "Day 100"), start + 99], [T("복무 절반", "Halfway"), start + Math.ceil(total / 2) - 1], [T("전역", "Discharge"), end]);
    $("body").innerHTML = rows.filter((r) => r[1] <= end).sort((a, b) => a[1] - b[1]).map(([name, day]) => {
      const n = day - today;
      return `<tr${n < 0 ? ' style="color:var(--muted)"' : ""}><td>${name}</td><td>${D.label(day)}</td><td class="num">${n === 0 ? T("<b>오늘</b>", "<b>Today</b>") : n > 0 ? dd(n) : T("지남", "Passed")}</td></tr>`;
    }).join("");
    $("table").hidden = false;
  }

  ["enlist", "type", "custom", "extra"].forEach((id) => {
    $(id).value = s[id];
    $(id).addEventListener("input", () => { s[id] = $(id).value; store.set(KEY, s); render(); });
  });
  render();
})();
