(() => {
  "use strict";
  const { $, T, fmt, store } = window.MS;
  const D = window.MSDate;
  const ANIMALS = T(["원숭이", "닭", "개", "돼지", "쥐", "소", "호랑이", "토끼", "용", "뱀", "말", "양"],
    ["Monkey", "Rooster", "Dog", "Pig", "Rat", "Ox", "Tiger", "Rabbit", "Dragon", "Snake", "Horse", "Sheep"]);
  const GANJI = ["신", "유", "술", "해", "자", "축", "인", "묘", "진", "사", "오", "미"];

  // 해당 연도의 생일 (2월 29일생은 평년에 3월 1일)
  const birthdayIn = (y, b) => (b.m === 2 && b.d === 29 && !D.isLeap(y) ? D.make(y, 3, 1) : D.make(y, b.m, b.d));

  function render() {
    const birth = D.parse($("birth").value);
    const base = D.parse($("base").value) ?? D.today();
    $("out").hidden = $("err").hidden = true;
    $("empty").hidden = !!birth;
    if (!birth) return;
    if (birth > base) {
      $("err").hidden = false;
      $("err").textContent = T("생년월일이 기준일보다 뒤에 있어요. 날짜를 확인해 주세요.", "The date of birth is after the reference date. Please check the dates.");
      return;
    }
    store.set("age", $("birth").value);
    const b = D.parts(birth), t = D.parts(base);
    let age = t.y - b.y;
    const bdayThisYear = birthdayIn(t.y, b);
    if (base < bdayThisYear) age--;
    const isToday = base === bdayThisYear;

    let next = bdayThisYear >= base ? bdayThisYear : birthdayIn(t.y + 1, b);
    const nextAge = D.parts(next).y - b.y;
    const left = next - base;

    $("v-age").textContent = age;
    $("s-age").textContent = isToday ? T("오늘이 생일이에요 🎉", "It's the birthday 🎉") : T("", "As of ") + D.label(base).replace(/ \([^)]+\)$/, "") + T(" 기준", "");
    $("v-year").textContent = t.y - b.y;
    $("v-korean").textContent = t.y - b.y + 1;
    $("d-zodiac").textContent = T(`${ANIMALS[b.y % 12]}띠 (${GANJI[b.y % 12]}년)`, ANIMALS[b.y % 12]);
    $("d-next").textContent = isToday ? T(`오늘 · 만 ${age}세`, `Today · turns ${age}`) : `${D.label(next)} · ` + T(`${fmt(left)}일 남음 · 만 ${nextAge}세`, `${fmt(left)} ${left === 1 ? "day" : "days"} left · turns ${nextAge}`);
    $("d-days").textContent = T(`${fmt(base - birth + 1)}일째`, `Day ${fmt(base - birth + 1)}`);
    $("out").hidden = false;
  }

  $("base").value = D.iso(D.today());
  const saved = store.get("age");
  if (saved) $("birth").value = saved;
  ["input", "change"].forEach((ev) => { $("birth").addEventListener(ev, render); $("base").addEventListener(ev, render); });
  render();
})();
