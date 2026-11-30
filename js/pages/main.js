/**
 * pages/main.js — t-template-E2 Main(펜션소개) Page Swiper Initialization
 * main-mapper 가 슬라이드를 만든 뒤 호출된다.
 *
 * 서브 히어로는 index 의 메인 비주얼과 같은 규격이다 (원본 custom.js 기준).
 */
window.initMainSwipers = function () {
  if (typeof Swiper === 'undefined' || !window.TplSwiper) return;

  window.TplSwiper.init('mainVisual', '.sub_wide_visual .swiper-container', {
    loop: true,
    spaceBetween: 0,
    roundLengths: true,
    effect: 'fade',
    autoplay: { delay: 4000, disableOnInteraction: false },
    navigation: {
      nextEl: '.sub_wide_visual .swiper-button-next',
      prevEl: '.sub_wide_visual .swiper-button-prev'
    }
  });
};
