/* ============================================================
   common.js — 전 페이지 공통 스크립트
   원본 gjyeoul.co.kr /js/custom.js 의 UI 동작을 옮긴 것.

   - 헤더 스크롤 상태 / LNB 토글 / 모바일 aside / scroll_down / #container 상단 여백
   - 헤더·푸터는 header-footer-loader.js 가 fetch 로 주입하므로
     window.loaderReady 이후에 바인딩한다.
   - 객실/시설 메뉴는 매퍼가 동적으로 만들기 때문에 이벤트 위임을 쓴다.
   - Swiper 초기화는 원본처럼 여기서 하지 않는다. 매퍼가 슬라이드를 생성한 뒤
     js/pages/*.js 가 TplSwiper 로 초기화한다.
   ============================================================ */
$(function () {
  (window.loaderReady || Promise.resolve()).then(function () {
    // ── #container 상단 여백 ───────────────────────────────
    // 1024px 미만에서 .header 가 position:absolute + 흰 배경으로 바뀌므로
    // 그만큼 본문을 내려야 히어로가 헤더에 가리지 않는다.
    // (1024px 이상은 헤더가 fixed 로 히어로 위에 겹치는 디자인이라 여백을 주면 안 된다)
    function updateContainerOffset() {
      if ($(window).width() < 1024) {
        $('#container').css({ 'padding-top': $('#header').outerHeight() });
      } else {
        $('#container').css({ 'padding-top': 0 });
      }
    }
    updateContainerOffset();
    $(window).on('resize', updateContainerOffset);

    // ── 헤더 스크롤 상태 ────────────────────────────────────
    function updateHeaderState() {
      if ($(window).scrollTop() > 0) $('#header').addClass('on');
      else $('#header').removeClass('on');
    }
    $(window).on('scroll', updateHeaderState);
    updateHeaderState();

    // ── PC 상단 LNB ────────────────────────────────────────
    // 원본은 hover 가 아니라 depth1_a 클릭으로 서브메뉴를 여닫는다.
    // 객실/시설이 많으면 서브메뉴가 화면 아래로 흘러 내려가므로
    // 뷰포트에 맞춰 상한을 잡고 넘칠 때만 그 박스를 스크롤시킨다.
    //
    // ⚠️ display:none 인 요소는 scrollHeight 가 0 이라 상한이 걸리지 않는다.
    //    반드시 show() 로 펼친 뒤에 재야 한다.
    function capDepthBox($box) {
      var el = $box.get(0);
      if (!el) return;

      // 서브메뉴 상단(헤더 아래)부터 화면 끝까지 쓰고 아래 여백 20px 을 남긴다
      var headerH = $('#header').outerHeight() || 0;
      var cap = Math.max(160, $(window).height() - headerH - 20);

      // 상한을 풀고 실제 내용 높이를 잰다
      $box.removeClass('is-scroll').css('max-height', '');
      if (el.scrollHeight > cap) {
        $box.addClass('is-scroll').css('max-height', cap + 'px');
      }
    }

    function openDepthBox($box) {
      $box.stop(true, true).show();
      capDepthBox($box); // 펼친 뒤에 재야 scrollHeight 가 실제 값이 된다
    }

    $(document).on('click', '.hd_lnb .depth1 .depth1_a', function (e) {
      e.preventDefault();
      var $box = $(this).parent().find('.depth_box');
      var isOpen = $box.is(':visible');
      $('.hd_lnb .depth_box').stop(true, true).hide();
      if (!isOpen) openDepthBox($box);
    });

    // 열려 있는 동안 창 크기가 바뀌면 상한을 다시 계산한다
    $(window).on('resize', function () {
      $('.hd_lnb .depth_box:visible').each(function () {
        capDepthBox($(this));
      });
    });

    // 메뉴 밖을 누르면 닫는다 (원본에는 없지만 클릭 토글이라 필요하다)
    $(document).on('click', function (e) {
      if (!$(e.target).closest('.hd_lnb').length) {
        $('.hd_lnb .depth_box').stop(true, true).hide();
      }
    });

    // ── 모바일 aside 토글 ──────────────────────────────────
    $(document).on('click', '.btn_menu, .aside .btn_close', function (e) {
      e.preventDefault();
      if ($('.aside').hasClass('on')) {
        $('.aside').removeClass('on');
        $('html, body').css({ height: 'inherit', overflow: 'inherit' });
      } else {
        $('.aside').addClass('on');
        $('html, body').css({ height: '100%', overflow: 'hidden' });
      }
    });

    // ── aside 아코디언 ─────────────────────────────────────
    $(document).on('click', '.aside .depth1', function () {
      $('.aside .depth_list').not($(this).next()).slideUp();
      $(this).next().slideToggle();
    });

    // ── 비주얼 scroll_down ─────────────────────────────────
    function swing() {
      $('.scroll_down').animate({ bottom: '50px' }, 900).animate({ bottom: '60px' }, 900, swing);
    }
    if ($('.scroll_down').length) swing();

    $(document).on('click', '.scroll_down', function (e) {
      e.preventDefault();
      $('html, body').animate({ scrollTop: $('.visual').height() || 0 }, 600);
    });

    // ── top 버튼 ───────────────────────────────────────────
    $(document).on('click', '.btn_top', function (e) {
      e.preventDefault();
      $('html, body').stop().animate({ scrollTop: 0 }, 300);
    });
  });
});

