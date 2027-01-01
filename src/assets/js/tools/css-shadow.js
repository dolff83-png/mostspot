(() => {
  "use strict";
  const { $, T, copy } = window.MS;
  // 가로, 세로, 흐림, 퍼짐, 진하기, 색, 안쪽
  const PRESETS = {
    box: [[T("은은하게", "Subtle"), 0, 1, 3, 0, 12, "#14161b"], [T("카드", "Card"), 0, 8, 24, 0, 15, "#14161b"], [T("떠 있는 느낌", "Floating"), 0, 24, 48, -12, 30, "#14161b"], [T("파란 빛", "Blue glow"), 0, 8, 28, 0, 45, "#2457f5"], [T("딱딱한 그림자", "Hard"), 8, 8, 0, 0, 100, "#14161b"], [T("눌린 느낌", "Pressed"), 0, 3, 10, 0, 25, "#14161b", true]],
    text: [[T("은은하게", "Subtle"), 0, 2, 4, 0, 25, "#14161b"], [T("입체", "3D"), 3, 3, 0, 0, 100, "#a5b8ff"], [T("빛나는 글자", "Glow"), 0, 0, 20, 0, 80, "#2457f5"], [T("긴 그림자", "Long"), 10, 14, 6, 0, 20, "#14161b"]],
  };
  const KEYS = ["x", "y", "blur", "spread", "alpha"];
  let type = "box";
  function show() {
    const v = Object.fromEntries(KEYS.map((k) => [k, +$(k).value])), c = $("color").value;
    KEYS.forEach((k) => ($(k + "-v").textContent = v[k] + (k === "alpha" ? "%" : "px")));
    const px = (n) => (n ? n + "px" : "0"), rgb = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)).join(", ");
    const val = `${type === "box" && $("inset").checked ? "inset " : ""}${px(v.x)} ${px(v.y)} ${px(v.blur)}${type === "box" && v.spread ? " " + px(v.spread) : ""} ${v.alpha === 100 ? c.toUpperCase() : `rgba(${rgb}, ${v.alpha / 100})`}`;
    $("demo-box").style.boxShadow = type === "box" ? val : "";
    $("demo-text").style.textShadow = type === "text" ? val : "";
    $("css").value = `${type}-shadow: ${val};`;
  }
  function set(p) {
    KEYS.forEach((k, i) => ($(k).value = p[i + 1]));
    $("color").value = p[6];
    $("inset").checked = !!p[7];
    show();
  }
  function setType(t) {
    type = t;
    $("modes").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.type === t)));
    $("demo-box").hidden = $("spread-row").hidden = $("inset-wrap").hidden = t !== "box";
    $("demo-text").hidden = t !== "text";
    $("presets").replaceChildren(...PRESETS[t].map((p) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "btn"; b.textContent = p[0];
      b.addEventListener("click", () => set(p));
      return b;
    }));
    set(PRESETS[t][t === "box" ? 1 : 0]);
  }
  $("modes").addEventListener("click", (e) => { const b = e.target.closest("[data-type]"); if (b && b.dataset.type !== type) setType(b.dataset.type); });
  [...KEYS, "color", "inset"].forEach((k) => $(k).addEventListener("input", show));
  $("copy").addEventListener("click", () => copy($("css").value));
  setType("box");
})();
