/**
 * SNS·쇼츠 마케팅 '시범 시나리오' 예시 (4채널).
 *
 * 실제로 촬영·게시한 것이 아니라, 마케팅 방식을 내부에서 이해하고 연습하기 위한 가상 예시다.
 * 화면에는 항상 INTERNAL_NOTE를 함께 표시한다.
 */

export const INTERNAL_NOTE = "※ 내부 시연용 가상 시나리오 예시입니다 (정식 오픈 시 실제 촬영·실채널 게시 연동)";

export type MarketingScenario = {
  channel: string;
  badge: string;
  utmSource: string;
  title: string;
  hook: string;
  length: string;
  scenes: string[];
  script: string;
  hashtags: string[];
  cta: string;
};

export const MARKETING_SCENARIOS: MarketingScenario[] = [
  {
    channel: "유튜브 쇼츠",
    badge: "YouTube Shorts",
    utmSource: "youtube_shorts",
    title: "서울에서 2시간, 신호가 끊기는 마을",
    hook: "첫 3초: 계곡 물소리만 들리는 화면 + 자막 ‘여기 신호 두 칸’",
    length: "20초",
    scenes: [
      "0~3초 계곡 물소리, 휴대폰 신호 ‘두 칸’ 클로즈업",
      "3~9초 마을 길 따라 걷는 발, 처마와 돌담",
      "9~15초 숙소 문 열고 들어가는 장면, 창밖 산",
      "15~20초 마당에 앉아 커피, 자막 ‘이번 주말, 여기 어때요’",
    ],
    script:
      "서울에서 두 시간.\n여기 오면 휴대폰 신호가 두 칸으로 줄어요.\n대신 물소리가 커집니다.\n마을 숙소 여덟 동, 캠핑, 글램핑까지.\n이번 주말, 여기 어때요.\n봉명리 여행.",
    hashtags: ["#봉명리여행", "#횡성여행", "#산촌마을", "#주말여행", "#캠핑", "#글램핑", "#강원도여행", "#숲속숙소"],
    cta: "프로필 링크에서 날짜 확인",
  },
  {
    channel: "인스타그램 릴스",
    badge: "Instagram Reels",
    utmSource: "instagram_reels",
    title: "마당 있는 마을 숙소, 하루만 빌려봤습니다",
    hook: "첫 장면: 마당 잔디 위에 놓인 돗자리와 커피 두 잔",
    length: "15초",
    scenes: [
      "0~3초 마당 잔디, 돗자리, 커피",
      "3~8초 방 안: 이불 개는 손, 창문 열리는 장면",
      "8~12초 부엌에서 라면 끓이는 소리",
      "12~15초 밤 마당, 조명 켜진 처마",
    ],
    script:
      "마당이 있는 마을 숙소.\n방은 한옥, 부엌은 따로, 밤에는 마당에 불을 켭니다.\n여섯 명까지 자고, 아침엔 마을 식당.\n하루만 빌려보세요.\n봉명리 여행.",
    hashtags: ["#봉명리여행", "#한옥숙소", "#마당있는집", "#감성숙소", "#횡성펜션", "#단체숙소", "#주말여행"],
    cta: "저장해 두고 주말에 보세요",
  },
  {
    channel: "틱톡",
    badge: "TikTok",
    utmSource: "tiktok",
    title: "여기 뭐 하는 데야? 하고 들어왔다가 하루 묵고 갑니다",
    hook: "첫 장면: 표지판 ‘봉명리’ 클로즈업, 손으로 톡톡",
    length: "18초",
    scenes: [
      "0~3초 마을 표지판, 걸어 들어오는 발",
      "3~8초 화덕 앞에서 팬케이크 뒤집는 장면",
      "8~13초 계곡에 발 담그기, 웃는 얼굴",
      "13~18초 밤 텐트 조명, 자막 ‘여기 뭐 하는 데야’",
    ],
    script:
      "여기 뭐 하는 데야?\n하고 들어왔는데,\n화덕에 팬케이크 굽고,\n계곡에 발 담그고,\n밤엔 텐트 조명 켜고 잤습니다.\n봉명리, 횡성.",
    hashtags: ["#봉명리여행", "#틱톡여행", "#횡성", "#캠핑스타그램", "#계곡", "#화전마을", "#숨은여행지"],
    cta: "위치 ‘봉명리’ 검색",
  },
  {
    channel: "스레드",
    badge: "Threads",
    utmSource: "threads",
    title: "요즘 예약이 예전 같지 않으신가요? (집주인용)",
    hook: "글 3줄 + 마을 마당 사진 1장",
    length: "글 3줄",
    scenes: [
      "사진 1장: 마을 마당과 숙소 동 (goradei-1)",
      "본문: 3줄 + 링크",
    ],
    script:
      "빈 방이 아까울 때가 있습니다.\n예약·응대·청소까지 맡기고 수수료는 맡긴 범위만큼만.\n상담은 무료이고, 진행하지 않으셔도 됩니다.\n→ 봉명리 여행 파트너 안내",
    hashtags: ["#펜션위탁", "#빈방활용", "#세컨하우스", "#농촌체험마을", "#횡성"],
    cta: "파트너 안내 페이지 링크",
  },
];

export function scenarioLink(baseUrl: string, scenario: MarketingScenario, path = "/"): string {
  return `${baseUrl}${path}?utm_source=${scenario.utmSource}&utm_medium=social&utm_campaign=bongmyeong_demo`;
}
