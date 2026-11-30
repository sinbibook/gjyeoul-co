/**
 * pages/room.js — t-template-E2 객실 상세 페이지
 * room-mapper 가 슬라이드를 만든 뒤 호출된다.
 *
 * 히어로는 객실 사진이 여러 장이라 원본도 좌우 화살표를 살려 뒀다.
 * 하단 '다른 객실' 카드는 index / layout-map 과 같은 규격이다.
 */
window.initRoomSwipers = function () {
  if (typeof Swiper === 'undefined' || !window.TplSwiper) return;

  window.TplSwiper.init('roomVisual', '.sub_wide_visual .swiper-container', {
    loop: true,
    spaceBetween: 0,
    roundLengths: true,
    effect: 'fade',
    autoplay: { delay: 4000, disableOnInteraction: false },
    navigation: {
      nextEl: '.sub_wide_visual .swiper-button-next',
      prevEl: '.sub_wide_visual .swiper-button-prev'
    },
    // 객실 사진이 1장뿐이면 좌우 화살표를 숨긴다
    lockHide: '.sub_wide_visual .arw'
  });

  // 원본은 객실 슬라이더의 autoplay 를 주석 처리해 뒀다 (수동 넘김만)
  window.TplSwiper.initRoomList('roomList', '.room_list .swiper-container', {
    navigation: {
      nextEl: '.main_room .swiper-button-next',
      prevEl: '.main_room .swiper-button-prev'
    },
    // 객실이 한 화면에 다 들어오면 PREV / NEXT 영역을 숨긴다
    lockHide: '.main_room .arw'
  });
};
