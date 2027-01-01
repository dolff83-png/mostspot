(() => {
  "use strict";
  const { $, T, toast, copy } = window.MS;
  const { shuffle, roster } = window.MSRand;
  // seats: 앞줄 왼쪽부터 이름. "" 은 빈자리. off: 쓰지 않는 자리 번호
  const s = { cols: 6, rows: 5, pair: true, flip: false, off: [], seats: [] };
  let held = -1; // 바꾸려고 먼저 누른 자리
  ["cols", "rows"].forEach((k) => ($(k).value = s[k]));
  ["pair", "flip"].forEach((k) => ($(k).checked = s[k]));
  const isOff = (i) => s.off.includes(i);
  const names = roster(() => guide());
  function guide(text) {
    const n = names().length, room = s.cols * s.rows - s.off.length;
    $("msg").textContent = text || ($("close").checked ? T("안 쓰는 자리를 누르세요. 다시 누르면 돌아와요", "Press the seats that are not used. Press again to restore")
      : T(`명단 ${n}명 · 자리 ${room}개`, `${n} names · ${room} seats`) + (s.seats.some(Boolean) ? T(" · 두 자리를 차례로 누르면 서로 바뀌어요", " · press two seats to swap them") : ""));
    $("msg").classList.toggle("msg-over", !text && n > room);
  }
  // 화면에 그릴 순서. 교탁에서 본 모습은 좌우와 앞뒤를 모두 뒤집음
  const order = () => { const l = Array.from({ length: s.cols * s.rows }, (_, i) => i); return s.flip ? l.reverse() : l; };
  function draw() {
    const box = $("seats"), cols = [];
    for (let c = 0; c < s.cols; c++) { if (c) cols.push((s.flip ? s.cols - c : c) % 2 && s.pair ? "2px" : s.pair ? "22px" : "8px"); cols.push("minmax(58px,1fr)"); }
    box.style.gridTemplateColumns = cols.join(" ");
    box.replaceChildren(...order().map((i, at) => {
      const b = document.createElement("button"), name = s.seats[i] || "";
      b.type = "button"; b.className = "seat" + (isOff(i) ? " off" : name ? "" : " empty") + (i === held ? " held" : "");
      b.style.gridColumn = (at % s.cols) * 2 + 1; b.style.gridRow = Math.floor(at / s.cols) + 1;
      b.textContent = isOff(i) ? "✕" : name;
      b.setAttribute("aria-label", T(`${Math.floor(i / s.cols) + 1}번째 줄 ${(i % s.cols) + 1}번 자리: ${isOff(i) ? "안 씀" : name || "빈자리"}`, `Row ${Math.floor(i / s.cols) + 1}, seat ${(i % s.cols) + 1}: ${isOff(i) ? "not used" : name || "empty"}`));
      b.addEventListener("click", () => press(i));
      return b;
    }));
    document.querySelector(".seat-area").classList.toggle("flip", s.flip);
  }
  function press(i) {
    if ($("close").checked) {
      if (isOff(i)) s.off = s.off.filter((x) => x !== i); else { s.off.push(i); if (s.seats[i]) { s.seats[i] = ""; toast(T("그 자리의 학생이 빠졌어요. 자리를 다시 뽑아 주세요", "That seat was taken. Draw the seats again")); } }
    } else if (isOff(i) || !s.seats.some(Boolean)) return;
    else if (held < 0) held = i;
    else { [s.seats[held], s.seats[i]] = [s.seats[i] || "", s.seats[held] || ""]; held = -1; }
    draw(); guide();
  }
  $("go").addEventListener("click", () => {
    const list = names(), open = Array.from({ length: s.cols * s.rows }, (_, i) => i).filter((i) => !isOff(i));
    if (!list.length) return guide(T("명단을 먼저 입력하세요", "Enter the names first"));
    if (list.length > open.length) return guide(T(`자리가 ${list.length - open.length}개 모자라요. 줄 수를 늘려 주세요`, `${list.length - open.length} more seats needed. Add rows or columns`));
    s.seats = Array(s.cols * s.rows).fill("");
    const mixed = shuffle(list);
    open.slice(0, list.length).forEach((i, k) => (s.seats[i] = mixed[k])); // 앞자리부터 채우고 남는 자리는 뒤에 둠
    held = -1; $("close").checked = false;
    draw(); guide();
  });
  const LIMIT = { cols: 12, rows: 15 };
  ["cols", "rows"].forEach((k) => $(k).addEventListener("change", () => {
    const v = Math.max(1, Math.min(LIMIT[k], Math.floor(+$(k).value) || 1));
    $(k).value = v;
    if (v === s[k]) return;
    s[k] = v; s.off = []; s.seats = []; held = -1;
    draw(); guide();
  }));
  ["pair", "flip"].forEach((k) => $(k).addEventListener("change", () => { s[k] = $(k).checked; draw(); }));
  $("close").addEventListener("change", () => { held = -1; draw(); guide(); });
  $("print").addEventListener("click", () => window.print());
  $("copy").addEventListener("click", () => {
    if (!s.seats.some(Boolean)) return toast(T("자리를 먼저 뽑아 주세요", "Draw the seats first"));
    const o = order(), lines = [];
    for (let r = 0; r < s.rows; r++) lines.push(o.slice(r * s.cols, (r + 1) * s.cols).map((i) => s.seats[i] || "").join("\t"));
    copy(lines.join("\n"), T("복사했어요. 엑셀에 붙여넣을 수 있어요", "Copied. You can paste it into a spreadsheet"));
  });
  draw();
  guide();
})();
