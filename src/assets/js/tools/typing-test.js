(() => {
  "use strict";
  const { $, T, fmt } = window.MS;
  const X = window.MSTest;
  // 직접 쓴 연습 문장. 끝은 모두 문장 부호라 다 치면 저절로 다음 문장으로 넘어감
  const TEXT = {
    ko: ["아침 일찍 일어나 창문을 여니 시원한 바람이 불어왔다.", "버스 정류장 앞 빵집에서는 늘 고소한 냄새가 난다.", "오늘 할 일을 세 가지만 적고 하나씩 지워 나갔다.", "비가 그친 뒤의 골목은 평소보다 조용하고 깨끗했다.", "친구가 추천한 책을 읽다가 내릴 역을 지나쳐 버렸다.", "작은 화분에 물을 주는 일이 하루의 시작이 되었다.", "길을 잃었을 때는 잠시 멈추고 주변을 둘러보면 된다.", "새로 산 운동화를 신고 강가를 천천히 걸었다.", "냉장고에 남은 채소를 모두 넣고 볶음밥을 만들었다.", "도서관 창가 자리는 언제나 가장 먼저 사람이 찬다.", "주말에는 휴대폰을 내려놓고 낮잠을 푹 잤다.", "겨울 바다는 춥지만 파도 소리가 한결 또렷하다.", "할머니는 손으로 쓴 편지를 상자에 모아 두셨다.", "처음 배운 자전거는 생각보다 훨씬 빨리 달렸다.", "회의가 일찍 끝나서 모두 함께 커피를 마시러 갔다.", "좋은 질문 하나가 긴 설명보다 도움이 될 때가 많다.", "낡은 의자를 고쳐 베란다에 두었더니 아늑해졌다.", "눈이 쌓인 운동장에 첫 발자국을 남기고 싶었다.", "고양이는 햇볕이 드는 자리를 귀신같이 찾아낸다.", "짐을 줄이고 나니 여행이 한결 가볍고 즐거웠다.", "마감 전날에는 이상하게 책상 정리가 하고 싶어진다.", "서두르지 않아도 꾸준히 하면 어느새 실력이 는다.", "시장 골목 끝에 있는 국숫집은 점심마다 줄이 길다.", "저녁노을이 건물 유리창마다 붉게 비치고 있었다.", "잘 모르는 것은 모른다고 말하는 편이 더 낫다.", "우산을 챙긴 날에는 꼭 하늘이 맑게 갠다.", "동생과 나는 마지막 남은 귤을 반으로 나누었다.", "기차가 터널을 지나자 넓은 들판이 눈앞에 펼쳐졌다.", "오래된 사진 속의 나는 지금보다 더 크게 웃고 있다.", "내일의 나를 위해 설거지를 미루지 않기로 했다."],
    en: ["The morning air was cool when I opened the window.", "A small bakery near the station always smells of fresh bread.", "She wrote down three things to do and finished them one by one.", "After the rain stopped, the street was quiet and clean.", "I was reading such a good book that I missed my stop.", "Watering the plants has become the start of my day.", "When you lose your way, stop for a moment and look around.", "He put on his new shoes and walked slowly along the river.", "We used the last of the vegetables to make fried rice.", "The seats by the window are always the first to be taken.", "On Sunday I left my phone at home and went for a long walk.", "The sea is cold in winter, but the waves sound clearer.", "My grandmother keeps every letter in an old wooden box.", "The meeting ended early, so we all went out for coffee.", "One good question can help more than a long answer.", "They fixed the broken chair and put it out on the porch.", "I wanted to be the first to leave footprints in the snow.", "The cat always finds the warmest spot in the house.", "Packing less made the whole trip easier and more fun.", "Before a deadline, I suddenly want to clean my desk.", "If you keep practicing a little each day, you will improve.", "There is always a long line at the noodle shop at noon.", "The sunset turned every window on the street orange.", "It is better to say that you do not know than to guess.", "Whenever I bring an umbrella, the sky turns clear and blue.", "My brother and I split the last orange in half.", "The train left the tunnel and a wide green field appeared.", "In the old photo, I am laughing louder than anyone else.", "I washed the dishes tonight to help myself tomorrow.", "Music makes the time pass quickly on a long drive."],
  };
  const J2 = new Set([9, 10, 11, 14, 15, 16, 19]), B2 = new Set([3, 5, 6, 9, 10, 11, 12, 13, 14, 15, 18]);
  // 글자를 치는 데 필요한 타수 (Shift 는 세지 않음). 예: 값=4, 가=2
  function strokes(ch) {
    const c = ch.charCodeAt(0) - 0xac00;
    if (c < 0 || c > 11171) return 1;
    const j = Math.floor((c % 588) / 28), b = c % 28;
    return 1 + (J2.has(j) ? 2 : 1) + (b ? (B2.has(b) ? 2 : 1) : 0);
  }
  const input = $("in");
  let lang = T("ko", "en"), sec = 60, queue = [], state = "idle", t0 = 0, tick = 0, done = { key: 0, good: 0, all: 0 }, waitEnter = false;
  const key = () => `typing-${lang}-${sec}`;
  const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // 지금 줄의 점수. 조합 중인 마지막 글자는 아직 틀렸다고 보지 않음
  function score(composing) {
    const want = [...queue[0]], got = [...input.value], r = { key: 0, good: 0, all: 0 };
    got.forEach((c, i) => {
      if (c === want[i]) { r.key += strokes(c); r.good++; r.all++; } else if (!(composing && i === got.length - 1)) r.all++;
    });
    return r;
  }
  function draw(composing) {
    const want = [...queue[0]], got = [...input.value];
    $("now").replaceChildren(...want.map((c, i) => {
      const s = document.createElement("span");
      s.textContent = c;
      if (i < got.length && !(composing && i === got.length - 1)) s.className = got[i] === c ? "o" : "x";
      else if (i === (composing ? got.length - 1 : got.length)) s.className = "c";
      return s;
    }));
    $("next").textContent = queue[1];
  }
  function numbers(el, composing) {
    const s = score(composing), k = done.key + s.key, good = done.good + s.good, all = done.all + s.all, per = el > 0 ? (k / el) * 60 : 0;
    const v = lang === "ko" ? Math.round(per) : Math.round(per / 5);
    $("speed").textContent = fmt(v);
    $("speed-s").textContent = lang === "ko" ? "" : T(`분당 ${fmt(Math.round(per))}타`, `${fmt(Math.round(per))} characters per minute`);
    const acc = all ? Math.round((good / all) * 1000) / 10 : 0;
    $("acc").textContent = all ? acc : "-";
    return { v, acc };
  }
  const showBest = () => { const b = X.best(key()); $("record").textContent = b ? fmt(b) : "-"; };
  function ready(focus) {
    clearInterval(tick);
    state = "idle"; waitEnter = false;
    done = { key: 0, good: 0, all: 0 };
    queue = shuffle(TEXT[lang]);
    input.value = ""; input.disabled = false; input.lang = lang; $("now").lang = lang; $("next").lang = lang;
    $("speed-k").textContent = lang === "ko" ? T("타수", "Strokes") : "WPM";
    $("speed-u").textContent = lang === "ko" ? T("타/분", "/min") : T("단어/분", "words/min");
    $("left").textContent = sec;
    $("msg").className = "note";
    $("msg").textContent = T("틀려도 지우지 않고 계속 칠 수 있어요. Enter를 누르면 다음 문장으로 넘어가요", "You can keep typing after a mistake. Press Enter to skip to the next sentence");
    numbers(0); draw(); showBest();
    if (focus) input.focus();
  }
  function end() {
    clearInterval(tick);
    const r = numbers(sec, true);
    state = "done";
    input.disabled = true;
    $("left").textContent = 0;
    const top = r.acc >= 80 && X.record(key(), r.v);
    $("msg").className = "note msg-ok";
    $("msg").textContent = (lang === "ko" ? T(`분당 ${fmt(r.v)}타`, `${fmt(r.v)} strokes per minute`) : T(`${fmt(r.v)} WPM`, `${fmt(r.v)} WPM`)) + T(` · 정확도 ${r.acc}%`, ` · ${r.acc}% accuracy`)
      + (top ? T(" · 최고 기록이에요!", " · New personal best!") : r.acc < 80 ? T(" · 정확도가 80%보다 낮아 최고 기록에는 넣지 않아요", " · Below 80% accuracy, so not counted as a best") : "");
    showBest();
    $("again").focus({ preventScroll: true });
  }
  function advance() {
    if (state !== "run" || !input.value) return;
    const s = score(false);
    for (const k in done) done[k] += s[k];
    queue.shift();
    if (queue.length < 2) queue.push(...shuffle(TEXT[lang]));
    input.value = "";
    draw();
  }
  input.addEventListener("input", (e) => {
    if (state === "done") return;
    if (state === "idle" && input.value) {
      state = "run"; t0 = performance.now();
      tick = setInterval(() => {
        const el = (performance.now() - t0) / 1000;
        if (el >= sec) return end();
        $("left").textContent = Math.ceil(sec - el);
        if (el > 1) numbers(el, true);
      }, 100);
    }
    if (!e.isComposing && [...input.value].length >= [...queue[0]].length) return advance();
    draw(e.isComposing);
  });
  // 한글 조합 중에 Enter 를 누르면 조합이 끝난 뒤에 넘어감
  input.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.keyCode !== 13 && !(e.isComposing && e.code === "Enter")) return;
    e.preventDefault();
    if (e.isComposing) waitEnter = true; else advance();
  });
  input.addEventListener("compositionend", () => setTimeout(() => {
    if (waitEnter || [...input.value].length > [...queue[0]].length) advance(); else if (state === "run") draw(false);
    waitEnter = false;
  }));
  ["paste", "drop"].forEach((ev) => input.addEventListener(ev, (e) => e.preventDefault()));
  X.seg($("langs"), "lang", (v) => { lang = v; ready(true); });
  X.seg($("times"), "sec", (v) => { sec = +v; ready(true); });
  $("again").addEventListener("click", () => ready(true));
  $("reset").addEventListener("click", () => { X.forget("typing-"); showBest(); });
  $("langs").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
  ready(false);
})();
