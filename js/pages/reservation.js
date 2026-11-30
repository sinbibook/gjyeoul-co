/**
 * pages/reservation.js — t-template-E2 이용안내 페이지
 * reservation-mapper 가 슬라이드를 만든 뒤 호출된다.
 *
 * 원본 reservation.html 은 히어로 좌우 화살표를 주석 처리해 뒀다 (슬라이드 1장 전제).
 * 템플릿은 여러 장이 올 수 있으므로 autoplay 만 두고 화살표는 두지 않는다.
 */
window.initReservationSwipers = function () {
  if (typeof Swiper === 'undefined' || !window.TplSwiper) return;

  window.TplSwiper.init('reservationVisual', '.sub_wide_visual .swiper-container', {
    loop: true,
    spaceBetween: 0,
    roundLengths: true,
    effect: 'fade',
    autoplay: { delay: 4000, disableOnInteraction: false }
  });
};
