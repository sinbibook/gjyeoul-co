(function (global) {
  'use strict';

  function setAllText(selector, value) {
    document.querySelectorAll(selector).forEach(function (el) {
      el.textContent = value;
    });
  }

  function setAllHtml(selector, value) {
    document.querySelectorAll(selector).forEach(function (el) {
      el.innerHTML = value;
    });
  }

  function LayoutMapMapper() {
    BaseDataMapper.call(this);
  }
  LayoutMapMapper.prototype = Object.create(BaseDataMapper.prototype);
  LayoutMapMapper.prototype.constructor = LayoutMapMapper;

  LayoutMapMapper.prototype.mapPage = function () {
    if (this.isDisabled()) {
      window.location.replace('./404.html');
      return;
    }

    this.mapPropertyNames();
    this.mapHero();
    this.mapRoomIntro();
    this.mapRoomSlides();
    this.mapLayoutImages();

    if (typeof window.initLayoutMapSwipers === 'function') window.initLayoutMapSwipers();
  };

  // layoutMap 페이지 섹션 (customFields.pages.layoutMap.sections[0])
  //   hero    = 서브 히어로 슬라이더        (업로드 경로 layout_map_hero)
  //   about   = 배치도 이미지               (업로드 경로 layout_map_about)
  //   enabled = false 면 헤더 메뉴에서 숨김 (header-footer-mapper 가 처리)
  LayoutMapMapper.prototype.getSection = function () {
    var page = this.getPages().layoutMap;
    return (page && page.sections && page.sections[0]) || {};
  };

  // sections[0].enabled === false 면 헤더 메뉴도 숨겨진다.
  // 직접 URL 로 들어온 경우와 프리뷰를 위해 404 로 보낸다.
  // 헤더 "미리보기" li 숨김과 대메뉴 ROOMS 이동처(첫 객실 상세), room.html 탭 "미리보기" 숨김도
  // 같은 기준(isLayoutMapEnabled)으로 정한다.
  LayoutMapMapper.prototype.isDisabled = function () {
    return !this.isLayoutMapEnabled();
  };

  LayoutMapMapper.prototype.mapPropertyNames = function () {
    setAllText('[data-property-name-en]', this.getPropertyNameEn());
    setAllText('[data-property-name]', this.getPropertyName());
    this.applyPropertyCaptions();
  };

  // 객실 이미지 pool — roomtypes[] 의 thumbnail → exterior → interior 순으로 모은다.
  // 히어로 이미지가 없을 때 쓴다.
  LayoutMapMapper.prototype.getRoomImagePool = function () {
    var self = this;
    var pool = [];

    function push(list) {
      (list || []).forEach(function (img) {
        if (!img || !img.url) return;
        var dup = pool.some(function (p) {
          return p.url === img.url;
        });
        if (!dup) pool.push(img);
      });
    }

    ['roomtype_thumbnail', 'roomtype_exterior', 'roomtype_interior'].forEach(function (category) {
      self.getRoomtypes().forEach(function (rt) {
        push(self.getRoomtypeImages(rt, category));
      });
    });

    return pool;
  };

  // MAPPER: layoutMap.hero.images → 히어로 슬라이더
  // 히어로 문구는 매핑하지 않는다.
  //   strong = 'Room Preview' 페이지 라벨 고정 (원본과 동일)
  //   p      = '{name} 룸 미리보기' (data-property-caption)
  LayoutMapMapper.prototype.mapHero = function () {
    var hero = this.getSection().hero || {};
    var images = this.getSelectedImages(hero.images || []);

    // 히어로 전용 이미지가 없으면 객실 사진으로 채운다 (원본도 객실 사진 한 장이었다)
    if (!images.length) images = this.getRoomImagePool().slice(0, 5);

    var wrapper = document.querySelector('[data-layout-map-hero-slides]');
    if (!wrapper) return;
    wrapper.innerHTML = '';

    if (!images.length) {
      var empty = document.createElement('div');
      empty.className = 'swiper-slide';
      ImageHelpers.applyBackgroundPlaceholder(empty, '객실 미리보기 히어로');
      wrapper.appendChild(empty);
      return;
    }

    images.forEach(function (img) {
      var slide = document.createElement('div');
      slide.className = 'swiper-slide';
      slide.style.backgroundImage = 'url(' + img.url + ')';
      slide.style.backgroundPosition = 'center';
      slide.style.backgroundSize = 'cover';
      wrapper.appendChild(slide);
    });
  };

  // MAPPER: .main_room .title_box — index 와 같은 고정 문구
  //   h3 = "Room's Preview"
  //   p  = '편안하고 안락한 {name}의 객실입니다.'
  LayoutMapMapper.prototype.mapRoomIntro = function () {
    var name = this.getPropertyName();

    setAllText('[data-layout-map-room-title]', "Room's Preview");
    var desc = name ? '편안하고 안락한 ' + name + '의 객실입니다.' : '';
    setAllHtml('[data-layout-map-room-description]', desc ? this.nl2br(desc) : '');
  };

  // MAPPER: customFields.roomtypes[] → .room_list (base 공용 렌더러, index 와 동일)
  LayoutMapMapper.prototype.mapRoomSlides = function () {
    this.renderRoomSlides('[data-layout-map-room-slides]');
  };

  // MAPPER: layoutMap.about.images → .wide_img 블록 반복 (배치도)
  //
  // 배치도는 동/층별로 여러 장인 경우가 흔하다. 슬라이더로 감추면 다른 도면이 있는 줄
  // 모르므로 장수만큼 .wide_img 를 만들어 위에서 아래로 쌓는다
  // (원본 margin: 0 auto 100px 간격이 그대로 블록 사이 여백이 된다).
  //
  // 이 페이지의 본 목적이라 이미지가 없어도 영역을 지우지 않고 placeholder 를 세운다.
  // 도면은 잘리면 안 되므로 background cover 가 아니라 <img> 로 넣고
  // CSS 가 width:100% / height:auto 로 원본 비율을 유지한다.
  //
  // 객실 사진으로 폴백하지 않는다. 배치도 자리에 객실 인테리어 사진이 들어가면
  // 도면인 줄 알고 보는 사용자를 오히려 헷갈리게 한다.
  LayoutMapMapper.prototype.mapLayoutImages = function () {
    var about = this.getSection().about || {};
    var images = this.getSelectedImages(about.images || []);

    document.querySelectorAll('[data-layout-map-images]').forEach(function (container) {
      container.innerHTML = '';

      // 이미지가 없으면 placeholder 한 칸만 세운다
      var count = images.length || 1;

      for (var i = 0; i < count; i++) {
        var box = document.createElement('div');
        box.className = 'wide_img inner';

        var img = document.createElement('img');
        var picked = images[i];
        if (picked && picked.url) {
          img.src = picked.url;
          img.alt = images.length > 1 ? '객실 배치도 ' + (i + 1) : '객실 배치도';
        } else {
          ImageHelpers.applyPlaceholder(img, '객실 배치도');
        }

        box.appendChild(img);
        container.appendChild(box);
      }
    });
  };

  document.addEventListener('DOMContentLoaded', function () {
    if (window.previewHandler) return;
    var mapper = new LayoutMapMapper();
    mapper.initialize();
    global.layoutMapMapperInstance = mapper;
  });

  global.LayoutMapMapper = LayoutMapMapper;
})(window);
