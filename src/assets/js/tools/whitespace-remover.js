(() => {
  "use strict";
  const { $, T, fmt, copy } = window.MS;
  const boxes = [...document.querySelectorAll("#opts input")];

  function clean(s, o) {
    s = s.replace(/\r\n?/g, "\n");
    if (o.invisible) s = s.replace(/[  -   　]/g, " ").replace(/[​-‍⁠﻿]/g, "");
    if (o.collapse) s = s.replace(/[ \t]+/g, " ");
    if (o.trim) s = s.split("\n").map((l) => l.trim()).join("\n").trim();
    if (o.joinPara) s = s.split(/\n[ \t]*\n+/).map((p) => p.replace(/\s*\n\s*/g, " ").trim()).filter(Boolean).join("\n\n");
    if (o.blank) s = s.split("\n").filter((l) => l.trim()).join("\n");
    if (o.oneline) s = s.replace(/\s*\n\s*/g, " ").trim();
    if (o.nospace) s = s.replace(/\s+/g, "");
    return s;
  }

  function render() {
    const o = Object.fromEntries(boxes.map((b) => [b.value, b.checked]));
    const src = $("in").value;
    const res = src ? clean(src, o) : "";
    $("out").value = res;
    const d = src.length - res.length;
    $("diff").textContent = !src ? "" : T(`${fmt(src.length)}자 → ${fmt(res.length)}자${d > 0 ? ` (${fmt(d)}자 줄었어요)` : ""}`,
      `${fmt(src.length)} → ${fmt(res.length)} characters${d > 0 ? ` (${fmt(d)} fewer)` : ""}`);
  }
  boxes.forEach((b) => b.addEventListener("change", render));
  $("in").addEventListener("input", render);
  $("copy").addEventListener("click", () => copy($("out").value));
  render();
})();
