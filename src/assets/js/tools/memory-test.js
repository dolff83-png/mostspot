(() => {
  "use strict";
  const { $, T } = window.MS;
  const X = window.MSTest;
  let mode = "num", run = 0, level = 0, answer = "", seq = [], pos = 0, turn = false;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const unit = (n) => (mode === "num" ? T(`${n}자리`, `${n} digits`) : T(`${n}개`, `${n} steps`));
  const showBest = () => { const b = X.best("memory-" + mode); $("record").textContent = b ? unit(b) : "-"; };
  const say = (t) => { $("msg").textContent = t; };
  const cells = Array.from({ length: 9 }, (_, i) => {
    const b = document.createElement("button");
    b.type = "button"; b.setAttribute("aria-label", T(`${i + 1}번 칸`, `Square ${i + 1}`));
    b.addEventListener("pointerdown", (e) => { if (e.button === 0) { e.preventDefault(); tap(i); } });
    b.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && !e.repeat) { e.preventDefault(); tap(i); } });
    $("pane-seq").append(b);
    return b;
  });
  function ready() {
    run++; turn = false;
    $("pane-num").hidden = mode !== "num"; $("pane-seq").hidden = mode !== "seq";
    $("form").hidden = true; $("num").hidden = false; $("num").textContent = "?";
    cells.forEach((c) => (c.className = ""));
    $("start").hidden = false; $("start").textContent = T("시작", "Start");
    $("level").textContent = "-";
    say(mode === "num" ? T("잠깐 나오는 숫자를 외웠다가 그대로 입력하세요", "Remember the number, then type it") : T("불이 켜지는 순서를 외웠다가 그대로 누르세요", "Watch the squares light up, then press them in the same order"));
    showBest();
  }
  function over(text, got) {
    turn = false; run++;
    const top = X.record("memory-" + mode, got);
    say(text + " " + (got ? T(`기록은 ${unit(got)}예요.`, `You reached ${unit(got)}.`) : "") + (top ? T(" 최고 기록이에요!", " New personal best!") : ""));
    $("start").hidden = false; $("start").textContent = T("다시 하기", "Try again");
    showBest();
  }
  async function number() {
    const my = run;
    answer = String(1 + Math.floor(Math.random() * 9));
    while (answer.length < level) { const d = Math.floor(Math.random() * 10); if (+answer[answer.length - 1] !== d) answer += d; }
    $("level").textContent = unit(level);
    $("form").hidden = true; $("num").hidden = false; $("num").textContent = answer;
    say(T("외우세요", "Remember this"));
    await wait(1000 + level * 450);
    if (my !== run) return;
    $("num").hidden = true; $("form").hidden = false;
    $("in").value = ""; $("in").focus({ preventScroll: true });
    say(T("방금 본 숫자는?", "What was the number?"));
    turn = true;
  }
  $("form").addEventListener("submit", (e) => {
    e.preventDefault();
    const v = $("in").value.replace(/\s/g, "");
    if (!turn || !v) return;
    turn = false;
    if (v === answer) { level++; number(); return; }
    $("form").hidden = true; $("num").hidden = false; $("num").textContent = answer;
    over(T(`정답은 위의 숫자예요. 입력한 숫자는 ${v}.`, `The correct number is shown. You typed ${v}.`), level - 1 >= 3 ? level - 1 : 0);
  });
  async function sequence() {
    const my = run;
    let n;
    do n = Math.floor(Math.random() * 9); while (n === seq[seq.length - 1]);
    seq.push(n);
    $("level").textContent = unit(seq.length);
    say(T("잘 보세요", "Watch closely"));
    turn = false;
    await wait(700);
    for (const i of seq) {
      if (my !== run) return;
      cells[i].className = "on";
      await wait(420);
      cells[i].className = "";
      await wait(160);
    }
    if (my !== run) return;
    pos = 0; turn = true;
    say(T("같은 순서로 누르세요", "Press them in the same order"));
  }
  async function tap(i) {
    if (!turn) return;
    if (i !== seq[pos]) {
      cells.forEach((c) => (c.className = "")); cells[i].className = "bad"; cells[seq[pos]].className = "on";
      return over(T("순서가 달라요. 파란 칸이 정답이에요.", "Wrong square. The blue one was next."), seq.length - 1);
    }
    cells[i].className = "on";
    const now = run;
    setTimeout(() => { if (now === run) cells[i].className = ""; }, 150);
    if (++pos === seq.length) { turn = false; const my = run; await wait(350); if (my === run) sequence(); }
  }
  $("start").addEventListener("click", () => {
    ready();
    $("start").hidden = true;
    if (mode === "num") { level = 3; number(); } else { seq = []; sequence(); }
  });
  X.seg($("modes"), "mode", (v) => { mode = v; ready(); });
  $("reset").addEventListener("click", () => { X.forget("memory-"); showBest(); });
  ready();
})();
