/* 테스트 도구 공통: 최고 기록(이 브라우저에만), 버튼 묶음, 연타 측정, 마이크·카메라 열기 */
(() => {
  "use strict";
  const { $, T, store, fmt } = window.MS;
  const X = {
    best: (key) => store.get("best", {})[key],
    // 더 좋은 기록이면 저장하고 true. up: 클수록 좋은 기록
    record(key, v, up = true) {
      const all = store.get("best", {}), old = all[key];
      if (!(v > 0) || (old !== undefined && (up ? v <= old : v >= old))) return false;
      all[key] = v;
      store.set("best", all);
      return true;
    },
    // 이 도구의 기록만 지움
    forget(prefix) {
      const all = store.get("best", {});
      for (const k of Object.keys(all)) if (k.startsWith(prefix)) delete all[k];
      if (Object.keys(all).length) store.set("best", all); else store.remove("best");
    },
    seg(box, attr, fn) {
      box.addEventListener("click", (e) => {
        const b = e.target.closest("button");
        if (!b) return;
        box.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        fn(b.dataset[attr]);
      });
    },
    rows(el, list) {
      el.replaceChildren(...list.map(([k, v]) => { const r = document.createElement("div"), a = document.createElement("span"), o = document.createElement("output"); r.className = "kv"; a.textContent = k; o.textContent = v; r.append(a, o); return r; }));
    },

    // 정해진 시간 동안 누른 횟수 (클릭, 스페이스바)
    rate({ name, sec, space }) {
      const area = $("area"), idle = space ? T("스페이스바를 누르면 시작", "Press the space bar to start") : T("눌러서 시작", "Click to start");
      let state = "idle", n = 0, t0 = 0, tick = 0, timer = 0;
      const key = () => `${name}-${sec}`;
      const set = (s, big, small) => { state = s; area.dataset.s = s === "lock" ? "result" : s; $("big").textContent = big; $("small").textContent = small; };
      const showBest = () => { $("record").textContent = X.best(key()) ? fmt(X.best(key()), 2) : "-"; };
      const nums = (el) => { $("count").textContent = fmt(n); $("cps").textContent = el > 0 ? (n / el).toFixed(2) : "-"; };
      function ready() {
        clearInterval(tick); clearTimeout(timer);
        n = 0; nums(0);
        $("left").textContent = sec;
        set("idle", idle, T(`첫 번째부터 ${sec}초 동안 세요`, `Counts for ${sec} ${sec === 1 ? "second" : "seconds"} from the first press`));
        showBest();
      }
      function end() {
        clearInterval(tick);
        nums(sec);
        $("left").textContent = 0;
        const top = X.record(key(), Math.round((n / sec) * 100) / 100);
        set("lock", T(`초당 ${(n / sec).toFixed(2)}회`, `${(n / sec).toFixed(2)} per second`), top ? T("최고 기록이에요!", "New personal best!") : T(`${sec}초 동안 ${n}회`, `${n} in ${sec} seconds`));
        showBest();
        // 누르던 손이 바로 다시 시작하지 않게 잠깐 쉼
        timer = setTimeout(() => { state = "result"; $("small").textContent += " · " + (space ? T("스페이스바로 다시 하기", "press space to try again") : T("눌러서 다시 하기", "click to try again")); }, 1500);
      }
      function press() {
        if (state === "lock") return;
        if (state === "result") return ready();
        if (state === "idle") {
          t0 = performance.now();
          n = 1;
          $("count").textContent = 1;
          set("run", "1", space ? T("계속 누르세요!", "Keep pressing!") : T("계속 클릭하세요!", "Keep clicking!"));
          timer = setTimeout(end, sec * 1000);
          tick = setInterval(() => { const el = (performance.now() - t0) / 1000; $("left").textContent = Math.max(0, sec - el).toFixed(1); nums(Math.max(el, 0.5)); }, 100);
        } else if (performance.now() - t0 < sec * 1000) { n++; $("big").textContent = n; $("count").textContent = fmt(n); }
      }
      area.addEventListener("pointerdown", (e) => { if (e.button === 0) { e.preventDefault(); press(); } });
      area.addEventListener("contextmenu", (e) => e.preventDefault());
      const typing = (e) => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
      if (space) {
        document.addEventListener("keydown", (e) => { if (e.code !== "Space" || typing(e)) return; e.preventDefault(); if (!e.repeat) press(); });
        document.addEventListener("keyup", (e) => { if (e.code === "Space" && !typing(e)) e.preventDefault(); });
      } else area.addEventListener("keydown", (e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat && state !== "run") { e.preventDefault(); press(); } }); // 시작만 키보드로
      X.seg($("times"), "sec", (v) => { sec = +v; ready(); });
      $("reset").addEventListener("click", () => { X.forget(name + "-"); ready(); });
      ready();
    },

    // 마이크·카메라. 실패하면 이유를 쉬운 말로 던짐
    async media(want, what) {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error(T("이 브라우저에서는 쓸 수 없어요. https 주소로 접속했는지 확인하세요", "Not available in this browser. Check that the address starts with https"));
      try { return await navigator.mediaDevices.getUserMedia(want); } catch (e) {
        throw new Error({
          NotAllowedError: T(`${what} 사용이 막혀 있어요. 주소창 왼쪽의 사이트 설정에서 허용으로 바꾼 뒤 다시 시작하세요`, `Access to the ${what} is blocked. Allow it in the site settings next to the address bar, then start again`),
          NotFoundError: T(`연결된 ${what}를 찾지 못했어요. 연결 상태를 확인하세요`, `No ${what} was found. Check that it is connected`),
          NotReadableError: T(`다른 프로그램이 ${what}를 쓰고 있을 수 있어요. 화상 회의 앱을 닫고 다시 시작하세요`, `Another program may be using the ${what}. Close any video call apps and try again`),
        }[e.name] || T(`${what}를 열지 못했어요`, `Could not open the ${what}`) + ` (${e.name})`);
      }
    },
    async devices(sel, kind, current) {
      const list = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === kind);
      sel.replaceChildren(...list.map((d, i) => { const o = new Option(d.label || `${i + 1}`, d.deviceId); o.selected = d.deviceId === current; return o; }));
    },
  };
  window.MSTest = X;
})();
