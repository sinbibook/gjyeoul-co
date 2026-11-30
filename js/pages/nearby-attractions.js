/**
 * pages/nearby-attractions.js — t-template-E2 주변여행지 페이지
 * nearby-attractions-mapper 가 슬라이드를 만든 뒤 호출된다.
 *
 * 목록(.travel_list)은 Swiper 가 아니라 2열 정적 그리드다.
 * 원본 travel.html 은 히어로 화살표를 주석 처리해 뒀다 (슬라이드 1장 전제).
 */
window.initNearbySwipers = function () {
  if (typeof Swiper === 'undefined' || !window.TplSwiper) return;

  window.TplSwiper.init('nearbyVisual', '.sub_wide_visual .swiper-container', {
    loop: true,
    spaceBetween: 0,
    roundLengths: true,
    effect: 'fade',
    autoplay: { delay: 4000, disableOnInteraction: false }
  });
};
