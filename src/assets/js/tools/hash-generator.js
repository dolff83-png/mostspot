(() => {
  "use strict";
  const { $, T, copy } = window.MS;
  const ALGS = ["MD5", "SHA-1", "SHA-256", "SHA-384", "SHA-512"], MAX = 500 * 1048576;
  let mode = "text", file = null, job = 0, hashes = null;

  // MD5 (RFC 1321). 브라우저에 내장되어 있지 않아 직접 계산
  const S = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21];
  const K = Int32Array.from({ length: 64 }, (_, i) => Math.floor(Math.abs(Math.sin(i + 1)) * 2 ** 32) | 0);
  async function md5(bytes, alive) {
    const n = bytes.length, full = n - (n % 64);
    const tail = new Uint8Array(n % 64 < 56 ? 64 : 128), tv = new DataView(tail.buffer);
    tail.set(bytes.subarray(full));
    tail[n % 64] = 128;
    tv.setUint32(tail.length - 8, (n * 8) >>> 0, true);
    tv.setUint32(tail.length - 4, Math.floor((n * 8) / 2 ** 32), true);
    const h = [0x67452301, 0xefcdab89 | 0, 0x98badcfe | 0, 0x10325476];
    function block(v, at) {
      let [a, b, c, d] = h;
      for (let i = 0; i < 64; i++) {
        let f, g;
        if (i < 16) { f = (b & c) | (~b & d); g = i; }
        else if (i < 32) { f = (d & b) | (~d & c); g = (5 * i + 1) & 15; }
        else if (i < 48) { f = b ^ c ^ d; g = (3 * i + 5) & 15; }
        else { f = c ^ (b | ~d); g = (7 * i) & 15; }
        const x = (a + f + K[i] + v.getInt32(at + g * 4, true)) | 0, r = S[(i >> 4) * 4 + (i & 3)];
        a = d; d = c; c = b; b = (b + ((x << r) | (x >>> (32 - r)))) | 0;
      }
      h[0] = (h[0] + a) | 0; h[1] = (h[1] + b) | 0; h[2] = (h[2] + c) | 0; h[3] = (h[3] + d) | 0;
    }
    const v = new DataView(bytes.buffer, bytes.byteOffset, n);
    for (let i = 0; i < full; i += 64) {
      block(v, i);
      if (i && i % 8388608 === 0) { await new Promise((r) => setTimeout(r)); if (!alive()) return null; } // 큰 파일에서 화면이 멈추지 않게
    }
    for (let i = 0; i < tail.length; i += 64) block(tv, i);
    const o = new DataView(new ArrayBuffer(16));
    h.forEach((x, i) => o.setInt32(i * 4, x, true));
    return hex(o.buffer);
  }
  const hex = (buf) => Array.from(new Uint8Array(buf), (x) => x.toString(16).padStart(2, "0")).join("");

  $("list").innerHTML = ALGS.map((a) => `<div class="kv" data-alg="${a}"><span>${a}</span><output class="mono">-</output><button type="button" class="btn" aria-label="${a} ${T("복사", "copy")}">${T("복사", "Copy")}</button></div>`).join("");
  $("list").addEventListener("click", (e) => { if (e.target.closest(".btn")) copy(hashes ? e.target.closest(".kv").querySelector("output").textContent : ""); });

  function show() {
    const up = $("upper").checked, want = $("cmp").value.replace(/[\s:-]/g, "").toLowerCase();
    let same = "";
    document.querySelectorAll(".kv").forEach((r) => {
      const h = hashes && hashes[r.dataset.alg];
      r.querySelector("output").textContent = h ? (up ? h.toUpperCase() : h) : "-";
      const hit = !!h && h === want;
      r.classList.toggle("same", hit);
      if (hit) same = r.dataset.alg;
    });
    const m = $("cmp-msg");
    m.className = "note" + (want && hashes ? (same ? " msg-ok" : " msg-over") : "");
    m.textContent = !want || !hashes ? "" : same ? T(`${same} 값과 같아요`, `Matches the ${same} hash`) : T("같은 해시가 없어요. 내용이 다르거나 해시 종류가 달라요.", "No match. The content or the type of hash is different.");
  }
  async function run() {
    const my = ++job, alive = () => my === job;
    try {
      if (mode === "file" && !file) { hashes = null; $("status").textContent = ""; return show(); }
      if (mode === "file") { hashes = null; show(); $("status").textContent = T(`${file.name} 계산 중…`, `Hashing ${file.name}…`); }
      const bytes = mode === "file" ? new Uint8Array(await file.arrayBuffer()) : new TextEncoder().encode($("in").value);
      if (!alive()) return;
      const r = { MD5: await md5(bytes, alive) };
      if (crypto.subtle) for (const a of ALGS.slice(1)) { if (!alive()) return; r[a] = hex(await crypto.subtle.digest(a, bytes)); }
      if (!alive()) return;
      hashes = r;
      $("status").textContent = (mode === "file" ? `${file.name} · ${window.MSImg.size(bytes.length)}` : bytes.length ? "" : T("아직 입력하지 않아 빈 글의 해시가 보여요", "Nothing entered yet, so these are the hashes of empty text"))
        + (crypto.subtle ? "" : T(" · SHA 해시는 https 주소로 접속해야 계산할 수 있어요", " · SHA hashes need a secure (https) connection"));
      show();
    } catch (e) {
      if (!alive()) return;
      hashes = null; show();
      $("status").textContent = T("파일을 읽지 못했어요. 다시 선택해 주세요.", "Could not read the file. Please choose it again.");
    }
  }
  function setMode(m) {
    mode = m;
    $("modes").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mode === m)));
    $("pane-text").hidden = m !== "text";
    $("pane-file").hidden = m !== "file";
    run();
  }
  $("modes").addEventListener("click", (e) => { const b = e.target.closest("[data-mode]"); if (b) setMode(b.dataset.mode); });
  $("in").addEventListener("input", run);
  $("upper").addEventListener("change", show);
  $("cmp").addEventListener("input", show);
  window.MSImg.dropzone($("zone"), $("file"), (files) => { file = files[0]; setMode("file"); }, (f) => f.size <= MAX, T("500MB 이하의 파일을 골라 주세요", "Please choose a file up to 500 MB"));
  run();
})();
