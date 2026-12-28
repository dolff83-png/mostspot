(() => {
  "use strict";
  const { $, T, store } = window.MS;
  const N = window.MSNum;
  const s = Object.assign({ mode: "supply", round: "floor" }, store.get("vat", {}));
  // 부동소수점 오차(1234.4999999) 때문에 잘못 버려지지 않도록 아주 작은 값을 보정
  const R = { floor: (x) => Math.floor(x + 1e-9), round: (x) => Math.round(x), ceil: (x) => Math.ceil(x - 1e-9) };

  function render() {
    document.querySelectorAll("[data-mode]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mode === s.mode)));
    document.querySelectorAll("[data-round]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.round === s.round)));
    $("amount-label").textContent = s.mode === "supply" ? T("공급가액", "Supply value") : T("합계금액", "Total");
    const a = Math.round(N.read($("amount").value));
    const set = (id, v) => {
      $("v-" + id).textContent = Number.isFinite(v) ? N.show(v) : "-";
      $("v-" + id).dataset.copy = Number.isFinite(v) ? String(v) : "";
      $("w-" + id).textContent = Number.isFinite(v) ? N.won(v) : "";
    };
    if (!Number.isFinite(a)) return ["supply", "vat", "total"].forEach((k) => set(k, NaN));
    let supply, vat, total;
    if (s.mode === "supply") { supply = a; vat = R[s.round](a / 10); total = supply + vat; }
    else { total = a; vat = R[s.round](a / 11); supply = total - vat; }
    set("supply", supply); set("vat", vat); set("total", total);
  }

  $("mode").addEventListener("click", (e) => { const b = e.target.closest("[data-mode]"); if (b) { s.mode = b.dataset.mode; store.set("vat", s); render(); } });
  $("round").addEventListener("click", (e) => { const b = e.target.closest("[data-round]"); if (b) { s.round = b.dataset.round; store.set("vat", s); render(); } });
  N.commaInput($("amount"), false);
  $("amount").addEventListener("input", render);
  render();
})();
