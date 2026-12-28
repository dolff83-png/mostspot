(() => {
  "use strict";
  const { $, T, fmt, toast, copy, store } = window.MS;
  const ta = $("text");
  const KEY = "char-count";
  const state = { basis: "all", goal: 0, byteMode: "kr2", undo: null };
  const PRESETS = [500, 1000, 1500, 2000];

  // 눈에 보이는 글자 단위로 나누기 (이모지·조합 문자를 1자로)
  const seg = typeof Intl !== "undefined" && Intl.Segmenter ? new Intl.Segmenter("ko", { granularity: "grapheme" }) : null;
  const graphemes = (s) => (seg ? Array.from(seg.segment(s), (x) => x.segment) : Array.from(s));

  function bytesKr2(chars) {
    let n = 0;
    for (const ch of chars) {
      if (ch === "\n") n += 2; // 줄바꿈(CRLF) 2바이트
      else if (ch.length === 1 && ch.charCodeAt(0) < 128) n += 1; // 영문·숫자·공백·기호
      else n += 2; // 한글·한자·그 밖의 문자
    }
    return n;
  }

  function analyze(raw) {
    const text = raw.replace(/\r\n?/g, "\n");
    const chars = graphemes(text);
    const all = chars.length;
    const nospace = chars.filter((c) => !/^\s+$/.test(c)).length;
    const bytes = state.byteMode === "utf8" ? new TextEncoder().encode(text).length : bytesKr2(chars);
    const trimmed = text.trim();
    return {
      all, nospace, bytes,
      words: trimmed ? trimmed.split(/\s+/).length : 0,
      lines: text ? text.split("\n").length : 0,
      paras: trimmed ? trimmed.split(/\n\s*\n/).filter((p) => p.trim()).length : 0,
      hangul: (text.match(/[가-힣ㄱ-ㅎㅏ-ㅣ]/g) || []).length,
      latin: (text.match(/[A-Za-z]/g) || []).length,
      digit: (text.match(/[0-9]/g) || []).length,
      space: all - nospace,
      paper: all ? Math.ceil(all / 200) : 0,
    };
  }

  function render() {
    const r = analyze(ta.value);
    $("v-all").textContent = fmt(r.all);
    $("v-nospace").textContent = fmt(r.nospace);
    $("v-bytes").textContent = fmt(r.bytes);
    $("k-bytes").textContent = state.byteMode === "utf8" ? T("바이트 (UTF-8)", "Bytes (UTF-8)") : T("바이트", "Bytes");
    $("d-words").textContent = fmt(r.words) + T("개", "");
    $("d-lines").textContent = fmt(r.lines) + T("줄", "");
    $("d-paras").textContent = fmt(r.paras) + T("개", "");
    $("d-hangul").textContent = fmt(r.hangul) + T("자", "");
    $("d-latin").textContent = fmt(r.latin) + T("자", "");
    $("d-digit").textContent = fmt(r.digit) + T("자", "");
    $("d-space").textContent = fmt(r.space) + T("자", "");
    $("d-paper").textContent = (r.paper ? T("약 ", "about ") : "") + fmt(r.paper) + T("매", "");

    const unit = state.basis === "bytes" ? T("바이트", " bytes") : T("자", " characters");
    $("goal-unit").textContent = unit.trim();
    const msg = $("goal-msg");
    msg.className = "note";
    if (!state.goal) {
      $("bar").hidden = true;
      msg.textContent = T("자기소개서 문항의 제한 글자수를 넣어 보세요.", "Enter the limit you need to stay within.");
    } else {
      const cur = r[state.basis];
      const pct = Math.min(100, (cur / state.goal) * 100);
      $("bar").hidden = false;
      $("bar-fill").style.width = pct + "%";
      $("bar-fill").style.background = cur > state.goal ? "var(--danger)" : "var(--primary)";
      if (cur > state.goal) {
        msg.classList.add("msg-over");
        msg.textContent = `${fmt(cur - state.goal)}${unit} ${T("초과했어요", "over")} (${fmt(cur)} / ${fmt(state.goal)})`;
      } else if (cur === state.goal) {
        msg.classList.add("msg-ok");
        msg.textContent = T(`목표 ${fmt(state.goal)}${unit}를 정확히 채웠어요`, `Exactly on target: ${fmt(state.goal)}${unit}`);
      } else {
        msg.textContent = `${fmt(state.goal - cur)}${unit} ${T("더 쓸 수 있어요", "left")} (${fmt(cur)} / ${fmt(state.goal)}, ${Math.floor(pct)}%)`;
      }
    }
    renderSelection();
  }

  function renderSelection() {
    const s = ta.value.slice(ta.selectionStart, ta.selectionEnd);
    const el = $("sel");
    if (s && document.activeElement === ta) {
      el.hidden = false;
      el.textContent = T("선택한 부분 ", "Selected: ") + fmt(graphemes(s.replace(/\r\n?/g, "\n")).length) + T("자", "");
    } else el.hidden = true;
  }

  let saveTimer;
  function saveNow() {
    clearTimeout(saveTimer);
    if (store.set(KEY, { text: ta.value, basis: state.basis, goal: state.goal, byteMode: state.byteMode }))
      $("status").textContent = ta.value ? T("자동 저장됨 · 이 브라우저에만 저장돼요", "Saved in this browser only") : T("입력한 내용은 이 브라우저에만 자동 저장돼요", "Your text is saved only in this browser");
  }
  const save = () => { clearTimeout(saveTimer); saveTimer = setTimeout(saveNow, 400); };
  window.addEventListener("pagehide", saveNow);

  function load() {
    const d = store.get(KEY);
    if (!d) return;
    ta.value = d.text || "";
    if (["all", "nospace", "bytes"].includes(d.basis)) state.basis = d.basis;
    if (d.goal > 0) state.goal = d.goal;
    if (["kr2", "utf8"].includes(d.byteMode)) state.byteMode = d.byteMode;
    if (ta.value) $("status").textContent = T("이전에 쓰던 글을 불러왔어요", "Your previous draft was restored");
  }

  function setText(v, keepUndo) {
    if (!keepUndo) {
      state.undo = ta.value;
      $("btn-undo").hidden = !state.undo || state.undo === v;
    }
    ta.value = v;
    render();
    save();
  }

  function syncControls() {
    document.querySelectorAll("[data-basis]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.basis === state.basis)));
    document.querySelectorAll("[data-bytemode]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.bytemode === state.byteMode)));
    document.querySelectorAll("[data-goal]").forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.goal) === state.goal)));
    $("goal").value = state.goal && !PRESETS.includes(state.goal) ? fmt(state.goal) : "";
  }

  ta.addEventListener("input", () => { $("btn-undo").hidden = true; render(); save(); });
  ["select", "keyup", "mouseup", "blur"].forEach((ev) => ta.addEventListener(ev, renderSelection));

  $("btn-copy").addEventListener("click", () => copy(ta.value));
  $("btn-clear").addEventListener("click", () => {
    if (ta.value) { setText(""); toast(T("지웠어요 · 되돌리기를 누르면 복구돼요", "Cleared · Press Undo to restore it")); }
    ta.focus();
  });
  $("btn-undo").addEventListener("click", () => {
    const prev = state.undo;
    state.undo = null;
    $("btn-undo").hidden = true;
    setText(prev || "", true);
  });

  document.querySelectorAll("[data-basis]").forEach((b) => b.addEventListener("click", () => { state.basis = b.dataset.basis; syncControls(); render(); save(); }));
  document.querySelectorAll("[data-bytemode]").forEach((b) => b.addEventListener("click", () => { state.byteMode = b.dataset.bytemode; syncControls(); render(); save(); }));
  document.querySelectorAll("[data-goal]").forEach((b) => b.addEventListener("click", () => {
    const g = Number(b.dataset.goal);
    state.goal = state.goal === g ? 0 : g;
    syncControls(); render(); save();
  }));
  $("goal").addEventListener("input", (e) => {
    state.goal = Math.min(Number(e.target.value.replace(/[^0-9]/g, "")) || 0, 1000000);
    document.querySelectorAll("[data-goal]").forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.goal) === state.goal)));
    render(); save();
  });
  $("goal").addEventListener("blur", syncControls);

  load(); syncControls(); render();
})();
