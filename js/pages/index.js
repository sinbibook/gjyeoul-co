/**
 * pages/index.js — t-template-E2 Index Page Swiper Initialization
 * index-mapper 가 슬라이드를 만든 뒤 호출된다.
 *
 * 원본과 다른 점: 부대시설(.main_special)은 Swiper 가 아니라
 * ul.special_list 정적 그리드라 초기화 대상이 없다.
 */
window.initIndexSwipers = function () {
  if (typeof Swiper === 'undefined' || !window.TplSwiper) return;

  // 히어로 — 원본 custom.js 와 동일 (fade, 4초 autoplay, 좌우 화살표)
  window.TplSwiper.init('indexVisual', '.main_visual .swiper-container', {
    loop: true,
    spaceBetween: 0,
    roundLengths: true,
    effect: 'fade',
    autoplay: { delay: 4000, disableOnInteraction: false },
    navigation: {
      nextEl: '.main_visual .swiper-button-next',
      prevEl: '.main_visual .swiper-button-prev'
    },
    // 히어로 이미지가 1장뿐이면 좌우 화살표를 숨긴다
    lockHide: '.main_visual .arw'
  });

  // 객실 미리보기 — 원본은 autoplay 를 주석 처리해 두었다 (수동 넘김만)
  window.TplSwiper.initRoomList('indexRoom', '.room_list .swiper-container', {
    navigation: {
      nextEl: '.main_room .swiper-button-next',
      prevEl: '.main_room .swiper-button-prev'
    },
    // 객실이 한 화면에 다 들어오면 PREV / NEXT 영역을 숨긴다
    lockHide: '.main_room .arw'
  });
};
