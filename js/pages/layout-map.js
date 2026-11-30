/**
 * pages/layout-map.js — t-template-E2 객실 미리보기 페이지
 * layout-map-mapper 가 슬라이드를 만든 뒤 호출된다.
 *
 * 객실 카드 슬라이더는 index 와 같은 규격이다 (TplSwiper.initRoomList).
 * 히어로는 원본 room.html 이 화살표를 주석 처리해 뒀으므로 autoplay 만 둔다.
 */
window.initLayoutMapSwipers = function () {
  if (typeof Swiper === 'undefined' || !window.TplSwiper) return;

  window.TplSwiper.init('layoutMapVisual', '.sub_wide_visual .swiper-container', {
    loop: true,
    spaceBetween: 0,
    roundLengths: true,
    effect: 'fade',
    autoplay: { delay: 4000, disableOnInteraction: false }
  });

  // 원본은 객실 슬라이더의 autoplay 를 주석 처리해 뒀다 (수동 넘김만)
  window.TplSwiper.initRoomList('layoutMapRoom', '.room_list .swiper-container', {
    navigation: {
      nextEl: '.main_room .swiper-button-next',
      prevEl: '.main_room .swiper-button-prev'
    },
    // 객실이 한 화면에 다 들어오면 PREV / NEXT 영역을 숨긴다
    lockHide: '.main_room .arw'
  });
};
