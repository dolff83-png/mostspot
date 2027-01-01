(() => {
  "use strict";
  const { $, T } = window.MS;
  // [코드, 표시, 너비]. 숫자만 있으면 빈칸
  const K = (s) => [...s].map((c) => ["Key" + c, c]);
  const main = [
    [["Escape", "Esc"], 1, ["F1"], ["F2"], ["F3"], ["F4"], 0.5, ["F5"], ["F6"], ["F7"], ["F8"], 0.5, ["F9"], ["F10"], ["F11"], ["F12"], 0.25, ["PrintScreen", "PrtSc"], ["ScrollLock", "ScrLk"], ["Pause", "Pause"]],
    [["Backquote", "`"], ...[..."1234567890"].map((c) => ["Digit" + c, c]), ["Minus", "-"], ["Equal", "="], ["Backspace", "Backspace", 2], 0.25, ["Insert", "Ins"], ["Home", "Home"], ["PageUp", "PgUp"], 0.25, ["NumLock", "Num"], ["NumpadDivide", "/"], ["NumpadMultiply", "*"], ["NumpadSubtract", "-"]],
    [["Tab", "Tab", 1.5], ...K("QWERTYUIOP"), ["BracketLeft", "["], ["BracketRight", "]"], ["Backslash", "\\", 1.5], 0.25, ["Delete", "Del"], ["End", "End"], ["PageDown", "PgDn"], 0.25, ["Numpad7", "7"], ["Numpad8", "8"], ["Numpad9", "9"], ["NumpadAdd", "+", 1, 2]],
    [["CapsLock", "Caps", 1.75], ...K("ASDFGHJKL"), ["Semicolon", ";"], ["Quote", "'"], ["Enter", "Enter", 2.25], 3.5, ["Numpad4", "4"], ["Numpad5", "5"], ["Numpad6", "6"]],
    [["ShiftLeft", "Shift", 2.25], ...K("ZXCVBNM"), ["Comma", ","], ["Period", "."], ["Slash", "/"], ["ShiftRight", "Shift", 2.75], 1.25, ["ArrowUp", "↑"], 1.25, ["Numpad1", "1"], ["Numpad2", "2"], ["Numpad3", "3"], ["NumpadEnter", "Enter", 1, 2]],
    [["ControlLeft", "Ctrl", 1.25], ["MetaLeft", "Win/⌘", 1.25], ["AltLeft", "Alt", 1.25], ["Space", "Space", 6.25], ["AltRight", T("한/영", "Alt"), 1.25], ["MetaRight", "Win/⌘", 1.25], ["ContextMenu", "Menu", 1.25], ["ControlRight", T("한자", "Ctrl"), 1.25], 0.25, ["ArrowLeft", "←"], ["ArrowDown", "↓"], ["ArrowRight", "→"], 0.25, ["Numpad0", "0", 2], ["NumpadDecimal", "."]],
  ];
  const W = 22.5, H = 6.3, el = {}, seen = new Set(), held = new Set();
  let max = 0;
  main.forEach((row, r) => {
    let x = 0;
    for (const k of row) {
      if (typeof k === "number") { x += k; continue; }
      const [code, label = code, w = 1, h = 1] = k, d = document.createElement("div");
      d.textContent = label;
      d.style.cssText = `left:${(x / W) * 100}%;top:${((r + (r ? 0.3 : 0)) / H) * 100}%;width:calc(${(w / W) * 100}% - 4px);height:calc(${(h / H) * 100}% - 4px)`;
      el[code] = d;
      $("kb").append(d);
      x += w;
    }
  });
  // 한국어 키보드의 한/영·한자 키는 제품에 따라 다른 코드로 들어옴
  const codeOf = (e) => ({ Lang1: "AltRight", Lang2: "ControlRight", OSLeft: "MetaLeft", OSRight: "MetaRight" }[e.code] || e.code || e.key);
  const name = (e, code) => (code === "Space" ? "Space" : e.key && e.key.length === 1 ? e.key : el[code] ? el[code].textContent : e.key || code);
  function show() {
    $("done").textContent = seen.size;
    $("held").textContent = held.size;
    max = Math.max(max, held.size);
    $("max").textContent = max;
  }
  function mark(e, code) { seen.add(code); el[code]?.classList.add("hit"); $("last").textContent = name(e, code); $("code").textContent = e.code ? "code: " + e.code : ""; }
  const typing = (e) => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
  document.addEventListener("keydown", (e) => {
    if (typing(e)) return;
    const code = codeOf(e), mod = (e.ctrlKey || e.metaKey) && !/^(Control|Meta)/.test(code);
    if (!mod && !(code === "Tab" && e.shiftKey)) e.preventDefault(); // Ctrl 조합과 Shift+Tab 은 브라우저에 맡김
    if (e.repeat) return;
    held.add(code); el[code]?.classList.add("on");
    mark(e, code); show();
  });
  document.addEventListener("keyup", (e) => {
    if (typing(e)) return;
    const code = codeOf(e);
    if (!held.has(code)) { if (code === "PrintScreen") mark(e, code); } else e.preventDefault(); // PrtSc 는 뗄 때만 알려 줌
    held.delete(code); el[code]?.classList.remove("on");
    if (/^Meta/.test(code)) release(); // 맥은 ⌘ 를 누른 동안 뗀 키를 알려 주지 않음
    show();
  });
  function release() { held.forEach((c) => el[c]?.classList.remove("on")); held.clear(); show(); }
  window.addEventListener("blur", release);
  $("reset").addEventListener("click", (e) => {
    release(); seen.clear(); max = 0;
    Object.values(el).forEach((d) => d.classList.remove("hit"));
    $("last").textContent = "-"; $("code").textContent = T("아무 키나 눌러 보세요", "Press any key");
    show(); e.currentTarget.blur();
  });
})();
