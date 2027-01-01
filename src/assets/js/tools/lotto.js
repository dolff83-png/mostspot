(() => {
  "use strict";
  const { $, T, copy } = window.MS;
  const { rand, shuffle } = window.MSRand;
  const MAX = 45, PICK = 6, CELL = 76; // CELL: 릴 한 칸 높이(px). style.css 의 .reel 과 같아야 함
  const color = (n) => "b" + Math.ceil(n / 10); // 동행복권 공 색: 1~10 노랑, 11~20 파랑, 21~30 빨강, 31~40 회색, 41~45 초록
  let games = [], busy = false;
  const ball = (n) => `<span class="ball ${color(n)}">${n}</span>`;
  const seven = '<span class="seven">7</span>';
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  $("reels").innerHTML = Array(PICK).fill(`<div class="reel"><div class="strip"><div>${seven}</div></div></div>`).join("");

  function parse(id) {
    const l = [...new Set($(id).value.split(/[^\d]+/).filter(Boolean).map(Number))];
    if (l.some((n) => n < 1 || n > MAX)) throw new Error(T("1부터 45까지의 번호만 쓸 수 있어요", "Use numbers from 1 to 45 only"));
    return l;
  }
  function rules() {
    const keep = parse("keep"), drop = parse("drop");
    if (keep.length >= PICK) throw new Error(T("꼭 넣을 번호는 5개까지예요", "You can fix up to 5 numbers"));
    const both = keep.filter((n) => drop.includes(n));
    if (both.length) throw new Error(T(`${both.join(", ")}번이 양쪽에 모두 있어요`, `${both.join(", ")} is in both lists`));
    const pool = Array.from({ length: MAX }, (_, i) => i + 1).filter((n) => !keep.includes(n) && !drop.includes(n));
    if (pool.length < PICK - keep.length) throw new Error(T("뺀 번호가 너무 많아요", "Too many numbers are excluded"));
    return { keep, pool };
  }
  const make = ({ keep, pool }) => [...keep, ...shuffle(pool).slice(0, PICK - keep.length)].sort((a, b) => a - b);

  function list() {
    $("list").innerHTML = games.map((g, i) => `<div class="lt-row"><b>${i + 1}</b>${g.map(ball).join("")}</div>`).join("");
    $("copy").hidden = $("clear").hidden = !games.length;
  }
  function run(n) {
    if (busy) return;
    let r;
    try { r = rules(); $("msg").textContent = ""; } catch (e) { $("msg").textContent = e.message; $("msg").className = "status msg-over"; return; }
    busy = true;
    $("spin").disabled = $("five").disabled = true;
    const fresh = Array.from({ length: n }, () => make(r)), last = fresh[n - 1];
    const waits = [...$("reels").children].map((reel, i) => new Promise((done) => {
      const strip = reel.firstChild, now = strip.lastElementChild.innerHTML, len = calm ? 0 : 22 + i * 7;
      // 보이던 칸 → 아무 번호와 7 → 정해진 번호 순으로 쌓고 끝까지 밀어 올림
      strip.innerHTML = [now, ...Array.from({ length: len }, () => (rand(6) ? ball(rand(MAX) + 1) : seven)), ball(last[i])].map((x) => `<div>${x}</div>`).join("");
      strip.style.transition = "none"; strip.style.transform = "translateY(0)";
      void strip.offsetHeight;
      const ms = calm ? 0 : 1100 + i * 380;
      strip.style.transition = ms ? `transform ${ms}ms cubic-bezier(.15,.6,.2,1)` : "none";
      strip.style.transform = `translateY(-${(len + 1) * CELL}px)`;
      setTimeout(() => { strip.innerHTML = `<div>${ball(last[i])}</div>`; strip.style.transition = "none"; strip.style.transform = ""; done(); }, ms + 30);
    }));
    Promise.all(waits).then(() => {
      games = [...games, ...fresh].slice(-20);
      list();
      $("say").textContent = T(`번호 ${last.join(", ")}`, `Numbers ${last.join(", ")}`);
      busy = false;
      $("spin").disabled = $("five").disabled = false;
    });
  }
  $("spin").addEventListener("click", () => run(1));
  $("five").addEventListener("click", () => run(5));
  $("clear").addEventListener("click", () => { games = []; list(); });
  $("copy").addEventListener("click", () => copy(games.map((g) => g.join(", ")).join("\n")));
})();
