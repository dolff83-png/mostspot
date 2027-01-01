(() => {
  "use strict";
  const { $, T, fmt } = window.MS;
  const X = window.MSTest, WHAT = T("마이크", "microphone");
  let stream = null, ctx = null, raf = 0, rec = null, url = "", job = 0;
  const say = (t, c = "") => { $("msg").className = "note" + (c ? " " + c : ""); $("msg").textContent = t; };
  function close() {
    job++;
    cancelAnimationFrame(raf);
    if (rec && rec.state !== "inactive") { rec.onstop = null; rec.stop(); }
    rec = null;
    stream?.getTracks().forEach((t) => t.stop());
    ctx?.close();
    stream = ctx = null;
    $("rec").disabled = false;
    $("rec").textContent = T("5초 녹음해서 들어 보기", "Record 5 seconds and listen");
  }
  async function open(id) {
    close();
    const my = job;
    $("start").disabled = true;
    say(T("마이크를 여는 중이에요…", "Opening the microphone…"));
    try {
      // 들어오는 소리를 그대로 보려고 잡음 제거 등은 끔
      const s = await X.media({ audio: { ...(id ? { deviceId: { exact: id } } : {}), echoCancellation: false, noiseSuppression: false, autoGainControl: false } }, WHAT);
      if (my !== job) return s.getTracks().forEach((t) => t.stop());
      stream = s;
      const track = s.getAudioTracks()[0], set = track.getSettings();
      ctx = new AudioContext();
      await ctx.resume();
      const an = ctx.createAnalyser();
      an.fftSize = 2048;
      ctx.createMediaStreamSource(s).connect(an);
      await X.devices($("dev"), "audioinput", set.deviceId);
      X.rows($("info"), [[T("이름", "Name"), track.label || "-"], [T("샘플 속도", "Sample rate"), fmt(set.sampleRate || ctx.sampleRate) + "Hz"], [T("채널", "Channels"), set.channelCount === 2 ? T("2 (스테레오)", "2 (stereo)") : set.channelCount === 1 ? T("1 (모노)", "1 (mono)") : String(set.channelCount || "-")]]);
      $("panel").hidden = $("stop").hidden = false; $("start").hidden = true;
      say(T("말을 해 보세요. 막대가 움직이면 정상이에요", "Say something. If the bar moves, your microphone works"));
      track.onended = () => { if (stream === s) { stop(); say(T("마이크 연결이 끊겼어요", "The microphone was disconnected"), "msg-over"); } };
      loop(an);
    } catch (e) { if (my === job) { stop(); say(e.message, "msg-over"); } }
    $("start").disabled = false;
  }
  function loop(an) {
    const buf = new Float32Array(an.fftSize), c = $("wave"), g = c.getContext("2d");
    let heard = false, since = performance.now(), level = 0;
    const draw = () => {
      an.getFloatTimeDomainData(buf);
      let sum = 0;
      for (const v of buf) sum += v * v;
      const db = 20 * Math.log10(Math.sqrt(sum / buf.length) || 1e-6), now = Math.min(100, Math.max(0, ((db + 60) / 55) * 100));
      level = now > level ? now : level * 0.92 + now * 0.08;
      $("bar").style.width = level + "%";
      $("bar").style.setProperty("--w", level > 1 ? 10000 / level + "%" : "100%");
      $("meter").setAttribute("aria-valuenow", Math.round(level));
      g.clearRect(0, 0, c.width, c.height);
      g.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue("--primary");
      g.lineWidth = 3;
      g.beginPath();
      for (let i = 0; i < buf.length; i += 2) g.lineTo((i / buf.length) * c.width, c.height / 2 - buf[i] * c.height * 0.48);
      g.stroke();
      if (!heard && now > 25) { heard = true; say(T("소리가 잘 들어오고 있어요", "Your microphone is picking up sound"), "msg-ok"); }
      if (!heard && since && performance.now() - since > 5000) { since = 0; say(T("소리가 거의 들어오지 않아요. 음소거 버튼과 선택한 마이크를 확인하세요", "Almost no sound is coming in. Check the mute switch and the selected microphone"), "msg-over"); }
      raf = requestAnimationFrame(draw);
    };
    draw();
  }
  function stop() { close(); $("panel").hidden = $("stop").hidden = true; $("start").hidden = false; say(T("마이크를 껐어요", "The microphone is off")); }
  $("start").addEventListener("click", () => open());
  $("stop").addEventListener("click", stop);
  $("dev").addEventListener("change", () => open($("dev").value));
  $("rec").addEventListener("click", () => {
    if (!stream) return;
    if (!window.MediaRecorder) return say(T("이 브라우저는 녹음을 지원하지 않아요", "This browser does not support recording"), "msg-over");
    const parts = [], my = (rec = new MediaRecorder(stream));
    my.ondataavailable = (e) => parts.push(e.data);
    my.onstop = () => {
      URL.revokeObjectURL(url);
      url = URL.createObjectURL(new Blob(parts, { type: my.mimeType }));
      $("play").src = url; $("play").hidden = false;
      $("rec").disabled = false;
      $("rec").textContent = T("다시 녹음하기", "Record again");
      $("play").play().catch(() => {});
    };
    $("play").pause();
    $("rec").disabled = true;
    my.start();
    let n = 5;
    const count = () => { if (rec !== my) return; if (!n) return my.stop(); $("rec").textContent = T(`녹음 중… ${n}초`, `Recording… ${n}s`); n--; setTimeout(count, 1000); };
    count();
  });
  window.addEventListener("pagehide", close);
})();
