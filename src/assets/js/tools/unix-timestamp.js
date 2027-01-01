(() => {
  "use strict";
  const { $, T, fmt, copy } = window.MS;
  const p2 = (n) => String(n).padStart(2, "0");
  const DAYS = T("일월화수목금토".split(""), ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]);
  const year = (y) => (y < 0 ? "-" : "") + String(Math.abs(y)).padStart(4, "0");
  const zone = (d) => { const o = -d.getTimezoneOffset(), a = Math.abs(o); return `UTC${o < 0 ? "-" : "+"}${p2(Math.floor(a / 60))}:${p2(a % 60)}`; };
  const local = (d) => `${year(d.getFullYear())}-${p2(d.getMonth() + 1)}-${p2(d.getDate())} (${DAYS[d.getDay()]}) ${p2(d.getHours())}:${p2(d.getMinutes())}:${p2(d.getSeconds())}`;
  const utc = (d) => `${year(d.getUTCFullYear())}-${p2(d.getUTCMonth() + 1)}-${p2(d.getUTCDate())} (${DAYS[d.getUTCDay()]}) ${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())}:${p2(d.getUTCSeconds())}`;
  function ago(d) {
    const s = Math.round((d - Date.now()) / 1000), a = Math.abs(s);
    const [n, u] = a < 60 ? [s, "second"] : a < 3600 ? [s / 60, "minute"] : a < 86400 ? [s / 3600, "hour"] : a < 2592000 ? [s / 86400, "day"] : a < 31557600 ? [s / 2629800, "month"] : [s / 31557600, "year"];
    return new Intl.RelativeTimeFormat(T("ko", "en"), { numeric: "always" }).format(Math.trunc(n), u);
  }
  const rows = (el, list) => {
    el.replaceChildren(...list.map(([k, v]) => {
      const r = document.createElement("div"), s = document.createElement("span"), o = document.createElement("output"), b = document.createElement("button");
      r.className = "kv"; s.textContent = k; o.textContent = v;
      b.type = "button"; b.className = "btn"; b.textContent = T("복사", "Copy"); b.setAttribute("aria-label", `${k} ${T("복사", "copy")}`);
      b.addEventListener("click", () => copy(v));
      r.append(s, o, b);
      return r;
    }));
  };

  function fromTs() {
    const raw = $("ts").value.replace(/[,\s_]/g, ""), msg = $("ts-msg");
    msg.className = "note";
    if (!raw) { msg.textContent = T("숫자를 넣으면 초·밀리초를 알아서 구분해요", "Seconds and milliseconds are detected automatically"); return rows($("ts-out"), []); }
    const n = Number(raw), a = Math.abs(n);
    const [div, unit] = a < 1e11 ? [0.001, T("초", "seconds")] : a < 1e14 ? [1, T("밀리초", "milliseconds")] : a < 1e17 ? [1e3, T("마이크로초", "microseconds")] : [1e6, T("나노초", "nanoseconds")];
    const d = new Date(div < 1 ? Math.round(n * 1000) : Math.floor(n / div));
    if (!/^-?\d+(\.\d+)?$/.test(raw) || isNaN(d)) { msg.classList.add("msg-over"); msg.textContent = T("타임스탬프는 숫자로만 입력하세요", "Enter the timestamp as a number"); return rows($("ts-out"), []); }
    msg.textContent = T(`${unit} 단위로 읽었어요`, `Read as ${unit}`);
    rows($("ts-out"), [[zone(d), local(d)], ["UTC", utc(d)], ["ISO 8601", d.toISOString()], [T("지금 기준", "Relative"), ago(d)]]);
  }
  function fromDate() {
    const m = /^(\d{4,6})-(\d\d)-(\d\d)T(\d\d):(\d\d)(?::(\d\d))?/.exec($("dt").value), msg = $("dt-msg");
    if (!m) { msg.textContent = T("날짜와 시각을 모두 입력하세요", "Enter both a date and a time"); return rows($("dt-out"), []); }
    const [y, mo, da, h, mi, s] = m.slice(1).map((x) => +(x || 0)), isUtc = $("tz").value === "utc";
    const d = new Date(0);
    if (isUtc) { d.setUTCFullYear(y, mo - 1, da); d.setUTCHours(h, mi, s, 0); } else { d.setFullYear(y, mo - 1, da); d.setHours(h, mi, s, 0); }
    msg.textContent = isUtc ? T("입력한 시각을 UTC로 계산했어요", "The time is treated as UTC") : T(`입력한 시각을 ${zone(d)}로 계산했어요`, `The time is treated as ${zone(d)}`);
    rows($("dt-out"), [[T("초", "Seconds"), String(d / 1000)], [T("밀리초", "Milliseconds"), String(+d)], ["ISO 8601", d.toISOString()]]);
  }

  const sec = () => Math.floor(Date.now() / 1000);
  function tick() { $("now").textContent = sec(); setTimeout(tick, 1000 - (Date.now() % 1000) + 5); }
  tick();
  $("now-copy").addEventListener("click", () => copy(String(sec())));
  $("ts").addEventListener("input", fromTs);
  $("dt").addEventListener("input", fromDate);
  $("tz").addEventListener("input", fromDate);
  const now = new Date();
  $("ts").value = sec();
  $("dt").value = `${now.getFullYear()}-${p2(now.getMonth() + 1)}-${p2(now.getDate())}T${p2(now.getHours())}:${p2(now.getMinutes())}:${p2(now.getSeconds())}`;
  fromTs(); fromDate();
})();
