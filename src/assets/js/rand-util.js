/* 뽑기 도구 공통: 치우침 없는 난수, 섞기, 이름 목록 입력칸 */
(() => {
  "use strict";
  const { $, T, toast } = window.MS;
  // 0 이상 n 미만. 나머지 연산의 치우침이 생기는 구간은 버리고 다시 뽑음
  function rand(n) {
    const a = new Uint32Array(1), limit = 4294967296 - (4294967296 % n);
    do crypto.getRandomValues(a); while (a[0] >= limit);
    return a[0] % n;
  }
  function shuffle(list) {
    const l = [...list];
    for (let i = l.length - 1; i > 0; i--) { const j = rand(i + 1); [l[i], l[j]] = [l[j], l[i]]; }
    return l;
  }
  const split = (text) => text.split(/[\n,\t]/).map((x) => x.trim()).filter(Boolean);
  const SAMPLE = T("김민준\n이서연\n박도윤\n최지우\n정하준\n강서현\n조은우\n윤하은\n장시우\n임지아\n한주원\n오수아", "Olivia\nLiam\nEmma\nNoah\nAva\nEthan\nMia\nLucas\nSophia\nMason\nIsla\nLeo");
  // 명단 입력칸(#names, #cnt, #sample). get() 은 이름 배열
  function roster(onChange = () => {}) {
    const box = $("names"), get = () => split(box.value);
    const changed = () => { const n = get().length; $("cnt").textContent = n ? T(`${n}명`, `${n}`) : ""; onChange(); };
    box.addEventListener("input", changed);
    $("sample").addEventListener("click", () => {
      if (get().length && box.value !== SAMPLE) return toast(T("명단을 지운 뒤 눌러 주세요", "Clear the list first"));
      box.value = SAMPLE; changed();
    });
    return get;
  }
  window.MSRand = { rand, shuffle, split, roster };
})();
