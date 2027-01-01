(() => {
  "use strict";
  const { $, T } = window.MS;
  const w = (t) => t.split(" ");
  const WORDS = {
    cute: [w("말랑한 포근한 졸린 통통한 수줍은 아기 꼬마 동그란 보송한 몽글한 새침한 해맑은 폴짝 뒹굴 방긋 쪼꼬미 달콤한 촉촉한 살랑 총총 깜찍한 배부른 까칠한 하품하는 간식먹는 낮잠자는"),
      w("토끼 고양이 강아지 햄스터 다람쥐 펭귄 판다 수달 여우 병아리 오리 고슴도치 알파카 코알라 물범 젤리 푸딩 마카롱 찹쌀떡 식빵 쿠키 복숭아 딸기 감자 만두 도토리 솜사탕 구름 콩 붕어빵")],
    funny: [w("출근한 퇴근한 배고픈 월급받은 늦잠잔 야식먹는 다이어트중인 길잃은 춤추는 진지한 억울한 당황한 뛰쳐나온 숨어있는 충전중인 로딩중인 눈치보는 이불속 냉장고앞 지각한 계획만세운 내일부터하는 소파와한몸인 갑자기나타난"),
      w("감자 고구마 만두 김밥 떡볶이 라면 두부 콩나물 단무지 오징어 문어 거북이 하마 너구리 비둘기 펭귄 선인장 양말 슬리퍼 리모컨 돌멩이 옥수수 치킨 붕어빵 호랑이 외계인 로봇 낙타")],
    calm: [w("새벽 달빛 고요한 느린 푸른 겨울 여름밤 가을 봄날의 비오는 노을진 흐린 잔잔한 오래된 따스한 별빛 하얀 깊은 먼 첫눈 은은한 바람부는 나른한 투명한"),
      w("바다 숲 산책 편지 정원 서재 파도 물결 안개 하늘 새벽 언덕 호수 책방 우산 라디오 기차 창가 노래 별 온도 계절 기록 풍경 섬 등대")],
    cool: [w("검은 붉은 은빛 황금 고독한 전설의 폭풍 번개 강철 그림자 심야의 불꽃 얼음 무적의 최후의 질주하는 침묵의 푸른 백야의 천둥 냉철한 자유로운"),
      w("늑대 매 용 호랑이 사자 표범 독수리 기사 검객 사냥꾼 방랑자 파수꾼 탐험가 항해사 마법사 궁수 지휘관 추적자 수호자 혜성 유성 칼날 화살 왕")],
    en: [w("Sleepy Happy Lucky Tiny Fluffy Sunny Misty Silent Brave Swift Lazy Cosmic Velvet Golden Frosty Mellow Jolly Clever Wild Neon Rusty Hidden Gentle Electric"),
      w("Panda Otter Fox Rabbit Tiger Whale Penguin Koala Falcon Wolf Peach Cookie Muffin Pickle Waffle Cloud Comet River Forest Moon Rocket Pixel Ranger Pirate")],
  };
  const COUNT = 12;
  let style = document.documentElement.lang === "en" ? "en" : "cute";
  const pick = (l) => l[Math.floor(Math.random() * l.length)];
  const len = (t) => [...t].length;

  function make() {
    document.querySelectorAll("[data-style]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.style === style)));
    const [front, back] = WORDS[style];
    const word = $("word").value.replace(/\s+/g, ""), max = Number($("max").value), digits = $("digits").checked;
    const set = new Set();
    for (let i = 0; i < 3000 && set.size < COUNT; i++) {
      const a = pick(front), b = word || pick(back);
      if (a === b) continue;
      const n = a + b + (digits ? String(Math.floor(Math.random() * 90) + 10) : "");
      if (!max || len(n) <= max) set.add(n);
    }
    $("list").replaceChildren(...[...set].map((n) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "nick"; b.dataset.copy = n; b.textContent = n;
      return b;
    }));
    $("msg").textContent = set.size === COUNT ? "" : set.size
      ? T("조건에 맞는 조합이 적어요. 글자 수를 늘리면 더 많이 나와요.", "Few names fit. Allow more characters to see more.")
      : T("조건에 맞는 닉네임이 없어요. 글자 수를 늘리거나 단어를 줄여 보세요.", "No names fit. Allow more characters or use a shorter word.");
  }

  $("style").addEventListener("click", (e) => { const b = e.target.closest("[data-style]"); if (b) { style = b.dataset.style; make(); } });
  $("go").addEventListener("click", make);
  $("word").addEventListener("input", make);
  ["max", "digits"].forEach((id) => $(id).addEventListener("change", make));
  make();
})();
