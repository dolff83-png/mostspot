(() => {
  "use strict";
  const { $, T, copy } = window.MS;
  const { shuffle, roster } = window.MSRand;
  const s = { mode: "cards", total: 10, wins: 1, pick: 1 };
  ["total", "wins", "pick"].forEach((k) => ($(k).value = s[k]));
  const num = (id, min, max) => Math.max(min, Math.min(max, Math.floor(+$(id).value) || min));

  /* 제비: 섞을 때 어느 것이 당첨인지 이미 정해짐 */
  let lots = [], opened = 0, found = 0;
  function state() {
    const rest = lots.length - opened, win = lots.filter(Boolean).length - found;
    $("left").textContent = rest ? T(`남은 제비 ${rest}개 · 남은 당첨 ${win}개`, `${rest} left · ${win} winning`) : T("모두 펼쳤어요", "All opened");
    $("open").disabled = !rest;
  }
  function flip(b, i) {
    if (b.classList.contains("open")) return;
    b.classList.add("open", lots[i] ? "win" : "lose");
    b.textContent = lots[i] ? T("당첨", "Win") : T("꽝", "No");
    b.setAttribute("aria-label", T(`${i + 1}번 제비: ${b.textContent}`, `Lot ${i + 1}: ${b.textContent}`));
    opened++; if (lots[i]) found++;
    state();
  }
  function deal() {
    s.total = num("total", 2, 100); s.wins = num("wins", 1, s.total - 1);
    $("total").value = s.total; $("wins").value = s.wins;
    lots = shuffle(Array.from({ length: s.total }, (_, i) => i < s.wins)); opened = found = 0;
    $("cards").replaceChildren(...lots.map((_, i) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "lot"; b.textContent = i + 1;
      b.setAttribute("aria-label", T(`${i + 1}번 제비 뽑기`, `Draw lot ${i + 1}`));
      b.addEventListener("click", () => flip(b, i));
      return b;
    }));
    state();
  }
  $("deal").addEventListener("click", deal);
  ["total", "wins"].forEach((k) => $(k).addEventListener("change", deal));
  $("open").addEventListener("click", () => [...$("cards").children].forEach(flip));

  /* 명단 */
  const names = roster();
  let log = []; // 뽑힌 이름
  const tag = (name) => { const e = document.createElement("span"); e.textContent = name; return e; };
  // 이미 뽑힌 이름을 한 번씩만 뺌 (동명이인은 남은 사람이 계속 뽑힐 수 있게)
  function remaining() {
    const used = [...log];
    return names().filter((n) => { const k = used.indexOf(n); if (k < 0) return true; used.splice(k, 1); return false; });
  }
  $("draw").addEventListener("click", () => {
    s.pick = num("pick", 1, 500); $("pick").value = s.pick;
    const pool = $("once").checked ? remaining() : names();
    if (!pool.length) { $("now").replaceChildren(); $("msg").textContent = names().length ? T("모두 뽑혔어요. 기록을 지우면 다시 뽑을 수 있어요", "Everyone has been drawn. Clear the record to start again") : T("명단을 먼저 입력하세요", "Enter the names first"); return; }
    const got = shuffle(pool).slice(0, s.pick);
    log.push(...got);
    $("msg").textContent = got.length < s.pick ? T(`남은 사람이 ${got.length}명뿐이라 모두 뽑았어요`, `Only ${got.length} left, so all were drawn`) : "";
    $("now").replaceChildren(...got.map(tag));
    $("log").replaceChildren(...log.map((n) => { const li = document.createElement("li"); li.textContent = n; return li; }));
    $("log-box").hidden = $("copy").hidden = false;
  });
  $("reset").addEventListener("click", () => { log = []; $("now").replaceChildren(); $("log").replaceChildren(); $("msg").textContent = ""; $("log-box").hidden = $("copy").hidden = true; });
  $("copy").addEventListener("click", () => copy(log.map((n, i) => `${i + 1}. ${n}`).join("\n")));

  function mode(m) {
    s.mode = m;
    document.querySelectorAll("[data-mode]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mode === m)));
    document.querySelectorAll("[data-for]").forEach((x) => (x.hidden = x.dataset.for !== m));
  }
  $("modes").addEventListener("click", (e) => { const b = e.target.closest("[data-mode]"); if (b) mode(b.dataset.mode); });
  deal();
  mode(s.mode);
})();
