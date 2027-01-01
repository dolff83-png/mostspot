(() => {
  "use strict";
  const { $, T, copy } = window.MS;
  const { shuffle, roster } = window.MSRand;
  const s = { by: "teams", n: 4, lead: false };
  let teams = [];
  $("by").value = s.by; $("n").value = s.n; $("lead").checked = s.lead;
  const people = (n) => T(`${n}명`, `${n} ${n === 1 ? "person" : "people"}`), title = (i) => T(`${i + 1}팀`, `Team ${i + 1}`);
  function guide() {
    const n = names().length, v = Math.floor(+$("n").value);
    $("n-label").textContent = $("by").value === "teams" ? T("팀 수", "Number of teams") : T("한 팀 인원", "People per team");
    if (!n || !(v > 0)) { $("msg").textContent = ""; return; }
    const k = count(n, v), lo = Math.floor(n / k), hi = Math.ceil(n / k);
    $("msg").textContent = k > n ? "" : T(`${n}명 → ${k}팀, 한 팀 ${lo === hi ? lo : `${lo}~${hi}`}명`, `${people(n)} → ${k} ${k === 1 ? "team" : "teams"} of ${lo === hi ? lo : `${lo}–${hi}`}`);
  }
  // 한 팀 인원 기준이면 그 인원을 넘지 않도록 팀 수를 올림
  const count = (n, v) => ($("by").value === "teams" ? v : Math.ceil(n / v));
  const names = roster(() => guide());
  function go() {
    const list = names(), v = Math.floor(+$("n").value), k = count(list.length, v);
    const err = list.length < 2 ? T("명단을 2명 이상 입력하세요", "Enter at least 2 names") : !(v > 0) ? T("숫자를 입력하세요", "Enter a number") : k > list.length ? T("팀 수가 사람 수보다 많아요", "There are more teams than people") : "";
    if (err) { $("msg").textContent = err; return; }
    teams = Array.from({ length: k }, () => []);
    shuffle(list).forEach((name, i) => teams[i % k].push(name)); // 팀 인원 차이는 많아야 1명
    draw();
    guide();
  }
  function draw() {
    const lead = $("lead").checked;
    $("teams").replaceChildren(...teams.map((t, i) => {
      const box = document.createElement("section"), h = document.createElement("h3"), ul = document.createElement("ul");
      h.textContent = `${title(i)} · ${people(t.length)}`;
      ul.append(...t.map((name, j) => {
        const li = document.createElement("li");
        li.textContent = name;
        if (lead && !j) { const b = document.createElement("b"); b.textContent = T("팀장", "Leader"); li.append(b); }
        return li;
      }));
      box.append(h, ul);
      return box;
    }));
    $("copy").hidden = !teams.length;
  }
  $("go").addEventListener("click", go);
  ["by", "n"].forEach((id) => $(id).addEventListener("input", guide));
  $("lead").addEventListener("change", draw);
  $("copy").addEventListener("click", () => copy(teams.map((t, i) => `[${title(i)}] ${t.map((n, j) => n + ($("lead").checked && !j ? T("(팀장)", " (leader)") : "")).join(", ")}`).join("\n")));
  guide();
})();
