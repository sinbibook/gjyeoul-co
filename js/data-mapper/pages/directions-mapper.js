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

  function DirectionsMapper() {
    BaseDataMapper.call(this);
  }
  DirectionsMapper.prototype = Object.create(BaseDataMapper.prototype);
  DirectionsMapper.prototype.constructor = DirectionsMapper;

  DirectionsMapper.KAKAO_MAP_ZOOM_LEVEL = 4;
  DirectionsMapper.SDK_WAIT_INTERVAL = 100;
  DirectionsMapper.SDK_MAX_RETRIES = 20;

  DirectionsMapper.prototype.mapPage = function () {
    this.mapPropertyNames();
    this.mapHero();
    this.mapBodyTitle();
    this.mapInfoImage();
    this.mapNotice();
    this.mapKakaoMap();

    if (typeof window.initDirectionsSwipers === 'function') window.initDirectionsSwipers();
  };

  // directions 페이지 섹션 (customFields.pages.directions.sections[0])
  //   hero   = { title, description, images }
  //   notice = { title, description }  ← 자가용/대중교통 안내 문구
  DirectionsMapper.prototype.getSection = function () {
    var page = this.getPages().directions;
    return (page && page.sections && page.sections[0]) || {};
  };

  DirectionsMapper.prototype.mapPropertyNames = function () {
    setAllText('[data-property-name-en]', this.getPropertyNameEn());
    setAllText('[data-property-name]', this.getPropertyName());
    this.applyPropertyCaptions();
  };

  // ── directions.hero.images 분배 ────────────────────────
  // 이 페이지는 이미지 슬롯이 둘이다 — 히어로 슬라이더 + 지도 아래 .info_box .img.
  // 백오피스에 .info_box 전용 필드가 없어 hero.images 를 나눠 쓴다.
  //   [0]      → 히어로 (원본도 배경 1장짜리다)
  //   [1]      → .info_box .img
  //   [2] 이후 → 히어로 슬라이더에 이어 붙인다
  // 같은 사진이 두 곳에 나오지 않도록 히어로는 [1] 을 건너뛴다.
  DirectionsMapper.prototype.INFO_IMAGE_INDEX = 1;

  DirectionsMapper.prototype.getHeroImages = function () {
    return this.getSelectedImages((this.getSection().hero || {}).images || []);
  };

  // .info_box 로 넘긴 장을 뺀 나머지 (1장뿐이면 그대로 [0])
  DirectionsMapper.prototype.getHeroSlideImages = function () {
    var skip = this.INFO_IMAGE_INDEX;
    return this.getHeroImages().filter(function (img, i) {
      return i !== skip;
    });
  };

  // MAPPER: directions.hero.images → 히어로 슬라이더
  // 히어로 문구는 매핑하지 않는다. 숙소명만 치환한 고정 문구다.
  //   strong = 'Traffic' 페이지 라벨 (원본과 동일)
  //   p      = '{name} 오시는길' (data-property-caption)
  // hero.description 은 아래 본문 .title_box 로 내려간다. mapBodyTitle() 참고.
  // hero.title 은 어디에도 쓰지 않는다 (모든 제목이 고정 문구다).
  DirectionsMapper.prototype.mapHero = function () {
    var images = this.getHeroSlideImages();
    var wrapper = document.querySelector('[data-directions-hero-slides]');
    if (!wrapper) return;
    wrapper.innerHTML = '';

    if (!images.length) {
      var empty = document.createElement('div');
      empty.className = 'swiper-slide';
      ImageHelpers.applyBackgroundPlaceholder(empty, '오시는길 히어로');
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

  // MAPPER: 본문 .title_box
  //   h3 = '{nameEn}, Traffic' 고정 (47px Lora — 영문 대제목 자리)
  //   p  = directions.hero.description → 비면 줄째 숨김
  // hero.title 은 매핑하지 않는다. 한글 문장으로 오는 게 일반적이라
  // 47px Lora 대제목 자리에 맞지 않는다.
  // 히어로(88px 필기체)에도 문구를 넣지 않는다. mapHero() 참고.
  DirectionsMapper.prototype.mapBodyTitle = function () {
    var self = this;
    var hero = this.getSection().hero || {};
    var nameEn = this.cleanText(this.getPropertyNameEn());

    setAllText('[data-directions-body-title]', nameEn ? nameEn + ', Traffic' : 'Traffic');

    var desc = this.cleanText(hero.description);
    document.querySelectorAll('[data-directions-body-description]').forEach(function (el) {
      if (desc) {
        el.innerHTML = self.nl2br(desc);
        el.style.display = '';
      } else {
        el.textContent = '';
        el.style.display = 'none';
      }
    });
  };

  // MAPPER: .info_box .img 배경
  //
  // 원본은 외경 사진 한 장을 박아 뒀다. 백오피스에 이 자리 전용 필드가 없으므로
  // 같은 페이지의 directions.hero.images 두 번째 장을 쓴다.
  // (한 페이지 안에서 소스가 닫히고 다른 페이지의 이미지와도 겹치지 않는다)
  // 히어로에 1장만 올렸으면 숙소 이미지 카테고리로 내려간다.
  //   hero.images[1] → surrounding → exterior → thumbnail → commonArea → placeholder
  // hero.images[0] 으로는 폴백하지 않는다. 그 장은 바로 위 히어로가 쓰고 있어서
  // 같은 페이지에 같은 사진이 두 번 나온다.
  DirectionsMapper.prototype.INFO_IMAGE_CATEGORIES = [
    'surrounding',
    'exterior',
    'thumbnail',
    'commonArea'
  ];

  DirectionsMapper.prototype.mapInfoImage = function () {
    var heroImages = this.getHeroImages();
    var picked = heroImages[this.INFO_IMAGE_INDEX] || null;

    if (!picked) picked = this.pickPropertyImage(this.INFO_IMAGE_CATEGORIES);

    var el = document.querySelector('[data-directions-info-image]');
    if (el) this.setBackground(el, picked && picked.url, '오시는길 이미지');
  };

  // ── 안내사항 파싱 ──────────────────────────────────────
  //
  // 백오피스 스키마는 notice 가 { title, description } **객체 하나**다.
  // 원본 사이트는 "01, 자가용 이용 시" / "02, 대중교통 이용 시" 처럼 블록이 여러 개라
  // description 한 필드 안에서 블록을 나눠 담는 규약을 쓴다.
  //
  //   · 빈 줄(\n\n)로 블록을 구분한다
  //   · 각 블록의 첫 줄이 제목이다
  //   · 단, 첫 줄이 '※' 로 시작하거나 ':' 를 포함하면 제목이 아니라 본문으로 본다
  //     (그 블록의 제목은 notice.title → '자가용 이용 시' 로 채운다)
  //   · 블록이 2개 이상이면 제목 앞에 01, / 02, 번호를 붙인다
  //
  // notice 가 배열로 오는 배포본도 있어 객체/배열 둘 다 받는다.
  DirectionsMapper.prototype.NOTICE_DEFAULT_TITLE = '자가용 이용 시';

  // 첫 줄을 제목으로 볼 수 있는가
  DirectionsMapper.prototype.looksLikeNoticeTitle = function (line) {
    var s = this.cleanText(line);
    if (!s) return false;
    if (s.indexOf('※') === 0) return false;
    if (s.indexOf(':') !== -1) return false;
    return true;
  };

  DirectionsMapper.prototype.parseNoticeBlocks = function () {
    var self = this;
    var notice = this.getSection().notice;
    var items = Array.isArray(notice) ? notice : notice ? [notice] : [];
    var blocks = [];

    items.forEach(function (item) {
      var itemTitle = self.cleanText(item && item.title);
      var body = self.cleanText(item && item.description);

      // 본문이 없으면 제목만 있는 블록으로 둔다
      if (!body) {
        if (itemTitle) blocks.push({ title: itemTitle, body: '' });
        return;
      }

      // 빈 줄 기준 블록 분리
      body.split(/\n\s*\n/).forEach(function (chunk, index) {
        var lines = chunk.split('\n');
        var title = '';

        if (index === 0 && itemTitle) {
          // 항목에 제목 필드가 이미 있으면 본문 첫 줄을 떼지 않는다.
          // (notice 가 배열로 와서 title/description 이 분리된 경우)
          title = itemTitle;
        } else if (self.looksLikeNoticeTitle(lines[0])) {
          title = self.cleanText(lines.shift());
        }

        var text = lines.join('\n').trim();
        if (!title && !text) return;
        blocks.push({ title: title, body: text });
      });
    });

    // 본문이 하나도 없으면 주소로 조립한다 (제목만 있는 경우 포함)
    var hasBody = blocks.some(function (block) {
      return !!block.body;
    });
    if (!hasBody) {
      var address = this.cleanText(this.getProperty().address);
      if (address) {
        var text = '※ 네비게이션에 아래 주소를 검색해주세요.\n도로명 주소 : ' + address;
        if (blocks.length) blocks[0].body = text;
        else blocks.push({ title: '', body: text });
      }
    }

    // 제목이 비는 블록은 기본 제목으로 채운다 (dt 가 비면 레이아웃이 어긋난다)
    var fallbackTitle = '';
    items.forEach(function (item) {
      if (!fallbackTitle) fallbackTitle = self.cleanText(item && item.title);
    });
    blocks.forEach(function (block) {
      if (!block.title) block.title = fallbackTitle || self.NOTICE_DEFAULT_TITLE;
    });

    return blocks;
  };

  // MAPPER: directions.notice → dl > dt(제목) + dd(본문) 반복
  DirectionsMapper.prototype.mapNotice = function () {
    var self = this;
    var blocks = this.parseNoticeBlocks();

    document.querySelectorAll('[data-directions-notice]').forEach(function (dl) {
      dl.innerHTML = '';
      if (!blocks.length) {
        dl.style.display = 'none';
        return;
      }
      dl.style.display = '';

      blocks.forEach(function (block, i) {
        var dt = document.createElement('dt');
        // 블록이 2개 이상일 때만 번호를 붙인다 (원본 "01, 자가용 이용 시" 형태)
        var prefix = blocks.length > 1 ? ('0' + (i + 1)).slice(-2) + ', ' : '';
        dt.textContent = prefix + block.title;
        dl.appendChild(dt);

        if (!block.body) return;

        // 첫 줄이 '※' 로 시작하면 원본처럼 강조 라인으로 분리한다
        var dd = document.createElement('dd');
        var lines = block.body.split('\n');
        if (lines[0].indexOf('※') === 0) {
          var head = lines.shift();
          dd.innerHTML = '<strong>' + self.nl2br(head) + '</strong>' + self.nl2br(lines.join('\n'));
        } else {
          dd.innerHTML = self.nl2br(block.body);
        }
        dl.appendChild(dd);
      });
    });
  };

  // MAPPER: property.latitude / property.longitude → 카카오 지도 + 마커
  // 원본은 daum roughmap 임베드(업체 고정 key)였으나 좌표 기반 SDK 로 교체했다.
  DirectionsMapper.prototype.mapKakaoMap = function () {
    var property = this.getProperty();
    var container = document.getElementById('kakao-map');
    if (!container) return;

    // 좌표가 없어도 영역은 그대로 둔다.
    // CSS(.sub_about .map_box #kakao-map)가 높이와 배경색을 갖고 있어
    // 지도가 안 그려져도 자리가 유지된다 (지도 렌더 시 타일이 덮음).
    if (!property.latitude || !property.longitude) return;

    var self = this;

    function createMap() {
      try {
        var position = new kakao.maps.LatLng(property.latitude, property.longitude);

        // 백오피스 preview 는 데이터가 바뀔 때마다 mapPage() 를 다시 부른다.
        // 그때마다 new kakao.maps.Map() 을 만들면 인스턴스가 쌓이므로,
        // 이미 만들어 둔 지도가 있으면 중심/마커만 옮긴다.
        if (self._kakaoMap) {
          self._kakaoMap.setCenter(position);
          self._kakaoMap.relayout();
          if (self._kakaoMarker) self._kakaoMarker.setPosition(position);
          return;
        }

        self._kakaoMap = new kakao.maps.Map(container, {
          center: position,
          level: DirectionsMapper.KAKAO_MAP_ZOOM_LEVEL,
          scrollwheel: false,
          draggable: false
        });
        self._kakaoMarker = new kakao.maps.Marker({ position: position });
        self._kakaoMarker.setMap(self._kakaoMap);

        // preview 는 iframe 크기가 바뀔 수 있어 리사이즈 시 재배치한다
        window.addEventListener('resize', function () {
          if (!self._kakaoMap) return;
          self._kakaoMap.relayout();
          self._kakaoMap.setCenter(position);
        });
      } catch (error) {
        console.error('[DirectionsMapper] Failed to create Kakao Map:', error);
      }
    }

    // SDK 로드 확인 및 재시도 (최대 2초)
    function checkSdkAndLoad(retryCount) {
      retryCount = retryCount || 0;
      if (window.kakao && window.kakao.maps && window.kakao.maps.load) {
        window.kakao.maps.load(createMap);
      } else if (retryCount < DirectionsMapper.SDK_MAX_RETRIES) {
        setTimeout(function () {
          checkSdkAndLoad(retryCount + 1);
        }, DirectionsMapper.SDK_WAIT_INTERVAL);
      } else {
        console.error('[DirectionsMapper] Failed to load Kakao Map SDK after multiple retries.');
      }
    }

    checkSdkAndLoad();
  };

  document.addEventListener('DOMContentLoaded', function () {
    if (window.previewHandler) return;
    var mapper = new DirectionsMapper();
    mapper.initialize();
    global.directionsMapperInstance = mapper;
  });

  global.DirectionsMapper = DirectionsMapper;
})(window);
