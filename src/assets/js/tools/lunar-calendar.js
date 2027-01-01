(() => {
  "use strict";
  const { $, T, fmt, copy } = window.MS;
  const D = window.MSDate, L = window.MSLunar;
  const STEM = "갑을병정무기경신임계", BRANCH = "자축인묘진사오미신유술해";
  const ANIMAL = T(["쥐", "소", "호랑이", "토끼", "용", "뱀", "말", "양", "원숭이", "닭", "개", "돼지"], ["Rat", "Ox", "Tiger", "Rabbit", "Dragon", "Snake", "Horse", "Sheep", "Monkey", "Rooster", "Dog", "Pig"]);
  const ROMAN = [["Gap", "Eul", "Byeong", "Jeong", "Mu", "Gi", "Gyeong", "Sin", "Im", "Gye"], ["ja", "chuk", "in", "myo", "jin", "sa", "o", "mi", "sin", "yu", "sul", "hae"]];
  let mode = "toLunar", text = "";
  const md = (l) => T(`${l.leap ? "윤" : ""}${l.m}월 ${l.d}일`, `${l.leap ? "leap " : ""}month ${l.m}, day ${l.d}`);
  const lunarText = (l) => T(`${l.y}년 ${md(l)}`, `${l.y}, ${md(l)}`);

  function fill() { // 그해에 있는 달(윤달 포함)과 그달의 날 수만 고를 수 있게
    const y = +$("y").value, m0 = $("m").value || "1", d0 = +$("d").value || 1, lp = L.leapOf(y), ok = y >= L.FIRST && y <= L.LAST;
    const ms = [];
    for (let m = 1; m <= 12; m++) { if (!ok || L.daysIn(y, m)) ms.push([`${m}`, T(`${m}월`, `Month ${m}`)]); if (m === lp) ms.push([`${m}L`, T(`윤${m}월`, `Leap month ${m}`)]); }
    $("m").replaceChildren(...ms.map(([v, t]) => new Option(t, v)));
    $("m").value = ms.some((x) => x[0] === m0) ? m0 : String(parseInt(m0, 10));
    const n = (ok && L.daysIn(y, parseInt($("m").value, 10), $("m").value.endsWith("L"))) || 30;
    $("d").replaceChildren(...Array.from({ length: n }, (_, i) => new Option(T(`${i + 1}일`, `${i + 1}`), i + 1)));
    $("d").value = Math.min(d0, n);
  }
  function render() {
    const range = T("1900년 1월 31일부터 2050년 12월 31일까지 바꿀 수 있어요", "Dates from Jan 31, 1900 to Dec 31, 2050 are supported");
    let day, l;
    if (mode === "toLunar") { day = D.parse($("solar").value); l = day === null ? null : L.fromDay(day); }
    else { l = { y: +$("y").value, m: parseInt($("m").value, 10), d: +$("d").value, leap: $("m").value.endsWith("L") }; day = L.toDay(l.y, l.m, l.d, l.leap); if (day === null) l = null; }
    $("r-k").textContent = mode === "toLunar" ? T("음력", "Lunar date") : T("양력", "Solar date");
    text = "";
    if (!l) { $("r-v").textContent = "-"; $("r-s").textContent = range; $("r-g").textContent = "-"; $("next-box").hidden = true; return; }
    $("r-v").textContent = mode === "toLunar" ? lunarText(l) : D.label(day);
    $("r-s").textContent = mode === "toLunar" ? T(`양력 ${D.label(day)}`, `Solar: ${D.label(day)}`) : T(`음력 ${lunarText(l)}`, `Lunar: ${lunarText(l)}`);
    const g = (l.y - 4) % 60;
    $("r-g").textContent = T(`${STEM[g % 10]}${BRANCH[g % 12]}년 · ${ANIMAL[g % 12]}띠`, `${ROMAN[0][g % 10]}${ROMAN[1][g % 12]} · ${ANIMAL[g % 12]}`);
    text = T(`양력 ${D.label(day)} = 음력 ${lunarText(l)}`, `Solar ${D.label(day)} = Lunar ${lunarText(l)}`);
    nextYears(l);
  }
  // 음력 생일·기일이 앞으로 10년 동안 양력으로 며칠인지. 윤달은 평달로, 30일이 없는 해는 그믐(29일)으로
  function nextYears(l) {
    const today = D.today(), rows = [];
    let short = false;
    for (let y = Math.max(l.y, D.parts(today).y - 1); y <= L.LAST && rows.length < 10; y++) {
      const d = Math.min(l.d, L.daysIn(y, l.m)), day = d ? L.toDay(y, l.m, d) : null;
      if (day === null || day < today) continue;
      if (d < l.d) short = true;
      rows.push(`<tr><td>${D.parts(day).y}</td><td>${D.label(day)}${d < l.d ? " *" : ""}</td><td class="num">${day === today ? T("오늘", "Today") : `D-${fmt(day - today)}`}</td></tr>`);
    }
    $("next-box").hidden = !rows.length;
    $("next-h").textContent = T(`음력 ${l.m}월 ${l.d}일이 돌아오는 날`, `Upcoming dates for lunar month ${l.m}, day ${l.d}`);
    $("next").innerHTML = rows.join("");
    $("next-note").textContent = [l.leap && T("윤달에 태어난 날은 보통 평달로 지내므로 평달 날짜를 보여 드려요.", "Leap-month dates are usually observed in the regular month, which is shown here."), short && T("* 그해 그 달은 29일까지라서 마지막 날을 표시했어요.", "* That month has only 29 days that year, so the last day is shown.")].filter(Boolean).join(" ");
  }
  function setMode(m) {
    // 방금 본 날짜를 반대쪽 입력칸으로 옮겨 이어서 볼 수 있게 함
    if (m === "toSolar") { const l = L.fromDay(D.parse($("solar").value) ?? D.today()); if (l) { $("y").value = l.y; fill(); $("m").value = l.m + (l.leap ? "L" : ""); fill(); $("d").value = l.d; } }
    else { const v = $("m").value, day = L.toDay(+$("y").value, parseInt(v, 10), +$("d").value, v.endsWith("L")); if (day !== null) $("solar").value = D.iso(day); }
    mode = m;
    document.querySelectorAll("[data-mode]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mode === m)));
    document.querySelectorAll("[data-for]").forEach((x) => (x.hidden = x.dataset.for !== m));
    render();
  }
  $("modes").addEventListener("click", (e) => { const b = e.target.closest("[data-mode]"); if (b && b.dataset.mode !== mode) setMode(b.dataset.mode); });
  $("solar").addEventListener("input", render);
  ["y", "m", "d"].forEach((id) => $(id).addEventListener("input", () => { fill(); render(); }));
  $("today").addEventListener("click", () => { $("solar").value = D.iso(D.today()); if (mode === "toSolar") setMode("toSolar"); else render(); });
  $("copy").addEventListener("click", () => copy(text));
  $("solar").value = D.iso(D.today());
  render();
})();
