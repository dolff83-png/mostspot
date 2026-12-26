(() => {
  "use strict";
  const { $, store } = window.MS;
  const ROUNDS = 5;
  const area = $("area");
  let state = "idle", timer = null, goAt = 0, times = [];

  const set = (s, big, small) => { state = s; area.dataset.s = s; $("big").textContent = big; $("small").textContent = small; };
  const showRecord = () => { const r = store.get("reaction-best"); $("record").textContent = r ? r : "-"; };

  function wait() {
    set("wait", "기다리세요…", "초록색으로 바뀌면 누르세요");
    timer = setTimeout(() => {
      set("go", "지금 누르세요!", "");
      goAt = performance.now();
    }, 1500 + Math.random() * 3000);
  }

  function update() {
    $("rounds").textContent = times.length ? `기록: ${times.map((t) => t + "ms").join(" · ")}` : "기록: -";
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
      return set("early", "너무 빨라요!", "초록색이 된 다음 눌러야 해요. 눌러서 이번 회를 다시 하세요");
    }
    if (state === "go") {
      const ms = Math.round(performance.now() - goAt);
      times.push(ms);
      update();
      const best = store.get("reaction-best");
      if (!best || ms < best) { store.set("reaction-best", ms); showRecord(); }
      if (times.length >= ROUNDS) {
        const avg = Math.round(times.reduce((a, b) => a + b, 0) / times.length);
        return set("result", `평균 ${avg}ms`, "눌러서 다시 하기");
      }
      set("idle", `${ms}ms`, `${times.length} / ${ROUNDS}회 · 눌러서 다음 회`);
    }
  }

  // 터치 기기는 pointerdown 으로 바로 반응 (click 지연 없음)
  area.addEventListener("pointerdown", (e) => { if (e.button === 0 || e.pointerType !== "mouse") press(e); });
  area.addEventListener("keydown", (e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) press(e); });
  area.addEventListener("click", (e) => e.preventDefault());
  $("reset").addEventListener("click", () => {
    store.remove("reaction-best"); times = []; clearTimeout(timer);
    set("idle", "눌러서 시작", "화면이 초록색으로 바뀌면 최대한 빨리 누르세요 · 5회 측정");
    update(); showRecord();
  });
  showRecord();
})();
