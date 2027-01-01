(() => {
  "use strict";
  const { $, T, fmt, copy } = window.MS;
  const HINT = $("msg").textContent, LIMIT = 1000, SHOW = 200;
  const PRESETS = [
    [T("이메일", "Email"), "[\\w.+-]+@[\\w-]+(\\.[\\w-]+)+", "g"],
    [T("휴대폰 번호", "US phone"), T("01[016789]-?\\d{3,4}-?\\d{4}", "\\(?\\d{3}\\)?[ .-]?\\d{3}[ .-]?\\d{4}"), "g"],
    [T("웹 주소", "URL"), "https?:\\/\\/[^\\s]+", "g"],
    [T("날짜", "Date"), "(?<year>\\d{4})-(?<month>\\d{2})-(?<day>\\d{2})", "g"],
    T(["한글만", "[가-힣]+", "g"], ["Repeated word", "\\b(\\w+)\\s+\\1\\b", "gi"]),
  ];
  const SAMPLE = T("문의: hello@example.com, 010-1234-5678\n예약일 2027-01-15, 변경은 2027-01-10까지\n자세한 내용은 https://www.example.com/help 를 보세요.",
    "Contact: hello@example.com, (555) 123-4567\nBooked for 2027-01-15, changes until 2027-01-10\nSee the the guide at https://www.example.com/help");

  // 반복이 겹친 정규식은 끝나지 않을 수 있어 따로 돌리고, 오래 걸리면 멈춤
  const SRC = `onmessage=(e)=>{const{re,flags,text,rep,limit}=e.data;try{const r=new RegExp(re,flags),out=[];let more=false;
if(flags.includes("g")){for(const m of text.matchAll(r)){if(out.length>=limit){more=true;break}out.push({i:m.index,t:m[0],g:m.slice(1),n:m.groups?{...m.groups}:null})}}
else{const m=r.exec(text);if(m)out.push({i:m.index,t:m[0],g:m.slice(1),n:m.groups?{...m.groups}:null})}
postMessage({out,more,replaced:rep===null?null:text.replace(new RegExp(re,flags),rep)})}catch(x){postMessage({error:x.message})}}`;
  const url = URL.createObjectURL(new Blob([SRC], { type: "text/javascript" }));
  let worker = null, limitTimer = 0, timer = 0;
  const stop = () => { clearTimeout(limitTimer); if (worker) worker.terminate(); worker = null; };
  const flags = () => [...document.querySelectorAll("[data-flag]")].filter((c) => c.checked).map((c) => c.dataset.flag).join("");

  function paint(list) {
    const text = $("text").value, box = document.createElement("div");
    let at = 0;
    list.forEach((m, k) => {
      box.append(text.slice(at, m.i));
      const el = document.createElement("mark");
      el.className = m.t ? "m" + (k % 2) : "z";
      el.textContent = m.t;
      box.append(el);
      at = m.i + m.t.length;
    });
    box.append(text.slice(at) + "\n");
    $("back").replaceChildren(box);
    sync();
  }
  const sync = () => { $("back").scrollTop = $("text").scrollTop; };
  function table(list) {
    $("list").hidden = !list.length;
    if (!list.length) return $("list").replaceChildren();
    const names = list[0].n ? Object.keys(list[0].n) : [];
    const t = document.createElement("table"), groups = list.some((m) => m.g.length);
    t.className = "table";
    const tr = (cells, tag) => { const r = document.createElement("tr"); cells.forEach((c) => { const d = document.createElement(tag); d.append(c); r.append(d); }); t.append(r); };
    const code = (s) => { const c = document.createElement("code"); c.textContent = s === undefined ? T("없음", "none") : s === "" ? T("(빈 글자)", "(empty)") : s; return c; };
    tr(["#", T("일치한 글", "Match"), T("위치", "Position"), ...(groups ? [T("그룹", "Groups")] : [])], "th");
    list.slice(0, SHOW).forEach((m, k) => {
      const g = document.createElement("div");
      m.g.forEach((v, i) => { const p = document.createElement("div"); p.append(`$${i + 1} `, code(v)); g.append(p); });
      if (names.length) for (const n of names) { const p = document.createElement("div"); p.append(`${n} `, code(m.n[n])); g.append(p); }
      tr([String(k + 1), code(m.t), fmt(m.i), ...(groups ? [g] : [])], "td");
    });
    $("list").replaceChildren(t);
  }
  function result(msg, cls, list = []) {
    $("msg").className = "note" + (cls ? " " + cls : "");
    $("msg").textContent = msg;
    $("re").toggleAttribute("aria-invalid", false);
    if (cls === "msg-over") $("re").setAttribute("aria-invalid", "true");
    paint(list); table(list);
  }
  function run() {
    stop();
    const re = $("re").value, text = $("text").value, f = flags(), rep = $("rep").value;
    $("flags").textContent = f;
    $("rep-box").hidden = true;
    if (!re) return result(HINT, "");
    try { new RegExp(re, f); } catch (e) { return result(T("정규식이 올바르지 않아요: ", "Invalid regular expression: ") + e.message.replace(/^Invalid regular expression: /, ""), "msg-over"); }
    if (!text) return result(T("정규식은 올바르게 썼어요. 찾을 글을 넣어 보세요", "The pattern is valid. Now enter some text"), "");
    worker = new Worker(url);
    worker.onmessage = ({ data: d }) => {
      stop();
      if (d.error) return result(d.error, "msg-over");
      const n = d.out.length;
      result(n ? T(`${fmt(n)}${d.more ? "개 넘게" : "개"} 찾았어요`, `${fmt(n)}${d.more ? "+" : ""} ${n === 1 ? "match" : "matches"}`) + (n > SHOW ? T(` · 목록은 ${SHOW}개까지 보여요`, ` · first ${SHOW} listed`) : "") : T("일치하는 부분이 없어요", "No matches"), n ? "msg-ok" : "", d.out);
      if (d.replaced !== null) { $("rep-box").hidden = false; $("rep-out").value = d.replaced; }
    };
    limitTimer = setTimeout(() => { stop(); result(T("2초가 넘어 멈췄어요. (a+)+처럼 반복 안에 반복이 있는지 확인해 보세요", "Stopped after 2 seconds. Check for nested repeats such as (a+)+"), "msg-over"); }, 2000);
    worker.postMessage({ re, flags: f, text, rep: rep === "" ? null : rep, limit: LIMIT });
  }
  const soon = () => { clearTimeout(timer); timer = setTimeout(run, 60); };
  const setFlags = (f) => document.querySelectorAll("[data-flag]").forEach((c) => (c.checked = f.includes(c.dataset.flag)));

  // 코드에서 복사한 /패턴/플래그 를 붙여넣으면 나눠서 넣음
  $("re").addEventListener("paste", (e) => {
    const m = /^\/(.+)\/([a-z]*)$/.exec((e.clipboardData.getData("text") || "").trim());
    if (!m || $("re").value) return;
    e.preventDefault();
    $("re").value = m[1];
    setFlags(m[2]);
    run();
  });
  $("text").addEventListener("input", () => { paint([]); soon(); });
  $("text").addEventListener("scroll", sync, { passive: true });
  ["re", "rep"].forEach((id) => $(id).addEventListener("input", soon));
  document.querySelectorAll("[data-flag]").forEach((c) => c.addEventListener("change", run));
  PRESETS.forEach(([name, re, f]) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "btn"; b.textContent = name;
    b.addEventListener("click", () => { $("re").value = re; setFlags(f); if (!$("text").value) $("text").value = SAMPLE; run(); });
    $("presets").append(b);
  });
  $("copy").addEventListener("click", () => copy($("rep-out").value));
})();
