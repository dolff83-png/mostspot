(() => {
  "use strict";
  const { $, T } = window.MS;
  const N = window.MSNum, P = window.MSPay;
  const s = { mode: "year", year: 2027 };
  const num = (id) => { const v = N.read($(id).value); return Number.isFinite(v) ? Math.max(0, v) : NaN; };

  $("family").innerHTML = Array.from({ length: 11 }, (_, i) => `<option value="${i + 1}">${i + 1}${T("명", "")}</option>`).join("");
  function fillKids() {
    const max = Number($("family").value) - 1;
    const now = Math.min(Number($("kids").value) || 0, max);
    $("kids").innerHTML = Array.from({ length: max + 1 }, (_, i) => `<option value="${i}">${i}${T("명", "")}</option>`).join("");
    $("kids").value = String(now);
  }

  function render() {
    document.querySelectorAll("[data-mode]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mode === s.mode)));
    document.querySelectorAll("[data-year]").forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.year) === s.year)));
    const yearly = s.mode === "year";
    $("amount-label").textContent = yearly ? T("연봉 (세전)", "Annual salary (before tax)") : T("월급 (세전)", "Monthly pay (before tax)");
    $("amount").placeholder = yearly ? T("예: 40,000,000", "e.g. 40,000,000") : T("예: 3,000,000", "e.g. 3,000,000");
    $("sev-wrap").hidden = !yearly;
    $("sev-wrap").style.display = yearly ? "" : "none";
    const a = num("amount");
    const ids = ["pension", "health", "care", "employ", "tax", "local"];
    if (!(a > 0)) {
      ["v-net", "v-total", "v-year", "r-gross", ...ids.map((k) => "r-" + k)].forEach((id) => ($(id).textContent = "-"));
      ["w-net", "w-total", "w-year"].forEach((id) => ($(id).textContent = ""));
      $("v-net").dataset.copy = "";
      return;
    }
    const gross = Math.floor(yearly ? a / ($("sev").checked ? 13 : 12) : a);
    const free = Math.min(num("free") || 0, gross);
    const r = P.net({ gross, free, family: Number($("family").value), kids: Number($("kids").value), year: s.year });
    const won = (n) => N.show(n, 0) + T("원", " won");
    $("v-net").textContent = N.show(r.net, 0);
    $("v-net").dataset.copy = String(r.net);
    $("w-net").textContent = N.won(r.net);
    $("v-total").textContent = N.show(r.total, 0);
    $("w-total").textContent = T(`세전 월급의 ${N.show((r.total / gross) * 100, 1)}%`, `${N.show((r.total / gross) * 100, 1)}% of gross pay`);
    $("v-year").textContent = N.show(r.net * 12, 0);
    $("w-year").textContent = N.won(r.net * 12);
    $("r-gross").textContent = won(gross);
    ids.forEach((k) => ($("r-" + k).textContent = won(r[k])));
  }

  $("mode").addEventListener("click", (e) => {
    const b = e.target.closest("[data-mode]");
    if (!b || b.dataset.mode === s.mode) return;
    s.mode = b.dataset.mode;
    const a = num("amount"); // 연봉 ↔ 월급을 바꾸면 입력한 금액도 같이 환산
    if (a > 0) $("amount").value = N.show(Math.round(s.mode === "month" ? a / ($("sev").checked ? 13 : 12) : a * ($("sev").checked ? 13 : 12)), 0);
    render();
  });
  $("year").addEventListener("click", (e) => { const b = e.target.closest("[data-year]"); if (b) { s.year = Number(b.dataset.year); render(); } });
  $("quick").addEventListener("click", (e) => {
    const b = e.target.closest("[data-add]");
    if (!b) return;
    const add = Number(b.dataset.add);
    $("amount").value = add ? N.show((num("amount") || 0) + add, 0) : "";
    render();
  });
  ["amount", "free"].forEach((id) => { N.commaInput($(id), false); $(id).addEventListener("input", render); });
  $("family").addEventListener("change", () => { fillKids(); render(); });
  ["kids", "sev"].forEach((id) => $(id).addEventListener("change", render));
  fillKids();
  render();
})();
