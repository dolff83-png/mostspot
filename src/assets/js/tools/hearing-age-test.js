(() => {
  "use strict";
  const { $, T, fmt } = window.MS;
  const FREQ = [8000, 10000, 12000, 13000, 14000, 15000, 16000, 17000, 18000, 19000, 20000];
  let ctx = null, now = null, steps = [], at = -1, played = false, top = 0, miss = 0, lied = false;
  const hz = (f) => fmt(f) + "Hz";
  function silence() {
    if (!now) return;
    const t = ctx.currentTime;
    now.gain.gain.cancelScheduledValues(t); now.gain.gain.setTargetAtTime(0, t, 0.02);
    now.osc.stop(t + 0.15);
    now = null;
  }
  // 갑자기 시작하면 '딱' 소리가 나므로 서서히 켜고 끔. f 가 0 이면 소리 없는 회차
  async function tone(f) {
    ctx ||= new AudioContext();
    await ctx.resume();
    silence();
    const osc = ctx.createOscillator(), gain = ctx.createGain(), t = ctx.currentTime + 0.03, v = f === 1000 ? 0.06 : f ? 0.2 : 0;
    osc.frequency.value = f || 1000;
    gain.gain.setValueAtTime(0, t); gain.gain.linearRampToValueAtTime(v, t + 0.1); gain.gain.setValueAtTime(v, t + 1.9); gain.gain.linearRampToValueAtTime(0, t + 2);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t); osc.stop(t + 2.1);
    now = { osc, gain };
    osc.onended = () => { if (now?.osc === osc) now = null; };
  }
  const answers = (on) => { $("yes").disabled = $("no").disabled = !on; };
  function ready() {
    at = -1; played = false; top = miss = 0; lied = false;
    steps = [...FREQ];
    steps.splice(1 + Math.floor(Math.random() * 3), 0, 0); // 소리 없는 회차를 하나 섞음
    $("step").textContent = T("1단계 · 소리 크기 맞추기", "Step 1 · Set the volume");
    $("big").textContent = T("이어폰을 끼고 기기 소리를 작게 줄인 뒤 시작하세요", "Put on earphones and turn your volume down before you start");
    $("play").textContent = T("기준 소리 듣기", "Play reference tone");
    $("msg").textContent = T("기준 소리가 편안하게 들리면 '들려요'를 누르세요", "When the reference tone is comfortable to hear, press I hear it");
    $("play").hidden = $("ans").hidden = false; $("again").hidden = true;
    answers(false);
  }
  function step() {
    played = false;
    $("step").textContent = T(`2단계 · ${at + 1}번째 소리`, `Step 2 · Tone ${at + 1}`);
    $("big").textContent = T("소리를 듣고 답하세요", "Listen, then answer");
    $("play").textContent = T("소리 듣기", "Play tone");
    $("msg").textContent = T("점점 높은 소리가 나와요. 소리 크기는 그대로 두세요", "Tones get higher and higher. Leave the volume as it is");
    answers(false);
    tone(steps[at]).then(() => { played = true; answers(true); });
  }
  function finish() {
    silence();
    const age = top >= 19000 ? T("10대", "your teens") : top >= 17000 ? T("20대", "your 20s") : top >= 16000 ? T("30대", "your 30s") : top >= 14000 ? T("40대", "your 40s") : top >= 12000 ? T("50대", "your 50s") : T("60대 이상", "your 60s or older");
    $("step").textContent = T("결과", "Result");
    $("big").textContent = top ? T(`청력 나이는 ${age}예요`, `Your ears sound like you are in ${age}`) : T("높은 소리를 듣지 못했어요", "You did not hear any of the high tones");
    $("msg").textContent = (top ? T(`${hz(top)}까지 들었어요. 이어폰과 기기 성능에 따라 달라질 수 있어요.`, `You heard up to ${hz(top)}. Your earphones and device also affect the result.`) : T("이어폰 연결과 소리 크기를 확인하고 다시 해 보세요.", "Check your earphones and volume, then try again."))
      + (lied ? T(" 소리가 없는 회차에서도 들린다고 답해서 결과가 정확하지 않을 수 있어요.", " You also answered that you heard the silent round, so this may not be accurate.") : "");
    $("play").hidden = $("ans").hidden = true; $("again").hidden = false;
  }
  function answer(yes) {
    if (!played) return;
    silence();
    if (at < 0) {
      if (!yes) { $("msg").textContent = T("소리를 조금만 키우고 다시 들어 보세요", "Turn the volume up slightly and play it again"); return; }
    } else if (!steps[at]) lied = yes;
    else if (yes) { top = steps[at]; miss = 0; } else miss++;
    at++;
    if (at >= steps.length || miss >= 2) finish(); else step(); // 이어서 두 번 못 들으면 끝
  }
  $("play").addEventListener("click", () => tone(at < 0 ? 1000 : steps[at]).then(() => { played = true; answers(true); }).catch(() => { $("msg").textContent = T("이 브라우저에서는 소리를 낼 수 없어요", "This browser cannot play the tone"); }));
  $("yes").addEventListener("click", () => answer(true));
  $("no").addEventListener("click", () => answer(false));
  $("again").addEventListener("click", ready);
  window.addEventListener("pagehide", silence);
  ready();
})();
