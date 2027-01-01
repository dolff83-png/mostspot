(() => {
  "use strict";
  const { $, T } = window.MS;
  const X = window.MSTest, WHAT = T("카메라", "camera"), video = $("video");
  let stream = null, timer = 0, job = 0;
  const say = (t, c = "") => { $("msg").className = "note" + (c ? " " + c : ""); $("msg").textContent = t; };
  function close() { job++; clearInterval(timer); stream?.getTracks().forEach((t) => t.stop()); stream = null; video.srcObject = null; }
  function stop() { close(); $("panel").hidden = $("stop").hidden = true; $("start").hidden = false; say(T("카메라를 껐어요", "The camera is off")); }
  async function open(id) {
    close();
    const my = job;
    $("start").disabled = true;
    say(T("카메라를 여는 중이에요…", "Opening the camera…"));
    try {
      const s = await X.media({ video: { ...(id ? { deviceId: { exact: id } } : { facingMode: "user" }), width: { ideal: 1920 }, height: { ideal: 1080 } } }, WHAT);
      if (my !== job) return s.getTracks().forEach((t) => t.stop());
      stream = s;
      const track = s.getVideoTracks()[0], set = track.getSettings();
      $("panel").hidden = $("stop").hidden = false; $("start").hidden = true;
      // 후면 카메라는 좌우를 뒤집지 않음
      $("mirror").checked = set.facingMode !== "environment"; flip();
      video.srcObject = s;
      await video.play();
      if (my !== job) return;
      await X.devices($("dev"), "videoinput", set.deviceId);
      say(T("화면이 보이면 정상이에요", "If you can see the picture, your camera works"), "msg-ok");
      // 실제로 받은 장면 수로 초당 프레임을 잼
      let last = video.getVideoPlaybackQuality?.().totalVideoFrames, at = performance.now();
      const info = (fps) => X.rows($("info"), [[T("이름", "Name"), track.label || "-"], [T("해상도", "Resolution"), `${video.videoWidth} × ${video.videoHeight} (${((video.videoWidth * video.videoHeight) / 1e6).toFixed(1)}MP)`], [T("초당 프레임", "Frame rate"), fps]]);
      info(T("재는 중…", "Measuring…"));
      timer = setInterval(() => {
        const n = video.getVideoPlaybackQuality?.().totalVideoFrames, t = performance.now();
        info(n === undefined ? Math.round(set.frameRate || 0) + "fps" : Math.round(((n - last) * 1000) / (t - at)) + "fps");
        last = n; at = t;
      }, 1000);
      track.onended = () => { if (stream === s) { stop(); say(T("카메라 연결이 끊겼어요", "The camera was disconnected"), "msg-over"); } };
    } catch (e) { if (my === job) { stop(); say(e.message, "msg-over"); } }
    $("start").disabled = false;
  }
  const flip = () => video.classList.toggle("flip", $("mirror").checked);
  $("start").addEventListener("click", () => open());
  $("stop").addEventListener("click", stop);
  $("dev").addEventListener("change", () => open($("dev").value));
  $("mirror").addEventListener("change", flip);
  $("shot").addEventListener("click", () => {
    if (!video.videoWidth) return;
    const c = document.createElement("canvas"), g = c.getContext("2d");
    c.width = video.videoWidth; c.height = video.videoHeight;
    if ($("mirror").checked) { g.translate(c.width, 0); g.scale(-1, 1); }
    g.drawImage(video, 0, 0);
    c.toBlob((b) => b && window.MSImg.download(b, "webcam.png"), "image/png");
  });
  window.addEventListener("pagehide", close);
})();
