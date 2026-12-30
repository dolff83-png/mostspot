(() => {
  "use strict";
  const { $, T } = window.MS;
  const N = window.MSNum, P = window.MSPay;
  let tab = "hour";
  const min = P.minWage(new Date().getFullYear());
  const won = (n) => N.show(Math.round(n), 0);

  function put(id, k, v, sub) { $("k-" + id).textContent = k; $("v-" + id).textContent = v; $("s-" + id).textContent = sub; }

  function render() {
    document.querySelectorAll("[data-tab]").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.tab === tab)));
    const hourly = tab === "hour";
    $("wage-label").textContent = hourly ? T("시급", "Hourly wage") : T("월급 (세전)", "Monthly pay (before tax)");
    $("wage").placeholder = hourly ? T("예: 10,700", "e.g. 10,700") : T("예: 2,300,000", "e.g. 2,300,000");
    const w = N.read($("wage").value), h = N.read($("hours").value);
    const L = {
      hol: T("주휴수당 (1주)", "Weekly holiday pay"), week: T("주급", "Weekly pay"), month: T("월급", "Monthly pay"),
      hour: T("환산 시급", "Hourly wage"), base: T("월 기준시간", "Monthly paid hours"),
    };
    const msg = $("msg");
    msg.className = "note";
    if (!(w > 0) || !(h > 0) || h > 168) {
      put("main", hourly ? L.hol : L.hour, "-", ""); put("a", hourly ? L.week : L.hol, "-", ""); put("b", hourly ? L.month : L.base, "-", "");
      $("v-main").dataset.copy = "";
      msg.textContent = h > 168 ? T("1주는 168시간이에요. 근무시간을 확인해 주세요.", "A week has 168 hours. Check the hours you entered.") : T("금액과 1주 근무시간을 입력하세요.", "Enter an amount and weekly hours.");
      return;
    }
    const on = $("holiday").checked;
    const hh = on ? P.holidayHours(h) : 0;
    const mh = P.monthHours(h, on);
    const rate = hourly ? w : w / mh;
    const hs = (n) => T(`${N.show(n, 2)}시간`, `${N.show(n, 2)} hours`);
    if (hourly) {
      put("main", L.hol, won(hh * rate), hh ? T(`${hs(hh)}분`, `${hs(hh)} of pay`) : "");
      put("a", L.week, won((h + hh) * rate), hs(h + hh));
      put("b", L.month, won(mh * rate), T(`월 ${hs(mh)} 기준`, `Based on ${hs(mh)} a month`));
    } else {
      put("main", L.hour, won(rate), T(`월급 ÷ ${hs(mh)}`, `Monthly pay ÷ ${hs(mh)}`));
      put("a", L.hol, won(hh * rate), hh ? T(`월급에 들어 있는 ${hs(hh)}분`, `${hs(hh)}, included in the monthly pay`) : "");
      put("b", L.base, N.show(mh, 0), T("시간", "hours"));
    }
    $("v-main").dataset.copy = String(Math.round(hourly ? hh * rate : rate));
    const notes = [];
    if (h < 15) notes.push(T("1주 15시간 미만이면 법에서 정한 주휴수당이 생기지 않아요.", "Statutory weekly holiday pay does not apply below 15 hours a week."));
    if (h > 40) notes.push(T("40시간을 넘는 시간은 연장근로라서 가산수당을 따로 계산해야 해요.", "Hours over 40 are overtime, so premium pay must be calculated separately."));
    if (rate < min.wage) {
      msg.className = "note msg-over";
      notes.unshift(T(`${min.year}년 최저임금 ${N.show(min.wage)}원보다 낮아요.`, `This is below the ${min.year} minimum wage of ${N.show(min.wage)} won.`));
    } else notes.unshift(T(`${min.year}년 최저임금 ${N.show(min.wage)}원 이상이에요.`, `This meets the ${min.year} minimum wage of ${N.show(min.wage)} won.`));
    msg.textContent = notes.join(" ");
  }

  $("tabs").addEventListener("click", (e) => {
    const b = e.target.closest("[data-tab]");
    if (!b || b.dataset.tab === tab) return;
    tab = b.dataset.tab;
    $("wage").value = "";
    render();
  });
  $("quick").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.h) $("hours").value = b.dataset.h;
    else {
      const h = N.read($("hours").value);
      if (tab === "month" && !(h > 0)) $("hours").value = "40";
      $("wage").value = N.show(tab === "hour" ? min.wage : min.wage * P.monthHours(h > 0 ? h : 40, $("holiday").checked), 0);
    }
    render();
  });
  N.commaInput($("wage"), false);
  ["wage", "hours"].forEach((id) => $(id).addEventListener("input", render));
  $("holiday").addEventListener("change", render);
  render();
})();
