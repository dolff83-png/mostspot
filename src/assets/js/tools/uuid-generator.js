(() => {
  "use strict";
  const { $, copy } = window.MS;
  let ver = 4, list = [];
  function uuid(now) {
    const b = crypto.getRandomValues(new Uint8Array(16));
    if (ver === 7) for (let i = 0; i < 6; i++) b[i] = Math.floor(now / 2 ** (8 * (5 - i))) % 256; // 앞 48비트: 밀리초 시각
    b[6] = (b[6] & 15) | (ver << 4);
    b[8] = (b[8] & 63) | 128;
    const h = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
    return [h.slice(0, 8), h.slice(8, 12), h.slice(12, 16), h.slice(16, 20), h.slice(20)].join("-");
  }
  const count = () => Math.min(1000, Math.max(1, Math.floor(+$("count").value) || 1));
  function show() {
    $("out").value = list.map((u) => { if ($("nohy").checked) u = u.replace(/-/g, ""); return $("upper").checked ? u.toUpperCase() : u; }).join("\n");
  }
  function make() {
    const now = Date.now();
    list = Array.from({ length: count() }, () => uuid(now));
    if (ver === 7) list.sort(); // 같은 순간에 만든 것도 위에서 아래로 커지게
    show();
  }
  $("modes").addEventListener("click", (e) => {
    const b = e.target.closest("[data-ver]");
    if (!b) return;
    ver = +b.dataset.ver;
    $("modes").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    make();
  });
  $("count").addEventListener("input", () => { if ($("count").value) make(); });
  $("count").addEventListener("change", () => { $("count").value = count(); make(); });
  $("upper").addEventListener("change", show);
  $("nohy").addEventListener("change", show);
  $("again").addEventListener("click", make);
  $("copy").addEventListener("click", () => copy($("out").value));
  make();
})();
