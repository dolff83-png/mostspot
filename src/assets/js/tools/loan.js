(() => {
  "use strict";
  const { $, T } = window.MS;
  const N = window.MSNum;
  const NAMES = { annuity: T("원리금균등", "Equal payments"), principal: T("원금균등", "Equal principal"), bullet: T("만기일시", "Interest only") };
  let method = "annuity", all = false;

  // 월별 상환 내역. 이자는 원 미만을 버리고, 마지막 회차에 남은 원금을 모두 갚음
  function schedule(kind, amount, rate, months, grace) {
    const i = rate / 100 / 12;
    const g = kind === "bullet" ? months - 1 : grace;
    const n = months - g;
    const pay = i === 0 ? amount / n : (amount * i) / (1 - Math.pow(1 + i, -n));
    const rows = [];
    let left = amount;
    for (let k = 1; k <= months; k++) {
      const interest = Math.floor(left * i + 1e-6);
      let principal = 0;
      if (k === months) principal = left;
      else if (k > g) principal = Math.min(left, kind === "principal" ? Math.floor(amount / n) : Math.max(0, Math.round(pay) - interest));
      left -= principal;
      rows.push({ k, interest, principal, pay: interest + principal, left });
    }
    return { rows, first: rows[g].pay, interest: rows.reduce((a, r) => a + r.interest, 0) };
  }

  function render() {
    document.querySelectorAll("[data-method]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.method === method)));
    const bullet = method === "bullet";
    $("grace-wrap").style.display = bullet ? "none" : "";
    const amount = Math.round(N.read($("amount").value)), rate = N.read($("rate").value), months = N.read($("months").value);
    const grace = bullet ? 0 : N.read($("grace").value) || 0; // 만기일시에는 거치 기간 입력란이 없음
    const msg = $("msg");
    msg.className = "note";
    const stop = (text, over) => {
      ["pay", "int", "sum"].forEach((k) => { $("v-" + k).textContent = "-"; $("s-" + k).textContent = ""; });
      $("v-pay").dataset.copy = "";
      $("more").hidden = true;
      msg.textContent = text;
      if (over) msg.className = "note msg-over";
    };
    if (!(amount > 0) || !(rate >= 0) || !(months > 0)) return stop(T("대출 금액, 이자율, 기간을 입력하세요.", "Enter the loan amount, interest rate and term."));
    if (rate > 100) return stop(T("이자율을 확인해 주세요.", "Check the interest rate."), true);
    if (!Number.isInteger(months) || months > 600) return stop(T("기간은 1~600개월 사이의 정수로 입력하세요.", "Enter a whole number of months from 1 to 600."), true);
    if (!bullet && (!Number.isInteger(grace) || grace < 0 || grace >= months)) return stop(T("거치 기간은 대출 기간보다 짧아야 해요.", "The interest-only period must be shorter than the term."), true);

    const won = (n) => N.show(n, 0);
    const res = Object.fromEntries(Object.keys(NAMES).map((k) => [k, schedule(k, amount, rate, months, grace)]));
    const r = res[method], last = r.rows[months - 1];
    const main = bullet ? r.rows[0].interest : r.first;
    $("k-pay").textContent = bullet ? T("매달 내는 이자", "Monthly interest") : grace ? T("거치 후 첫 상환금", "First payment after interest-only") : method === "principal" ? T("첫 달 상환금", "First payment") : T("월 상환금", "Monthly payment");
    $("v-pay").textContent = won(main);
    $("v-pay").dataset.copy = String(main);
    $("s-pay").textContent = bullet ? T(`마지막 달에 원금 ${N.won(amount)} 상환`, `Principal of ${N.won(amount)} due in the last month`)
      : grace ? T(`거치 기간에는 매달 이자 ${won(r.rows[0].interest)}원`, `${won(r.rows[0].interest)} won a month until then`)
      : method === "principal" ? T(`매달 줄어 마지막 달 ${won(last.pay)}원`, `Falls each month to ${won(last.pay)} won`) : N.won(main);
    $("v-int").textContent = won(r.interest);
    $("s-int").textContent = T(`원금의 ${N.show((r.interest / amount) * 100, 1)}%`, `${N.show((r.interest / amount) * 100, 1)}% of the principal`);
    $("v-sum").textContent = won(amount + r.interest);
    $("s-sum").textContent = N.won(amount + r.interest);
    msg.textContent = "";
    $("cmp").innerHTML = Object.keys(NAMES).map((k) => {
      const x = res[k], name = k === method ? `<b>${NAMES[k]}</b>` : NAMES[k];
      return `<tr><td>${name}</td><td class="num">${won(x.rows[0].pay)}</td><td class="num">${won(x.rows[months - 1].pay)}</td><td class="num">${won(x.interest)}</td></tr>`;
    }).join("");
    $("body").innerHTML = (all ? r.rows : r.rows.slice(0, 12)).map((x) => `<tr><td>${x.k}</td><td class="num">${won(x.pay)}</td><td class="num">${won(x.principal)}</td><td class="num">${won(x.interest)}</td><td class="num">${won(x.left)}</td></tr>`).join("");
    $("all").hidden = months <= 12;
    $("all").style.display = months <= 12 ? "none" : "";
    $("all").textContent = all ? T("12개월만 보기", "Show 12 months") : T(`전체 ${months}개월 보기`, `Show all ${months} months`);
    $("more").hidden = false;
  }

  $("method").addEventListener("click", (e) => { const b = e.target.closest("[data-method]"); if (b) { method = b.dataset.method; render(); } });
  $("quick").addEventListener("click", (e) => { const b = e.target.closest("[data-m]"); if (b) { $("months").value = b.dataset.m; render(); } });
  $("all").addEventListener("click", () => { all = !all; render(); });
  N.commaInput($("amount"), false);
  ["amount", "rate", "months", "grace"].forEach((id) => $(id).addEventListener("input", render));
  render();
})();