/* ============================================================
   Swiper 공용 헬퍼
   매퍼가 슬라이드를 동적 생성한 뒤 호출되므로, 같은 컨테이너에
   이미 인스턴스가 있으면 destroy 후 재생성한다.
   ============================================================ */
window.TplSwiper = (function () {
  var instances = {};

  function init(key, selector, options) {
    var el = document.querySelector(selector);
    if (!el) return null;

    // 슬라이드가 하나도 없으면 초기화하지 않는다 (매핑 전/데이터 없음)
    var slideCount = el.querySelectorAll('.swiper-slide').length;
    if (!slideCount) return null;

    if (instances[key]) {
      try {
        instances[key].destroy(true, true);
      } catch (e) {
        /* 이미 파괴된 인스턴스 무시 */
      }
      delete instances[key];
    }

    var opts = options || {};

    // loop 는 화면에 보이는 수보다 슬라이드가 많아야 정상 동작한다.
    // 부족한 상태로 켜면 Swiper 가 레이아웃을 못 잡거나 예외를 던진다.
    var perView = Number(opts.slidesPerView) || 1;
    if (opts.loop && slideCount <= perView) {
      var relaxed = {};
      Object.keys(opts).forEach(function (k) {
        relaxed[k] = opts[k];
      });
      relaxed.loop = false;
      opts = relaxed;
    }

    // 넘길 슬라이드가 없을 때 화살표를 숨길 대상 (Swiper 옵션이 아니므로 분리해 둔다)
    var lockHide = opts.lockHide;
    if (lockHide) {
      var cleaned = {};
      Object.keys(opts).forEach(function (k) {
        if (k !== 'lockHide') cleaned[k] = opts[k];
      });
      opts = cleaned;
    }

    // 한 슬라이더가 실패해도 같은 페이지의 나머지 초기화까지 멈추면 안 된다.
    try {
      instances[key] = new Swiper(selector, opts);
    } catch (e) {
      console.error('[TplSwiper] init failed:', key, selector, e);
      return null;
    }

    if (lockHide) bindLockHide(instances[key], lockHide);
    return instances[key];
  }

  // 슬라이드가 화면에 다 들어와 넘길 게 없으면 화살표 영역을 숨긴다.
  // Swiper 의 watchOverflow(기본 on)가 그 상태를 isLocked / lock·unlock 이벤트로 알려준다.
  // 브레이크포인트마다 slidesPerView 가 달라 잠김 여부가 바뀌므로 resize 에도 다시 본다.
  //   예) 객실 2개 → 데스크톱(2열)은 잠김 → 숨김 / 640px 이하(1열)는 넘길 수 있어 노출
  function bindLockHide(swiper, selector) {
    var target = document.querySelector(selector);
    if (!target || !swiper) return;
    var parent = target.parentNode;

    function sync() {
      var locked = !!swiper.isLocked;
      target.style.display = locked ? 'none' : '';

      // .main_room .arw 는 흐름 안에 있고 margin: -30px 0 80px 을 갖는다.
      // 숨기면 그 여백이 통째로 사라져 제목과 카드가 붙는다.
      // 부모에 표시해 CSS 가 같은 크기의 여백을 되돌려 놓게 한다.
      // (.visual .arw 는 position:absolute 라 흐름에 영향이 없어 무해하다)
      if (parent && parent.classList) {
        if (locked) parent.classList.add('is-arw-locked');
        else parent.classList.remove('is-arw-locked');
      }
    }

    swiper.on('lock', sync);
    swiper.on('unlock', sync);
    swiper.on('resize', sync);
    sync();
  }

  // 객실 카드 목록 공용 초기화 — index / layout-map / room 이 같은 규격을 쓴다.
  // 원본 custom.js 의 breakpoints 를 그대로 따르되, 카드가 4개 이하면
  // 슬라이드하지 않고 개수만큼 균등 배치한다.
  function initRoomList(key, selector, extra) {
    var el = document.querySelector(selector);
    if (!el) return null;

    var count = el.querySelectorAll('.swiper-slide').length;
    if (!count) return null;

    var isSlider = count > 4;
    var max = isSlider ? 4 : count;

    var opts = {
      loop: isSlider,
      slidesPerView: max,
      spaceBetween: 20,
      roundLengths: true,
      grabCursor: true,
      breakpoints: {
        280: { slidesPerView: 1, spaceBetween: 15 },
        641: { slidesPerView: Math.min(2, max), spaceBetween: 15 },
        960: { slidesPerView: Math.min(3, max), spaceBetween: 20 },
        1280: { slidesPerView: max, spaceBetween: 20 }
      }
    };
    if (extra) {
      Object.keys(extra).forEach(function (k) {
        opts[k] = extra[k];
      });
    }

    return init(key, selector, opts);
  }

  return { init: init, initRoomList: initRoomList, instances: instances };
})();

