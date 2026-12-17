/**
 * 숙소별 참고 이미지.
 *
 * 실제 촬영본이 아직 없어 공개 자료(한국관광공사 TourAPI, 공공누리 제3유형)를 예시로 쓴다.
 * 화면에는 항상 REFERENCE_CAPTION을 함께 표시하고, 정식 오픈 전에 실사로 교체한다.
 * 출처 표: public/images/stays/README.md
 */

export type StayImage = {
  src: string;
  alt: string;
};

export const REFERENCE_CAPTION = "참고 이미지 · 정식 오픈 시 실사 교체";
export const REFERENCE_CREDIT = "사진: 한국관광공사 TourAPI";

export const STAY_IMAGES: Record<string, StayImage[]> = {
  goradei: [
    { src: "/images/stays/goradei-1.jpg", alt: "고라데이마을 마당과 숙소 동 전경" },
    { src: "/images/stays/goradei-2.jpg", alt: "고라데이마을 숙소 앞마당" },
    { src: "/images/stays/goradei-3.jpg", alt: "고라데이마을 잔디마당 체험" },
  ],
  "bongmyeong-camp": [
    { src: "/images/stays/camp-1.jpg", alt: "봉명리 마을 야외 체험장과 천막" },
    { src: "/images/stays/goradei-3.jpg", alt: "봉명리 마을 잔디마당" },
  ],
  "onmaeul-2": [{ src: "/images/stays/onmaeul-1.jpg", alt: "봉명리 온새미로 입구와 숙소" }],
  "bongmyeong-house": [{ src: "/images/stays/house-1.jpg", alt: "봉명리 목조 펜션 외관" }],
};

export function stayImages(slug: string | null | undefined): StayImage[] {
  if (!slug) return [];
  return STAY_IMAGES[slug] ?? [];
}

export function primaryStayImage(slug: string | null | undefined): StayImage | null {
  return stayImages(slug)[0] ?? null;
}
