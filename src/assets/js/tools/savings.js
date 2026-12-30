(() => {
  "use strict";
  const { $, T } = window.MS;
  const N = window.MSNum;
  const s = { tab: "monthly", kind: "simple", tax: "normal" };

  // 세전 이자. 적금은 첫 회차가 n개월, 마지막 회차가 1개월 동안 이자를 받음
  function interest(a, rate, n) {
    const i = rate / 100 / 12;
    if (s.tab === "lump") return s.kind === "simple" ? a * i * n : a * (Math.pow(1 + i, n) - 1);
    if (s.kind === "simple") return (a * i * n * (n + 1)) / 2;
    let sum = 0;
    for (let k = 1; k <= n; k++) sum += a * (Math.pow(1 + i, k) - 1);
    return sum;
  }

  function render() {
    for (const [attr, key, on] of [["tab", "tab", "aria-selected"], ["kind", "kind", "aria-pressed"], ["tax", "tax", "aria-pressed"]])
      document.querySelectorAll(`button[data-${attr}]`).forEach((b) => b.setAttribute(on, String(b.dataset[attr] === s[key])));
    const monthly = s.tab === "monthly";
    $("amount-label").textContent = monthly ? T("매달 넣는 금액", "Monthly deposit") : T("맡기는 금액", "Deposit amount");
    $("amount").placeholder = monthly ? T("예: 500,000", "e.g. 500,000") : T("예: 10,000,000", "e.g. 10,000,000");
    $("custom-wrap").style.display = s.tax === "custom" ? "" : "none";
    const a = Math.round(N.read($("amount").value)), rate = N.read($("rate").value), n = N.read($("months").value);
    const taxRate = s.tax === "normal" ? 15.4 : s.tax === "free" ? 0 : N.read($("custom").value);
    const msg = $("msg");
    msg.className = "note";
    const stop = (text, over) => {
      ["v-total", "v-net", "r-principal", "r-interest", "r-tax"].forEach((id) => ($(id).textContent = "-"));
      $("s-total").textContent = $("s-net").textContent = "";
      $("v-total").dataset.copy = "";
      msg.textContent = text;
      if (over) msg.className = "note msg-over";
    };
    if (!(a > 0) || !(rate >= 0) || !(n > 0)) return stop(T("금액, 이자율, 기간을 입력하세요.", "Enter an amount, interest rate and term."));
    if (rate > 100) return stop(T("이자율을 확인해 주세요.", "Check the interest rate."), true);
    if (!Number.isInteger(n) || n > 600) return stop(T("기간은 1~600개월 사이의 정수로 입력하세요.", "Enter a whole number of months from 1 to 600."), true);
    if (!(taxRate >= 0 && taxRate <= 100)) return stop(T("세율을 0~100 사이로 입력하세요.", "Enter a tax rate from 0 to 100."));
    const won = (x) => N.show(x, 0) + T("원", " won");
    const principal = monthly ? a * n : a;
    const gross = Math.floor(interest(a, rate, n) + 1e-6);
    const tax = Math.floor((gross * taxRate) / 100 + 1e-6);
    const net = gross - tax;
    $("v-total").textContent = N.show(principal + net, 0);
    $("v-total").dataset.copy = String(principal + net);
    $("s-total").textContent = N.won(principal + net);
    $("v-net").textContent = N.show(net, 0);
    $("s-net").textContent = T(`원금의 ${N.show((net / principal) * 100, 2)}%`, `${N.show((net / principal) * 100, 2)}% of what you put in`);
    $("r-principal").textContent = won(principal);
    $("r-interest").textContent = won(gross);
    $("r-tax").textContent = won(tax);
    msg.textContent = monthly && n > 1 && rate > 0
      ? T(`나중에 넣은 돈은 이자가 붙는 기간이 짧아서, 세전 이자는 원금의 ${N.show((gross / principal) * 100, 2)}%예요.`, `Later deposits earn interest for less time, so interest before tax is ${N.show((gross / principal) * 100, 2)}% of what you put in.`)
      : "";
  }

  const pick = (box, attr) => $(box).addEventListener("click", (e) => { const b = e.target.closest(`[data-${attr}]`); if (b) { s[attr] = b.dataset[attr]; render(); } });
  pick("tabs", "tab"); pick("kind", "kind"); pick("tax", "tax");
  N.commaInput($("amount"), false);
  ["amount", "rate", "months", "custom"].forEach((id) => $(id).addEventListener("input", render));
  render();
})();