/* ============================================================
   TplGrid — 개수에 맞춰 열 수를 고르는 그리드 헬퍼
   .main_special .special_list 처럼 항목 수가 데이터에 따라 달라지는
   inline-block 그리드용. 마지막 줄에 1개만 남는 배치(5개 → 4+1)를 피하고
   가능한 한 고르게 나눈다.

     열 수 = min(브레이크포인트 최대, ceil(개수 / ceil(개수 / 최대)))

   최대 4열 기준 결과: 5→3+2, 6→3+3, 7→4+3, 8→4+4, 9→3+3+3, 10→4+4+2
   계산한 값은 ul 의 data-cols 로 내보내고 폭은 CSS 가 잡는다.
   ============================================================ */
window.TplGrid = (function () {
  var registry = [];

  // 브레이크포인트별 한 줄 최대 개수 — 원본 style.css 의 반응형 열 수를 따른다
  function maxForWidth(w) {
    if (w <= 479) return 2;
    if (w <= 767) return 3;
    if (w <= 860) return 4;
    if (w <= 1023) return 5;
    return 4;
  }

  function colsFor(count, max) {
    if (!count) return 0;
    if (count <= max) return count;
    var rows = Math.ceil(count / max);
    return Math.min(max, Math.ceil(count / rows));
  }

  function apply(selector) {
    if (registry.indexOf(selector) === -1) registry.push(selector);
    var max = maxForWidth(window.innerWidth);
    document.querySelectorAll(selector).forEach(function (ul) {
      var count = ul.children.length;
      if (!count) {
        ul.removeAttribute('data-cols');
        return;
      }
      ul.setAttribute('data-cols', colsFor(count, max));
    });
  }

  window.addEventListener('resize', function () {
    registry.forEach(function (selector) {
      apply(selector);
    });
  });

  return { apply: apply, colsFor: colsFor, maxForWidth: maxForWidth };
})();
