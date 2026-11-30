/**
 * pages/directions.js — t-template-E2 오시는길 페이지
 * directions-mapper 가 슬라이드를 만든 뒤 호출된다.
 * 지도는 매퍼가 kakao-maps-sdk 로 직접 그린다.
 *
 * 원본 traffic.html 은 히어로 좌우 화살표를 주석 처리해 뒀다 (슬라이드 1장 전제).
 * 템플릿은 백오피스에서 여러 장이 올 수 있으므로 autoplay 만 두고 화살표는 두지 않는다.
 */
window.initDirectionsSwipers = function () {
  if (typeof Swiper === 'undefined' || !window.TplSwiper) return;

  window.TplSwiper.init('directionsVisual', '.sub_wide_visual .swiper-container', {
    loop: true,
    spaceBetween: 0,
    roundLengths: true,
    effect: 'fade',
    autoplay: { delay: 4000, disableOnInteraction: false }
  });
};
