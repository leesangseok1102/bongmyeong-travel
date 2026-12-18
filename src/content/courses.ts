/**
 * 코스(상품) 데이터.
 *
 * 지금은 봉명로 걷기 1개 코스만 둔다. 장소 정보는 실존하는 곳만 넣고,
 * 확인하지 못한 값(영업시간·요금)은 비워 두거나 "문의"로 적는다.
 * 확인 근거는 place.verified 에 남겨 두었다(2026-12-18 확인).
 */

export type CoursePlaceKind = "walk" | "spot" | "food" | "cafe" | "stay";

export type CoursePlace = {
  key: string;
  name: string;
  kind: CoursePlaceKind;
  address: string;
  phone?: string;
  note: string;
  verified: string;
  lat?: number;
  lng?: number;
};

export type CourseStop = {
  time: string;
  title: string;
  placeKey?: string;
  body: string;
  move?: string;
  cost?: string;
};

export type Course = {
  slug: string;
  title: string;
  oneLine: string;
  summary: string;
  duration: string;
  distance: string;
  difficulty: string;
  season: string;
  includes: string[];
  staySlugs: string[];
  places: CoursePlace[];
  stops: CourseStop[];
  costNote: string;
  sources: string[];
};

export const PLACE_KIND_LABELS: Record<CoursePlaceKind, string> = {
  walk: "걷는 길",
  spot: "볼거리",
  food: "식사",
  cafe: "카페",
  stay: "숙소",
};

