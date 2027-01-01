(() => {
  "use strict";
  const { $, T, copy } = window.MS;
  const HINT = $("msg").textContent;
  let timer = 0;
  const b64 = (s) => {
    if (!/^[\w-]*={0,2}$/.test(s)) throw 0;
    s = s.replace(/=+$/, "").replace(/-/g, "+").replace(/_/g, "/");
    return new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(atob(s), (c) => c.charCodeAt(0)));
  };
  const enc = (o) => btoa(String.fromCharCode(...new TextEncoder().encode(typeof o === "string" ? o : JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const time = (n) => { const d = new Date(n * 1000); return isNaN(d) ? String(n) : d.toLocaleString(T("ko-KR", "en-US"), { dateStyle: "medium", timeStyle: "medium" }); };
  function gap(sec) {
    const s = Math.floor(Math.abs(sec)), d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
    return d ? T(`${d}일 ${h}시간`, `${d}d ${h}h`) : h ? T(`${h}시간 ${m}분`, `${h}h ${m}m`) : m ? T(`${m}분 ${s % 60}초`, `${m}m ${s % 60}s`) : T(`${s}초`, `${s}s`);
  }
  function done(msg, cls = "") {
    $("msg").className = "note" + (cls ? " " + cls : "");
    $("msg").textContent = msg;
  }
  function update() {
    clearTimeout(timer);
    const s = $("in").value.replace(/^\s*(authorization:\s*)?(bearer\s+)?/i, "").replace(/[\s"']/g, "");
    $("result").hidden = $("copy").hidden = true;
    $("claims").replaceChildren();
    if (!s) return done(HINT);
    const p = s.split(".");
    if (p.length === 5) return done(T("암호화된 토큰(JWE)이라 키 없이는 내용을 볼 수 없어요", "This is an encrypted token (JWE), so its content cannot be read without the key"), "msg-over");
    if (p.length !== 3) return done(T("JWT는 점(.)으로 나뉜 세 부분이어야 해요. 토큰이 잘리지 않았는지 확인하세요", "A JWT has three parts separated by dots. Check that the token is complete"), "msg-over");
    const part = [];
    for (const [i, name] of [T("헤더", "header"), T("페이로드", "payload")].entries()) {
      try { const text = b64(p[i]); part.push([window.MSJson.format(text, "  ").text, JSON.parse(text)]); } catch (e) { return done(T(`${name}를 읽을 수 없어요. 토큰이 잘리거나 바뀌었을 수 있어요`, `The ${name} could not be read. The token may be cut off or altered`), "msg-over"); }
    }
    const [[ht, h], [bt, b]] = part, now = Date.now() / 1000, rows = [];
    $("head").value = ht; $("body").value = bt;
    $("result").hidden = $("copy").hidden = false;
    const num = (k) => b && typeof b[k] === "number";
    if (h && h.alg !== undefined) rows.push([T("서명 방식", "Algorithm"), String(h.alg) + (String(h.alg).toLowerCase() === "none" ? T(" (서명 없음)", " (unsigned)") : "")]);
    if (num("iat")) rows.push([T("발급", "Issued"), time(b.iat)]);
    if (num("nbf")) rows.push([T("사용 시작", "Not before"), time(b.nbf)]);
    if (num("exp")) rows.push([T("만료", "Expires"), time(b.exp)]);
    $("claims").replaceChildren(...rows.map(([k, v]) => { const r = document.createElement("div"), a = document.createElement("span"), o = document.createElement("output"); r.className = "kv"; a.textContent = k; o.textContent = v; r.append(a, o); return r; }));
    if (num("exp") && b.exp <= now) done(T(`만료된 토큰이에요 (${gap(now - b.exp)} 지남)`, `This token has expired (${gap(now - b.exp)} ago)`), "msg-over");
    else if (num("nbf") && b.nbf > now) done(T(`아직 쓸 수 없는 토큰이에요 (${gap(b.nbf - now)} 뒤부터)`, `This token is not valid yet (starts in ${gap(b.nbf - now)})`), "msg-over");
    else if (num("exp")) done(T(`만료까지 ${gap(b.exp - now)} 남았어요`, `Expires in ${gap(b.exp - now)}`), "msg-ok");
    else done(T("만료 시각(exp)이 없는 토큰이에요", "This token has no expiry (exp)"));
    if (num("exp") || num("nbf")) timer = setTimeout(update, 1000); // 남은 시간을 계속 맞춤
  }
  $("in").addEventListener("input", update);
  $("copy").addEventListener("click", () => copy($("body").value));
  $("sample").addEventListener("click", () => {
    const now = Math.floor(Date.now() / 1000);
    $("in").value = [enc({ alg: "HS256", typ: "JWT" }), enc({ sub: "1024", name: T("김하늘", "Alex Kim"), role: "user", iat: now, exp: now + 3600 }), enc("sample-signature-not-valid")].join(".");
    update();
  });
  $("clear").addEventListener("click", () => { $("in").value = ""; update(); $("in").focus(); });
})();
