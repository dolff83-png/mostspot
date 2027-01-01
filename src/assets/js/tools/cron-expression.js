(() => {
  "use strict";
  const { $, T } = window.MS;
  const p2 = (n) => String(n).padStart(2, "0");
  const DOW = T("일월화수목금토".split(""), ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]);
  const MON = T(Array.from({ length: 12 }, (_, i) => i + 1 + "월"), ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]);
  const F = {
    sec: { name: T("초", "Second"), min: 0, max: 59 },
    min: { name: T("분", "Minute"), min: 0, max: 59 },
    hour: { name: T("시", "Hour"), min: 0, max: 23 },
    dom: { name: T("일", "Day"), min: 1, max: 31 },
    mon: { name: T("월", "Month"), min: 1, max: 12, names: "jan feb mar apr may jun jul aug sep oct nov dec".split(" ") },
    dow: { name: T("요일", "Weekday"), min: 0, max: 7, names: "sun mon tue wed thu fri sat".split(" ") },
  };
  const UNIT = { sec: T("초", "second"), min: T("분", "minute"), hour: T("시간", "hour"), dom: T("일", "day"), mon: T("개월", "month"), dow: T("일", "day") };
  const MACRO = { "@yearly": "0 0 1 1 *", "@annually": "0 0 1 1 *", "@monthly": "0 0 1 * *", "@weekly": "0 0 * * 0", "@daily": "0 0 * * *", "@midnight": "0 0 * * *", "@hourly": "0 * * * *" };
  const PRESETS = [[T("5분마다", "Every 5 min"), "*/5 * * * *"], [T("매시 정각", "Hourly"), "0 * * * *"], [T("매일 자정", "Daily"), "0 0 * * *"], [T("평일 오전 9시", "Weekdays 9 AM"), "0 9 * * 1-5"], [T("매월 1일", "Monthly"), "0 0 1 * *"], [T("초 포함 (Spring)", "With seconds (Spring)"), "0 30 8 * * MON"]];

  function field(key, text, six) {
    const f = F[key], off = key === "mon" ? 1 : 0;
    const bad = (why) => { throw { cron: true, message: `${f.name}(${text}): ${why}` }; };
    const num = (s) => {
      const k = f.names ? f.names.indexOf(s.toLowerCase()) : -1;
      if (k >= 0) return k + off;
      if (!/^\d+$/.test(s)) bad(/[LW#]/i.test(s) ? T("L, W, #은 지원하지 않아요", "L, W and # are not supported") : T("읽을 수 없는 값이에요", "this value cannot be read"));
      if (+s < f.min || +s > f.max) bad(T(`${f.min}~${f.max} 사이여야 해요`, `must be between ${f.min} and ${f.max}`));
      return +s;
    };
    if (text === "?" && (!six || (key !== "dom" && key !== "dow"))) bad(T("?는 6칸 형식의 일·요일에만 쓸 수 있어요", "? works only for the day and weekday in the six-field format"));
    const items = (text === "?" ? "*" : text).split(",").map((part) => {
      const [range, step, x] = part.split("/");
      if (!range || x !== undefined || step === "") bad(T("읽을 수 없는 값이에요", "this value cannot be read"));
      if (step !== undefined && (!/^\d+$/.test(step) || +step < 1)) bad(T("/ 뒤에는 1 이상의 숫자가 와야 해요", "/ must be followed by a number of 1 or more"));
      const r = range.split("-");
      if (r.length > 2) bad(T("읽을 수 없는 값이에요", "this value cannot be read"));
      let a, b;
      if (range === "*") { a = f.min; b = key === "dow" ? 6 : f.max; }
      else {
        a = num(r[0]);
        b = r.length > 1 ? num(r[1]) : step ? (key === "dow" ? 6 : f.max) : a;
        if (r.length > 1 && key === "dow" && b === 0 && a > 0) b = 7; // 금-일
        if (a > b) bad(T("범위의 앞 값이 더 커요", "the range starts after it ends"));
      }
      return { any: range === "*", a, b, step: +(step || 1), one: a === b };
    });
    const set = new Set();
    for (const it of items) for (let v = it.a; v <= it.b; v += it.step) set.add(key === "dow" ? v % 7 : v);
    const list = [...set].sort((a, b) => a - b), size = key === "dow" ? 7 : f.max - f.min + 1;
    return { key, text, items, list, set, all: list.length === size, star: /^[*?]/.test(text) };
  }
  function parse(text) {
    let s = text.trim().replace(/\s+/g, " ");
    const m = s.toLowerCase();
    if (m === "@reboot") throw { cron: true, message: T("@reboot는 정해진 시각이 아니라 서버가 켜질 때 한 번 실행해요", "@reboot runs once when the server starts, not at a set time") };
    if (m[0] === "@") { if (!MACRO[m]) throw { cron: true, message: T("모르는 별칭이에요. @daily, @hourly 등을 쓸 수 있어요", "Unknown shortcut. Try @daily or @hourly") }; s = MACRO[m]; }
    const p = s.split(" ");
    if (p.length !== 5 && p.length !== 6) throw { cron: true, message: T(`칸이 ${p.length}개예요. 분 시 일 월 요일 5칸(초를 넣으면 6칸)이어야 해요`, `There ${p.length === 1 ? "is 1 field" : `are ${p.length} fields`}. Use five (minute hour day month weekday), or six with seconds first`) };
    const six = p.length === 6, keys = ["sec", "min", "hour", "dom", "mon", "dow"].slice(six ? 0 : 1), c = { six };
    keys.forEach((k, i) => (c[k] = field(k, p[i], six)));
    if (!six) c.sec = { key: "sec", list: [0], set: new Set([0]), all: false, items: [{ a: 0, b: 0, step: 1, one: true }] };
    return c;
  }

  const join = (a) => (a.length < 2 ? a.join("") : T(a.join(", "), a.slice(0, -1).join(", ") + " and " + a[a.length - 1]));
  const one = (k, v) => (k === "mon" ? MON[v - 1] : k === "dow" ? T(DOW[v % 7] + "요일", DOW[v % 7]) : k === "hour" ? T(v + "시", String(v)) : k === "dom" ? T(v + "일", String(v)) : T(v + UNIT[k], String(v)));
  const rng = (k, a, b) => (k === "dow" ? T(`${DOW[a % 7]}~${DOW[b % 7]}요일`, `${DOW[a % 7]} through ${DOW[b % 7]}`) : k === "mon" ? T(`${a}~${b}월`, `${MON[a - 1]} through ${MON[b - 1]}`) : k === "hour" ? T(`${a}~${b}시`, `${a} through ${b}`) : T(`${a}~${b}${k === "dom" ? "일" : UNIT[k]}`, `${a} through ${b}`));
  // 한 칸을 말로
  function say(f) {
    const k = f.key, u = UNIT[k];
    if (f.all) return T({ sec: "매초", min: "매분", hour: "매시간", dom: "매일", mon: "매월", dow: "모든 요일" }[k], `every ${k === "dow" ? "weekday" : u}`);
    return join(f.items.map((it) => {
      if (it.step > 1 && it.a < it.b) {
        const every = k === "dow" ? T(`${it.step}일 간격`, `every ${it.step} days`) : T(`${it.step}${u} 간격`, `every ${it.step} ${u}s`);
        return it.any ? T(`${one(k, it.a)}부터 ${every}`, `${every} from ${{ dom: "day ", hour: "hour ", min: "minute ", sec: "second " }[k] || ""}${one(k, it.a)}`) : T(`${rng(k, it.a, it.b)} 중 ${every}`, `${every} in ${rng(k, it.a, it.b)}`);
      }
      return it.one ? one(k, it.a) : rng(k, it.a, it.b);
    }));
  }
  const even = (f, size) => f.items.length === 1 && f.items[0].any && f.items[0].step > 1 && size % f.items[0].step === 0 && f.list.length > 1 ? f.items[0].step : 0;
  function describe(c) {
    const single = c.sec.list.length === 1 && c.min.list.length === 1, s0 = c.sec.list[0];
    let time, daily = true; // daily: "매일"을 붙일 만한 문장인지
    if (single && !c.hour.all && c.hour.list.length <= 6 && c.hour.items.every((i) => i.one)) {
      const list = join(c.hour.list.map((h) => `${p2(h)}:${p2(c.min.list[0])}${s0 ? ":" + p2(s0) : ""}`));
      time = T(`${list}에`, `at ${list}`);
    } else {
      const hs = even(c.hour, 24);
      const hours = hs ? `every ${hs} hours` : (c.hour.list.length > 1 ? "hours " : "hour ") + say(c.hour); // 영어 문장용
      const secs = !c.six || (c.sec.list.length === 1 && s0 === 0) ? "" : say(c.sec);
      const ms = even(c.min, 60), ss = even(c.sec, 60), atTop = single && c.min.list[0] === 0 && !s0;
      const sub = ss && c.min.all ? T(`${ss}초마다`, `every ${ss} seconds`) : secs && c.sec.all && c.min.all ? T("매초", "every second") : "";
      const min = sub || (c.min.all ? T("매분", "every minute") : ms ? T(`${ms}분마다`, `every ${ms} minutes`) : "");
      if (min) time = (c.hour.all ? "" : T((hs ? `${hs}시간마다 그 시간의 ` : say(c.hour) + " "), "")) + min + (c.hour.all ? "" : T("", hs ? `, every ${hs} hours` : ` during ${hours}`));
      else if (atTop) time = hs ? T(`${hs}시간마다 정각에`, `every ${hs} hours on the hour`) : c.hour.all ? T("매시 정각에", "every hour on the hour") : T(`${say(c.hour)} 매시 정각에`, `on the hour during ${hours}`);
      else time = T(`${c.hour.all ? "매시" : hs ? `${hs}시간마다` : say(c.hour)} ${say(c.min)}${/간격$/.test(say(c.min)) ? "으로" : "에"}`, `${/^every/.test(say(c.min)) ? "" : c.min.list.length > 1 ? "at minutes " : "at minute "}${say(c.min)} of ${c.hour.all ? "every hour" : hours}`);
      if (secs && !sub) time += T(` (초: ${say(c.sec)})`, ` (seconds: ${say(c.sec)})`);
      daily = !c.hour.all;
    }
    const d = !c.dom.all, w = !c.dow.all, m = !c.mon.all;
    const or = T(" 또는 ", " or ");
    const both = c.six || c.dom.star || c.dow.star;
    let day;
    if (T(1, 0)) {
      const dd = d ? say(c.dom) : "", ww = w ? say(c.dow) : "";
      day = d && w ? (both ? `${dd} 중 ${ww}` : `${dd}${or}매주 ${ww}`) : dd || ww;
      day = m ? `${say(c.mon)}${day ? " " + day : daily ? " 매일" : ""}` : d ? `매월 ${day}` : w ? `매주 ${day}` : daily ? "매일" : "";
      return `${day ? day + " " : ""}${time} 실행해요`;
    }
    const dd = d ? (/^every/.test(say(c.dom)) ? say(c.dom) + " of the month" : `on day ${say(c.dom)} of the month`) : "", ww = w ? `on ${say(c.dow)}` : "";
    day = [d && w ? (both ? `${dd} if it falls ${ww}` : dd + or + ww) : dd || ww || (daily ? "every day" : ""), m ? `in ${say(c.mon)}` : ""].filter(Boolean).join(", ");
    return `Runs ${time}${day ? ", " + day : ""}`;
  }
  // 5칸 cron 은 일·요일을 둘 다 지정하면 하나만 맞아도 실행, 6칸(Spring)은 둘 다 맞아야 실행
  function dayHit(c, dom, mon, dow) {
    if (!c.mon.set.has(mon)) return false;
    const d = c.dom.set.has(dom), w = c.dow.set.has(dow);
    return c.six || c.dom.star || c.dow.star ? d && w : d || w;
  }
  function next(c, utc, count, from = new Date()) {
    const out = [], g = (d, k) => d[(utc ? "getUTC" : "get") + k]();
    const mk = (...a) => (utc ? new Date(Date.UTC(...a)) : new Date(...a));
    const y = g(from, "FullYear"), mo = g(from, "Month"), da = g(from, "Date");
    for (let i = 0; i < 366 * 41 && out.length < count; i++) {
      const day = mk(y, mo, da + i, 12);
      if (!dayHit(c, g(day, "Date"), g(day, "Month") + 1, g(day, "Day"))) continue;
      for (const h of c.hour.list) for (const m of c.min.list) for (const s of c.sec.list) {
        if (out.length >= count) return out;
        const t = mk(y, mo, da + i, h, m, s);
        if (t > from && g(t, "Hours") === h) out.push(t); // 서머타임으로 없는 시각은 건너뜀
      }
    }
    return out;
  }

  const row = (k, v) => { const r = document.createElement("div"), a = document.createElement("span"), o = document.createElement("output"); r.className = "kv"; a.textContent = k; o.textContent = v; r.append(a, o); return r; };
  function update() {
    const say1 = $("say"), ex = $("ex");
    ex.removeAttribute("aria-invalid");
    say1.className = "cron-say";
    $("parts").replaceChildren(); $("next").replaceChildren();
    $("tz").textContent = "";
    if (!ex.value.trim()) { say1.textContent = T("표현식을 입력하세요", "Enter an expression"); return; }
    let c;
    try { c = parse(ex.value); } catch (e) {
      if (!e.cron) throw e;
      ex.setAttribute("aria-invalid", "true");
      say1.classList.add("bad");
      say1.textContent = e.message;
      return;
    }
    say1.textContent = describe(c);
    $("parts").replaceChildren(...["sec", "min", "hour", "dom", "mon", "dow"].slice(c.six ? 0 : 1).map((k) => row(`${F[k].name}  ${c[k].text}`, say(c[k]))));
    const list = next(c, $("utc").checked, 5), f = new Intl.DateTimeFormat(T("ko-KR", "en-US"), { year: "numeric", month: "long", day: "numeric", weekday: "short", hour: "2-digit", minute: "2-digit", second: c.six ? "2-digit" : undefined, hourCycle: "h23" });
    if (!list.length) { $("tz").textContent = T("실행되는 날이 없어요. 2월 30일처럼 없는 날짜인지 확인하세요", "It never runs. Check for a date that does not exist, such as February 30"); return; }
    $("next").replaceChildren(...list.map((d) => { const li = document.createElement("li"); li.textContent = f.format(d); return li; }));
    const z = Intl.DateTimeFormat().resolvedOptions().timeZone;
    $("tz").textContent = $("utc").checked ? T(`UTC 기준으로 계산해 내 시간대(${z})로 보여 드려요`, `Calculated in UTC and shown in your time zone (${z})`) : T(`내 시간대(${z}) 기준이에요. 서버의 시간대가 다르면 실제 실행 시각도 달라요`, `Based on your time zone (${z}). If your server uses another one, the actual times differ`);
  }
  $("ex").addEventListener("input", update);
  $("utc").addEventListener("change", update);
  PRESETS.forEach(([name, v]) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "btn"; b.textContent = name;
    b.addEventListener("click", () => { $("ex").value = v; update(); });
    $("presets").append(b);
  });
  update();
})();
