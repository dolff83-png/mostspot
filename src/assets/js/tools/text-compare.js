(() => {
  "use strict";
  const { $, T, fmt } = window.MS;
  const MAX_D = 2500; // 차이가 이보다 많으면 통째로 바뀐 것으로 표시 (메모리·시간 제한)
  let unit = "word", blocks = [], cur = -1;

  // Myers diff. key 가 같으면 같은 것으로 보고 [종류, a 번호, b 번호] 목록을 돌려줌. 종류: 0 같음, -1 삭제, 1 추가
  function diff(ka, kb) {
    let p = 0, ea = ka.length, eb = kb.length;
    while (p < ea && p < eb && ka[p] === kb[p]) p++;
    while (ea > p && eb > p && ka[ea - 1] === kb[eb - 1]) { ea--; eb--; }
    const head = [], tail = [];
    for (let i = 0; i < p; i++) head.push([0, i, i]);
    for (let i = ea, j = eb; i < ka.length; i++, j++) tail.push([0, i, j]);
    const n = ea - p, m = eb - p, max = Math.min(n + m, MAX_D);
    const mid = [];
    let found = n + m === 0;
    if (!found && n && m) {
      const off = max + 1, v = new Int32Array(2 * max + 3), trace = [];
      outer: for (let d = 0; d <= max; d++) {
        trace.push(v.slice(off - d - 1, off + d + 2));
        for (let k = -d; k <= d; k += 2) {
          let x = k === -d || (k !== d && v[off + k - 1] < v[off + k + 1]) ? v[off + k + 1] : v[off + k - 1] + 1;
          let y = x - k;
          while (x < n && y < m && ka[p + x] === kb[p + y]) { x++; y++; }
          v[off + k] = x;
          if (x >= n && y >= m) { found = true; break outer; }
        }
      }
      if (found) {
        let x = n, y = m;
        for (let d = trace.length - 1; d >= 0; d--) {
          const t = trace[d], at = (k) => t[k + d + 1], k = x - y;
          const pk = k === -d || (k !== d && at(k - 1) < at(k + 1)) ? k + 1 : k - 1;
          const px = d ? at(pk) : 0, py = d ? px - pk : 0;
          while (x > px && y > py) mid.push([0, p + --x, p + --y]);
          if (d) { if (x === px) mid.push([1, -1, p + --y]); else mid.push([-1, p + --x, -1]); }
        }
        mid.reverse();
      }
    }
    if (!mid.length && n + m) {
      for (let i = 0; i < n; i++) mid.push([-1, p + i, -1]);
      for (let j = 0; j < m; j++) mid.push([1, -1, p + j]);
    }
    return head.concat(mid, tail);
  }

  const split = (t) => (t ? t.split("\n") : []);
  const tokens = (t, u) => (u === "char" ? [...t] : t.match(/\s|[\p{L}\p{N}]+|[^\s\p{L}\p{N}]/gu) || []);
  const push = (list, hit, text) => {
    const last = list[list.length - 1];
    if (last && last[0] === hit) last[1] += text; else list.push([hit, text]);
  };

  // 두 줄이 얼마나 비슷한지 (0~1, 이어진 두 글자 묶음이 겹치는 비율)
  const grams = (t) => { const c = [...t.replace(/\s+/g, "")], g = new Set(c.length < 2 ? c : []); for (let i = 1; i < c.length; i++) g.add(c[i - 1] + c[i]); return g; };
  function similar(x, y) {
    if (!x.size || !y.size) return 0;
    let n = 0;
    for (const g of x) if (y.has(g)) n++;
    return (2 * n) / (x.size + y.size);
  }

  // 바뀐 줄 묶음 안에서 비슷한 줄끼리 나란히 놓음 → [[왼쪽 줄 번호|-1, 오른쪽 줄 번호|-1, 비슷한지]]
  function pair(a, b) {
    const n = a.length, m = b.length, out = [], match = [];
    if (n && m && n * m <= 10000) {
      const ga = a.map(grams), gb = b.map(grams), W = m + 1, sim = new Float32Array(n * m), sc = new Float32Array((n + 1) * W);
      for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) {
        const v = similar(ga[i], gb[j]);
        sim[i * m + j] = v;
        sc[i * W + j] = Math.max(sc[(i + 1) * W + j], sc[i * W + j + 1], v >= 0.3 ? v + sc[(i + 1) * W + j + 1] : 0);
      }
      for (let i = 0, j = 0; i < n && j < m; ) {
        const v = sim[i * m + j], best = sc[i * W + j];
        if (v >= 0.3 && Math.abs(best - (v + sc[(i + 1) * W + j + 1])) < 1e-4) match.push([i++, j++]);
        else if (Math.abs(best - sc[(i + 1) * W + j]) < 1e-4) i++; else j++;
      }
    }
    let i = 0, j = 0;
    for (const [x, y] of [...match, [n, m]]) {
      while (i < x || j < y) out.push([i < x ? i++ : -1, j < y ? j++ : -1, false]);
      if (x < n || y < m) { out.push([x, y, true]); i = x + 1; j = y + 1; }
    }
    return out;
  }

  // 양쪽 줄마다 { kind, seg: [[바뀜, 글]], block } 을 만듦. block 은 이어진 차이 묶음의 번호
  function compute(A, B) {
    const la = A.map((t) => ({ kind: "", seg: [[false, t]] })), lb = B.map((t) => ({ kind: "", seg: [[false, t]] }));
    blocks = [];
    let da = [], db = [], pa = 0, pb = 0; // pa, pb: 다음에 나올 줄 번호
    const flush = () => {
      if (!da.length && !db.length) return;
      for (const [i, j, near] of pair(da.map((n) => A[n]), db.map((n) => B[n]))) {
        const l = la[da[i]], r = lb[db[j]];
        if (l) { l.kind = r ? "chg" : "del"; l.block = blocks.length; }
        if (r) { r.kind = l ? "chg" : "ins"; r.block = blocks.length; }
        if (!l || !r) continue;
        const ta = A[da[i]], tb = B[db[j]];
        if (near) {
          const x = tokens(ta, unit), y = tokens(tb, unit);
          l.seg = []; r.seg = [];
          for (const [k, p, q] of diff(x, y)) { if (k <= 0) push(l.seg, k < 0, x[p]); if (k >= 0) push(r.seg, k > 0, y[q]); }
        } else { l.seg = [[true, ta]]; r.seg = [[true, tb]]; }
      }
      blocks.push({ a: pa - da.length, b: pb - db.length });
      da = []; db = [];
    };
    for (const [k, i, j] of diff(A, B)) {
      if (k < 0) { da.push(i); pa++; } else if (k > 0) { db.push(j); pb++; } else { flush(); pa++; pb++; }
    }
    flush();
    return [la, lb];
  }

  // 입력칸 뒤에 똑같은 모양으로 겹쳐 놓은 칸에 색만 칠함 (글자는 투명)
  function paint(side, lines) {
    const box = document.createDocumentFragment();
    for (const l of lines) {
      const d = document.createElement("div");
      if (l.kind) { d.className = l.kind; d.dataset.block = l.block; }
      for (const [hit, t] of l.seg) {
        if (!hit) { d.append(t); continue; }
        const m = document.createElement("mark");
        m.textContent = t;
        d.append(m);
      }
      box.append(d);
    }
    $("back-" + side).replaceChildren(box);
    sync(side);
  }
  const sync = (side) => { $("back-" + side).scrollTop = $(side).scrollTop; };

  let timer = 0, cost = 0;
  function update() {
    clearTimeout(timer);
    const a = $("a").value, b = $("b").value, ready = !!(a && b), t0 = performance.now();
    const [la, lb] = ready ? compute(split(a), split(b)) : [[], []];
    if (!ready) blocks = [];
    cur = -1;
    paint("a", la); paint("b", lb);
    $("prev").disabled = $("next").disabled = !blocks.length;
    status();
    cost = performance.now() - t0;
  }
  // 비교가 오래 걸리는 긴 글은 입력이 잠깐 멈췄을 때 비교해 타자가 밀리지 않게 함
  function changed() {
    clearTimeout(timer);
    if (cost > 30) timer = setTimeout(update, 300); else update();
  }
  function status() {
    const n = fmt(blocks.length);
    $("msg").textContent = !$("a").value || !$("b").value ? T("두 글을 모두 넣으면 바로 비교해 드려요", "Enter both texts to compare them right away")
      : !blocks.length ? T("두 글이 똑같아요", "The two texts are identical")
      : cur < 0 ? T(`다른 곳 ${n}군데`, blocks.length === 1 ? "1 difference" : `${n} differences`) : `${fmt(cur + 1)} / ${n}`;
  }
  function go(i) {
    if (!blocks.length) return;
    cur = (i + blocks.length) % blocks.length; // 끝에서 다시 처음으로
    for (const side of ["a", "b"]) {
      const back = $("back-" + side), line = back.children[Math.min(blocks[cur][side], back.children.length - 1)];
      back.querySelectorAll(".on").forEach((x) => x.classList.remove("on"));
      back.querySelectorAll(`[data-block="${cur}"]`).forEach((x) => x.classList.add("on"));
      $(side).scrollTop = line.offsetTop - back.clientHeight / 3;
      sync(side);
    }
    status();
  }
  const prev = () => go(cur < 0 ? -1 : cur - 1), next = () => go(cur + 1);

  ["a", "b"].forEach((side) => {
    $(side).addEventListener("input", changed);
    $(side).addEventListener("scroll", () => sync(side), { passive: true });
  });
  document.querySelectorAll("[data-unit]").forEach((x) => x.addEventListener("click", () => {
    unit = x.dataset.unit;
    document.querySelectorAll("[data-unit]").forEach((y) => y.setAttribute("aria-pressed", String(y === x)));
    update();
  }));
  $("prev").addEventListener("click", prev);
  $("next").addEventListener("click", next);
  $("clear").addEventListener("click", () => { $("a").value = $("b").value = ""; update(); $("a").focus(); });
  window.addEventListener("pageshow", update); // 뒤로 가기 등으로 입력칸 내용이 복원된 경우
  document.addEventListener("keydown", (e) => {
    if (!blocks.length || !e.altKey || (e.key !== "ArrowDown" && e.key !== "ArrowUp")) return;
    e.preventDefault();
    if (e.key === "ArrowDown") next(); else prev();
  });
})();
