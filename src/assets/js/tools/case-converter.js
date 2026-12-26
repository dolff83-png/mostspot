(() => {
  "use strict";
  const { $, copy } = window.MS;
  let mode = "upper";

  // 코드용 변환: 공백·기호·camelCase 경계로 단어를 나눔
  const words = (s) =>
    s.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2").split(/[^A-Za-z0-9가-힣]+/).filter(Boolean);
  const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
  const perLine = (s, fn) => s.split("\n").map(fn).join("\n");

  const CONVERT = {
    upper: (s) => s.toUpperCase(),
    lower: (s) => s.toLowerCase(),
    title: (s) => s.toLowerCase().replace(/(^|[\s\-("'“‘])([a-z])/g, (m, a, b) => a + b.toUpperCase()),
    sentence: (s) => s.toLowerCase().replace(/(^\s*|[.!?]\s+|\n\s*)([a-z])/g, (m, a, b) => a + b.toUpperCase()),
    swap: (s) => s.replace(/[A-Za-z]/g, (c) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase())),
    camel: (s) => perLine(s, (l) => words(l).map((w, i) => (i ? cap(w) : w.toLowerCase())).join("")),
    pascal: (s) => perLine(s, (l) => words(l).map(cap).join("")),
    snake: (s) => perLine(s, (l) => words(l).map((w) => w.toLowerCase()).join("_")),
    kebab: (s) => perLine(s, (l) => words(l).map((w) => w.toLowerCase()).join("-")),
  };

  function render() {
    $("out").value = $("in").value ? CONVERT[mode]($("in").value) : "";
    document.querySelectorAll("[data-mode]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mode === mode)));
  }
  $("modes").addEventListener("click", (e) => {
    const b = e.target.closest("[data-mode]");
    if (b) { mode = b.dataset.mode; render(); }
  });
  $("in").addEventListener("input", render);
  $("copy").addEventListener("click", () => copy($("out").value));
  $("use").addEventListener("click", () => { $("in").value = $("out").value; render(); });
  render();
})();
