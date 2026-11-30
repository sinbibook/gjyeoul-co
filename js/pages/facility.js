/**
 * pages/facility.js — t-template-E2 부대시설 상세 페이지
 * facility-mapper 가 슬라이드를 만든 뒤 호출된다.
 *
 * 하단 전체 목록(.special_list)은 Swiper 가 아니라 정적 그리드다 (index 와 동일).
 * 열 배분은 매퍼가 TplGrid 로 처리한다.
 */
window.initFacilitySwipers = function () {
  if (typeof Swiper === 'undefined' || !window.TplSwiper) return;

  window.TplSwiper.init('specialVisual', '.sub_wide_visual .swiper-container', {
    loop: true,
    spaceBetween: 0,
    roundLengths: true,
    effect: 'fade',
    autoplay: { delay: 4000, disableOnInteraction: false },
    navigation: {
      nextEl: '.sub_wide_visual .swiper-button-next',
      prevEl: '.sub_wide_visual .swiper-button-prev'
    },
    // 시설 사진이 1장뿐이면 좌우 화살표를 숨긴다
    lockHide: '.sub_wide_visual .arw'
  });
};
