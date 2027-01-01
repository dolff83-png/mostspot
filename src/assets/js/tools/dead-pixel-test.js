(() => {
  "use strict";
  const { $, T } = window.MS;
  const C = [["#FFFFFF", T("흰색", "White")], ["#000000", T("검정", "Black")], ["#FF0000", T("빨강", "Red")], ["#00FF00", T("초록", "Green")], ["#0000FF", T("파랑", "Blue")], ["#FFFF00", T("노랑", "Yellow")], ["#FF00FF", T("자홍", "Magenta")], ["#00FFFF", T("청록", "Cyan")], ["#808080", T("회색", "Gray")]];
  const full = $("full");
  let i = 0, timer = 0, back = null;
  document.body.append(full); // 다른 요소에 가리지 않게
  function paint() { full.style.background = C[i][0]; }
  function open(k) {
    i = k; paint();
    back = document.activeElement;
    full.hidden = false;
    document.documentElement.style.overflow = "hidden";
    $("hint").hidden = false;
    $("hint").textContent = T("클릭: 다음 색 · Esc: 끝내기", "Click: next color · Esc: exit");
    clearTimeout(timer);
    timer = setTimeout(() => ($("hint").hidden = true), 2500);
    // 아이폰처럼 전체 화면을 지원하지 않으면 창을 가득 채우는 것으로 대신함
    try { full.requestFullscreen?.()?.catch(() => {}); } catch (e) { /* 무시 */ }
  }
  function close() {
    if (full.hidden) return;
    full.hidden = true;
    document.documentElement.style.overflow = "";
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    back?.focus({ preventScroll: true });
  }
  function go(d) { $("hint").hidden = true; if (i + d >= C.length) return close(); i = Math.max(0, i + d); paint(); }
  C.forEach(([hex, name], k) => {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = name;
    b.style.cssText = `background:${hex};color:${["#FFFFFF", "#00FF00", "#FFFF00", "#00FFFF"].includes(hex) ? "#14161B" : "#fff"}`;
    b.addEventListener("click", () => open(k));
    $("colors").append(b);
  });
  $("start").addEventListener("click", () => open(0));
  full.addEventListener("click", () => go(1));
  document.addEventListener("keydown", (e) => {
    if (full.hidden) return;
    if (e.key === "Escape") close();
    else if (["ArrowRight", " ", "Enter"].includes(e.key)) go(1);
    else if (e.key === "ArrowLeft") go(-1);
    else return;
    e.preventDefault();
  });
  document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement) close(); });
})();