export const BONGMYEONGRO_COURSE: Course = {
  slug: "bongmyeongro",
  title: "봉명로 7km, 하루 반나절 걷고 하룻밤",
  oneLine: "마을 입구에서 발교산 방향까지, 봉명로를 걸어 하룻밤",
  summary:
    "봉명로는 청일면 봉명리 마을을 지나 발교산 방향으로 이어지는 7km 길입니다. 차로는 10분이면 지나가는 길이지만, 걸으면 계곡·마을·폭포가 한나절 안에 이어집니다. 고라데이마을에 짐을 두고 걷고, 저녁은 마을 식당과 숙소 마당에서 마무리합니다.",
  duration: "1박 2일 (반나절 코스 + 하룻밤)",
  distance: "봉명로 7km 구간 · 도보 2~3시간(선택)",
  difficulty: "하~중 (포장도로와 계곡길, 오르내리 적음)",
  season: "사계절 · 겨울에는 눈길·결빙 구간 주의",
  includes: [
    "고라데이마을 체험관 도착 안내",
    "마을 식당 한 끼 (예약 시)",
    "봉명폭포·발교산 들머리 이동 안내",
    "1호점 숙소 1박",
    "다음 날 마을 체험 (예약 시)",
  ],
  staySlugs: ["goradei", "bongmyeong-camp"],
  places: [
    {
      key: "road",
      name: "봉명로 입구 · 계곡길",
      kind: "walk",
      address: "강원특별자치도 횡성군 청일면 봉명리 (봉명로 초입)",
      note: "섬강이 시작되는 계곡을 따라 난 길입니다. 차로 지나면 10분, 걸으면 반나절. 봉명5교를 지나면 마을이 시작됩니다.",
      verified: "도로·구간: 카카오맵·구글맵 등록 주소(봉명로 155~593번길) 확인, 2026-12-18",
    },
    {
      key: "goradei",
      name: "고라데이마을 체험관",
      kind: "spot",
      address: "강원특별자치도 횡성군 청일면 봉명로 375-1",
      phone: "033-344-1004",
      note: "한옥 7채와 체험관(60명), 매점·카페·족구장이 한 부지에 있습니다. 화전움막·심마니·버섯·우드버닝 같은 마을 체험은 미리 예약하면 함께 합니다.",
      verified: "주소·전화: 마을 대표번호와 구글맵 등록 정보 일치, 2026-12-18",
      lat: 37.6485462,
      lng: 128.1396875,
    },
    {
      key: "lunch",
      name: "마을 공동식당",
      kind: "food",
      address: "봉명로 375-1 (마을 안)",
      phone: "033-344-1004",
      note: "60석 규모입니다. 단체·체험 프로그램과 함께 운영하므로, 개별 식사 가능 여부와 시간은 마을로 미리 확인해 주세요.",
      verified: "좌석 60석: 마을 운영 자료, 운영 시간은 확인 전 — 2026-12-18",
    },
    {
      key: "cafe",
      name: "마을 카페 · 매점",
      kind: "cafe",
      address: "봉명로 375-1 (마을 안)",
      phone: "033-344-1004",
      note: "마을이 직접 운영하는 카페와 매점입니다. 계절과 요일에 따라 여는 시간이 달라 마을에 확인하는 편이 정확합니다.",
      verified: "카페·매점 운영: 마을 시설 안내, 운영 시간은 확인 전 — 2026-12-18",
    },
    {
      key: "falls",
      name: "봉명폭포",
      kind: "spot",
      address: "강원특별자치도 횡성군 청일면 봉명리 산 2-1",
      note: "마을에서 차로 7분(3.7km), 걸어서 1시간(2.7km). 계곡이 이어지고 물소리가 크게 들리는 구간입니다.",
      verified: "위치: 카카오맵·구글맵 등록, 이동 시간: TMAP 경로(차량·도보), 2026-12-18",
      lat: 37.6603494,
      lng: 128.1216439,
    },
    {
      key: "balgyo",
      name: "발교산 방향 · 발교산산장",
      kind: "spot",
      address: "강원특별자치도 횡성군 청일면 봉명로 443-81",
      phone: "033-344-3454",
      note: "절골에서 발교산(998m)으로 오르는 들머리입니다. 산장 3실과 밴드실, 3층 당구대가 있고 해발 550m라 여름에도 서늘합니다. 마을에서 차로 8분(3.8km).",
      verified: "주소·전화: 카카오맵 등록, 이동 시간: TMAP 경로, 산 높이: 마을 자료, 2026-12-18",
      lat: 37.6547377,
      lng: 128.1294532,
    },
  ],
  stops: [
    {
      time: "13:00",
      title: "봉명로로 들어서기",
      placeKey: "road",
      body: "청일면 봉명리 초입에서 봉명로로 들어갑니다. 봉명5교를 지나면 계곡이 차창 옆으로 붙습니다.",
      move: "초입 → 마을 약 10분(차)",
    },
    {
      time: "13:30",
      title: "고라데이마을 도착",
      placeKey: "goradei",
      body: "체험관에서 짐을 맡기고 마을 안내를 받습니다. 화전움막·심마니 체험은 이때 시간을 정해 둡니다.",
    },
    {
      time: "14:00",
      title: "점심 · 마을 공동식당",
      placeKey: "lunch",
      body: "60석 규모의 마을 식당에서 점심. 인원이 많으면 미리 알려 주시면 자리를 잡아 둡니다.",
      cost: "식사는 마을 문의",
    },
    {
      time: "15:00",
      title: "봉명로 걷기",
      placeKey: "road",
      body: "마을에서 발교산 방향으로 걷습니다. 체력에 맞춰 1~2시간, 중간에서 돌아와도 좋습니다.",
    },
    {
      time: "16:30",
      title: "발교산산장 들머리",
      placeKey: "balgyo",
      body: "절골 입구까지 올라가 산장 앞에서 잠깐 쉬어 갑니다. 발교산 정상은 다음 기회로 미뤄도 됩니다.",
      move: "마을 → 절골 차 8분 · 3.8km",
    },
    {
      time: "17:30",
      title: "봉명폭포",
      placeKey: "falls",
      body: "계곡 쪽으로 내려와 폭포 앞에서 쉬어 갑니다. 겨울에는 얼음이 얼어 길이 미끄럽습니다.",
      move: "절골 → 폭포 차 7분 · 3.7km",
    },
    {
      time: "18:30",
      title: "마을 카페에서 쉬기",
      placeKey: "cafe",
      body: "마을 카페·매점에서 차 한 잔. 여는 시간이 들쭉날쭉하니 도착 전에 마을에 확인해 두면 좋습니다.",
    },
    {
      time: "19:30",
      title: "저녁 · 숙소 마당 바비큐",
      placeKey: "goradei",
      body: "숙소 마당에서 숯불 바비큐. 숯·그릴 준비는 숙소에 미리 말해 두시면 됩니다.",
    },
    {
      time: "21:00",
      title: "숙소에서 하룻밤",
      placeKey: "goradei",
      body: "한옥 독채에서 하룻밤. 마을 불빛 말고 별이 남는 시간입니다.",
      cost: "1박 요금은 아래 숙소 안내 참고",
    },
    {
      time: "다음 날 08:30",
      title: "아침 계곡 산책",
      placeKey: "road",
      body: "마을 앞 계곡길을 짧게 걷습니다. 아침 물소리가 가장 맑은 시간입니다.",
    },
    {
      time: "09:30",
      title: "마을 체험",
      placeKey: "goradei",
      body: "화전움막·심마니·버섯·우드버닝 등은 계절과 인원에 따라 달라 미리 예약합니다.",
      cost: "체험비는 마을 문의",
    },
    {
      time: "11:00",
      title: "체크아웃",
      placeKey: "goradei",
      body: "짐을 찾고 봉명로를 내려옵니다. 다음 코스는 장소가 확보되면 이어서 엽니다.",
    },
  ],
  costNote:
    "숙박은 1호점 기준 주중 16만~20만 원, 주말 20만~25만 원(6인 기준 1박)입니다. 식사·체험·폭포·산장 이용은 별도이며, 금액은 마을에 문의해 주세요.",
  sources: [
    "장소 주소·전화: 카카오맵·구글맵 등록 정보 (2026-12-18 확인)",
    "이동 시간·거리: TMAP·카카오내비 경로 검색 (2026-12-18, 차량·도보 기준)",
    "마을 시설·체험·좌석 수: 봉명고라데이 영농조합법인 운영 자료",
    "숙박 요금: 봉명로 여행 예약 DB에 등록된 1호점 요금",
  ],
};

export const UPCOMING_COURSES = [
  { title: "목공 · 농사 1박 체험", note: "마을 작업장과 밭을 쓰는 체험 코스. 일정·인원 확정 전입니다." },
  { title: "반려견 · 캠핑 코스", note: "반려견 동반 숙소와 캠핑장을 잇는 코스. 숙소 협의 후 엽니다." },
];

export const COURSES: Course[] = [BONGMYEONGRO_COURSE];

export function courseBySlug(slug: string | null | undefined): Course | null {
  if (!slug) return null;
  return COURSES.find((course) => course.slug === slug) ?? null;
}

export function courseTitle(slug: string | null | undefined): string {
  return courseBySlug(slug)?.title ?? slug ?? "";
}

export function coursePlace(course: Course, key: string | undefined): CoursePlace | null {
  if (!key) return null;
  return course.places.find((place) => place.key === key) ?? null;
}
