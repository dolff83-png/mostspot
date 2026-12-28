/*
 * 사이트 기본 설정
 * 빈칸("")으로 남은 항목은 빌드할 때 경고가 뜹니다. 애드센스 신청 전에 꼭 채우세요.
 */
module.exports = {
  name: "mostspot",
  url: "https://www.mostspot.com", // 끝에 / 없이
  tagline: "회원가입 없이 바로 쓰는 무료 온라인 도구 모음",
  description:
    "글자수 세기, 만 나이 계산기, 평수 변환, 이미지 용량 줄이기까지. 설치·회원가입 없이 브라우저에서 바로 쓰는 무료 온라인 도구 모음입니다.",

  // 문의 페이지·개인정보처리방침에 공개할 운영자 정보
  operator: "mostspot", // 운영자 이름 또는 상호명
  contactEmail: "mostjay83@naver.com",
  policyDate: "2026-12-26", // 개인정보처리방침·이용약관 시행일

  // 구글 애드센스
  //  client: 애드센스 게시자 ID (예: "ca-pub-1234567890123456")
  //          넣으면 모든 페이지 <head>에 애드센스 코드가, 루트에 ads.txt가 만들어집니다.
  //  slots : 승인 후 만든 광고 단위 ID. 비어 있으면 해당 위치에 광고 자리를 아예 만들지 않습니다.
  ads: {
    client: "ca-pub-1491223620328127",
    slots: {
      toolTop: "", // 도구 바로 아래
      toolBottom: "", // 설명 글 아래
    },
  },

  // 구글 서치 콘솔 HTML 태그 인증값 (content="..." 안의 값만). DNS로 인증했다면 비워 두세요.
  googleSiteVerification: "",
  naverSiteVerification: "25297c6fda5ab2c7729b7842920822156cb6e67b",
};
