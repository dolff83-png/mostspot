(() => {
  "use strict";
  const { $, T, store } = window.MS;
  const ROUNDS = 5;
  const area = $("area");
  let state = "idle", timer = null, goAt = 0, times = [];

  const set = (s, big, small) => { state = s; area.dataset.s = s; $("big").textContent = big; $("small").textContent = small; };
  const showRecord = () => { const r = store.get("reaction-best"); $("record").textContent = r ? r : "-"; };

  function wait() {
    set("wait", T("기다리세요…", "Wait…"), T("초록색으로 바뀌면 누르세요", "Press when it turns green"));
    timer = setTimeout(() => {
      set("go", T("지금 누르세요!", "Press now!"), "");
      goAt = performance.now();
    }, 1500 + Math.random() * 3000);
  }

  function update() {
    $("rounds").textContent = T("기록: ", "Times: ") + (times.length ? times.map((t) => t + "ms").join(" · ") : "-");
    $("avg").textContent = times.length ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : "-";
    $("best").textContent = times.length ? Math.min(...times) : "-";
  }

  function press(e) {
    if (e) e.preventDefault();
    if (state === "idle" || state === "result" || state === "early") {
      if (state === "result") { times = []; update(); }
      return wait();
    }
    if (state === "wait") {
      clearTimeout(timer);
      return set("early", T("너무 빨라요!", "Too soon!"), T("초록색이 된 다음 눌러야 해요. 눌러서 이번 회를 다시 하세요", "Wait until it turns green. Press to repeat this round"));
    }
    if (state === "go") {
      const ms = Math.round(performance.now() - goAt);
      times.push(ms);
      update();
      const best = store.get("reaction-best");
      if (!best || ms < best) { store.set("reaction-best", ms); showRecord(); }
      if (times.length >= ROUNDS) {
        const avg = Math.round(times.reduce((a, b) => a + b, 0) / times.length);
        return set("result", T(`평균 ${avg}ms`, `Average ${avg}ms`), T("눌러서 다시 하기", "Press to try again"));
      }
      set("idle", `${ms}ms`, `${times.length} / ${ROUNDS}${T("회 · 눌러서 다음 회", " · Press for the next round")}`);
    }
  }

  // 터치 기기는 pointerdown 으로 바로 반응 (click 지연 없음)
  area.addEventListener("pointerdown", (e) => { if (e.button === 0 || e.pointerType !== "mouse") press(e); });
  area.addEventListener("keydown", (e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) press(e); });
  area.addEventListener("click", (e) => e.preventDefault());
  $("reset").addEventListener("click", () => {
    store.remove("reaction-best"); times = []; clearTimeout(timer);
    set("idle", T("눌러서 시작", "Press to start"), T("화면이 초록색으로 바뀌면 최대한 빨리 누르세요 · 5회 측정", "Press as fast as you can when it turns green · 5 rounds"));
    update(); showRecord();
  });
  showRecord();
})();
