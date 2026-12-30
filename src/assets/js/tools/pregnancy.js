(() => {
  "use strict";
  const { $, T, fmt } = window.MS;
  const D = window.MSDate;
  let mode = "lmp";
  const TERM = 280; // 마지막 생리 시작일부터 40주
  const wd = (d) => T(`${Math.floor(d / 7)}주 ${d % 7}일`, `${Math.floor(d / 7)}w ${d % 7}d`);
  // [이름, 시작 주, 끝나는 날(일 수, 포함)]
  const ROWS = [
    [T("임신 초기", "First trimester"), 0, 14 * 7 - 1],
    [T("목덜미 투명대 검사", "Nuchal translucency scan"), 11, 14 * 7 - 1],
    [T("임신 중기", "Second trimester"), 14, 28 * 7 - 1],
    [T("정밀 초음파", "Detailed ultrasound"), 20, 24 * 7],
    [T("임신성 당뇨 검사", "Gestational diabetes test"), 24, 28 * 7],
    [T("임신 후기", "Third trimester"), 28, TERM],
    [T("만삭", "Term"), 37, 42 * 7 - 1],
  ];
  const short = (day) => { const p = D.parts(day); return `${p.y}.${p.m}.${p.d}`; };

  function render() {
    document.querySelectorAll("[data-mode]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mode === mode)));
    $("date-label").textContent = { lmp: T("마지막 생리 시작일", "First day of last period"), due: T("병원에서 알려 준 출산예정일", "Due date from your clinic"), ivf: T("배아 이식일", "Embryo transfer date") }[mode];
    $("cycle-wrap").hidden = mode !== "lmp";
    $("embryo-wrap").hidden = mode !== "ivf";
    const date = D.parse($("date").value), ref = D.parse($("ref").value) ?? D.today();
    const stop = (t) => {
      $("v-week").textContent = $("v-due").textContent = "-"; $("s-week").textContent = t; $("s-due").textContent = "";
      $("bar").style.width = "0"; $("meter").setAttribute("aria-valuenow", "0"); $("table").hidden = true;
    };
    if (date === null) return stop(T("날짜를 입력하세요", "Enter a date"));
    let due = date;
    if (mode === "lmp") {
      const c = Number($("cycle").value);
      if (!Number.isInteger(c) || c < 20 || c > 45) return stop(T("생리 주기를 20~45일 사이로 입력하세요", "Enter a cycle of 20 to 45 days"));
      due = date + TERM + (c - 28);
    } else if (mode === "ivf") due = date + 266 - Number($("embryo").value);
    const start = due - TERM, d = ref - start, left = due - ref;
    $("v-due").textContent = D.label(due);
    $("s-due").textContent = left > 0 ? T(`${fmt(left)}일 남음`, `${fmt(left)} days left`) : left === 0 ? T("오늘이에요", "Today") : T(`${fmt(-left)}일 지남`, `${fmt(-left)} days ago`);
    const inRange = d >= 0 && d <= 43 * 7;
    $("v-week").textContent = inRange ? wd(d) : "-";
    $("s-week").textContent = d < 0 ? T("기준일이 임신 시작 전이에요", "The reference date is before the pregnancy") : !inRange ? T("예정일이 많이 지났어요. 날짜를 확인하세요", "The due date is long past. Check the date")
      : T(`임신 ${Math.min(10, Math.floor(d / 28) + 1)}개월`, `Month ${Math.min(10, Math.floor(d / 28) + 1)} (4-week months)`);
    const rate = Math.min(100, Math.max(0, (d / TERM) * 100));
    $("bar").style.width = rate + "%";
    $("meter").setAttribute("aria-valuenow", String(Math.floor(rate)));
    $("body").innerHTML = ROWS.map(([name, w, e]) => {
      const a = w * 7, week = e % 7 ? wd(e) : T(`${e / 7}주`, `${e / 7}w`);
      return `<tr${d >= a && d <= e ? ' class="now"' : ""}><td>${name}</td><td>${w}${T("주", "w")} ~ ${week}</td><td>${short(start + a)} ~ ${short(start + e)}</td></tr>`;
    }).join("");
    $("table").hidden = false;
  }

  $("mode").addEventListener("click", (e) => { const b = e.target.closest("[data-mode]"); if (b && b.dataset.mode !== mode) { mode = b.dataset.mode; $("date").value = ""; render(); } });
  $("ref").value = D.iso(D.today());
  ["date", "cycle", "embryo", "ref"].forEach((id) => $(id).addEventListener("input", render));
  render();
})();
