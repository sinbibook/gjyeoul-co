(function (global) {
  'use strict';

  function setAllText(selector, value) {
    document.querySelectorAll(selector).forEach(function (el) {
      el.textContent = value;
    });
  }

  function NearbyAttractionsMapper() {
    BaseDataMapper.call(this);
  }
  NearbyAttractionsMapper.prototype = Object.create(BaseDataMapper.prototype);
  NearbyAttractionsMapper.prototype.constructor = NearbyAttractionsMapper;

  NearbyAttractionsMapper.prototype.mapPage = function () {
    if (this.isDisabled()) {
      window.location.replace('./404.html');
      return;
    }

    this.mapPropertyNames();
    this.mapHeadings();
    this.mapHero();
    this.mapList();

    if (typeof window.initNearbySwipers === 'function') window.initNearbySwipers();
  };

  NearbyAttractionsMapper.prototype.mapPropertyNames = function () {
    setAllText('[data-property-name-en]', this.getPropertyNameEn());
    setAllText('[data-property-name]', this.getPropertyName());
    this.applyPropertyCaptions();
  };

  // nearbyAttractions 페이지 섹션 (customFields.pages.nearbyAttractions.sections[0])
  //   hero    = 서브 히어로 슬라이더
  //   about[] = 여행지 블록 배열 { title, description, images }
  //   enabled = false 면 헤더 TRAVEL 메뉴에서 숨김 (header-footer-mapper 가 처리)
  NearbyAttractionsMapper.prototype.getSection = function () {
    var page = this.getPages().nearbyAttractions;
    return (page && page.sections && page.sections[0]) || {};
  };

  // sections[0].enabled === false 면 헤더 메뉴도 숨겨진다.
  // 직접 URL 로 들어온 경우와 프리뷰를 위해 404 로 보낸다.
  NearbyAttractionsMapper.prototype.isDisabled = function () {
    return this.getSection().enabled === false;
  };

  // MAPPER: 본문 .title_box — 고정 문구
  // 히어로 strong('Travel') / p('{name}, 주변여행지')도 고정이다.
  NearbyAttractionsMapper.prototype.mapHeadings = function () {
    var name = this.getPropertyName();

    setAllText('[data-nearby-title]', 'Travel Info');
    setAllText('[data-nearby-subtitle]', name ? name + ' 주변여행지' : '주변여행지');
  };

  // MAPPER: nearbyAttractions.hero.images → 히어로 슬라이더
  // 히어로 전용 이미지가 없으면 여행지 블록 이미지로 채운다.
  NearbyAttractionsMapper.prototype.mapHero = function () {
    var hero = this.getSection().hero || {};
    var images = this.getSelectedImages(hero.images || []);

    if (!images.length) {
      var self = this;
      this.getBlocks().forEach(function (block) {
        self.getSelectedImages((block && block.images) || []).forEach(function (img) {
          if (img && img.url) images.push(img);
        });
      });
      images = images.slice(0, 5);
    }

    var wrapper = document.querySelector('[data-nearby-hero-slides]');
    if (!wrapper) return;
    wrapper.innerHTML = '';

    if (!images.length) {
      var empty = document.createElement('div');
      empty.className = 'swiper-slide';
      ImageHelpers.applyBackgroundPlaceholder(empty, '주변여행지 히어로');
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

  NearbyAttractionsMapper.prototype.getBlocks = function () {
    var about = this.getSection().about;
    return Array.isArray(about) ? about : [];
  };

  // ── 설명 파싱 ──────────────────────────────────────────
  // 원본 li 는 본문 / 자료출처 / 거리 세 덩어리다.
  //   <p>본문…<span>자료출처 - …</span><em>펜션에서 약 561m, 도보 약 9분 거리</em></p>
  //
  // 거리(<em>)는 **images[0].description** 이 정본이다.
  // C2 / D2 / L 이 모두 그 필드를 거리 정보로 쓴다.
  // 출처(<span>)는 전용 필드가 없어 block.description 안에서 줄 단위로 가려낸다.
  // (A 템플릿 주석: "출처가 필요하면 크롤러가 description 끝에 포함시켜 내려준다")
  //
  // images[0].description 이 비어 있을 때만 block.description 에서 거리 줄을 찾는다.
  //   · '자료출처' / '출처' 로 시작하는 줄 → <span>
  //   · '펜션에서' 로 시작하거나 '거리' 로 끝나는 줄 → <em>
  //   · 나머지 → 본문
  NearbyAttractionsMapper.prototype.SOURCE_RE = /^\s*(자료\s*출처|출처)\s*[-:]?/;
  NearbyAttractionsMapper.prototype.DISTANCE_RE = /^\s*(펜션에서|숙소에서)|거리\s*$/;

  NearbyAttractionsMapper.prototype.parseDescription = function (text) {
    var self = this;
    var body = [];
    var source = '';
    var distance = '';

    this.cleanText(text)
      .split('\n')
      .forEach(function (raw) {
        var line = raw.trim();
        if (!line) return;

        if (!source && self.SOURCE_RE.test(line)) {
          source = line;
          return;
        }
        if (!distance && self.DISTANCE_RE.test(line)) {
          distance = line;
          return;
        }
        body.push(line);
      });

    return { body: body.join('\n'), source: source, distance: distance };
  };

  // ── 여행지 항목 ────────────────────────────────────────
  // 1순위: nearbyAttractions.about[]  { title, description, images }
  // 폴백  : property.nearbyAttractions[] — 이름만 담긴 문자열 배열이라 사진/설명이 없다
  NearbyAttractionsMapper.prototype.getItems = function () {
    var self = this;
    var blocks = this.getBlocks();

    if (blocks.length) {
      return blocks
        .map(function (block) {
          var parsed = self.parseDescription(block && block.description);
          var images = self.getSelectedImages((block && block.images) || []);
          var first = images[0] || ((block && block.images) || [])[0] || null;

          return {
            title: self.cleanText(block && block.title),
            body: parsed.body,
            source: parsed.source,
            // 거리 : images[0].description 이 정본, 없으면 본문에서 가려낸 줄
            distance: self.firstText(first && first.description, parsed.distance),
            image: (first && first.url) || ''
          };
        })
        .filter(function (item) {
          return !!(item.title || item.body || item.image);
        });
    }

    var names = this.getProperty().nearbyAttractions || [];
    return names
      .filter(function (name) {
        return typeof name === 'string' && name.trim();
      })
      .map(function (name) {
        return { title: name.trim(), body: '', source: '', distance: '', image: '' };
      });
  };

  // MAPPER: .travel_list ul → li 반복
  // strong:before 가 01. 02. 번호를 CSS 카운터로 붙이므로 매퍼는 번호를 넣지 않는다.
  NearbyAttractionsMapper.prototype.mapList = function () {
    var items = this.getItems();

    document.querySelectorAll('[data-nearby-list]').forEach(function (ul) {
      ul.innerHTML = '';

      items.forEach(function (item) {
        var li = document.createElement('li');

        var img = document.createElement('img');
        if (item.image) {
          img.src = item.image;
          img.alt = item.title || '주변여행지';
        } else {
          ImageHelpers.applyPlaceholder(img, '주변여행지 이미지');
        }
        li.appendChild(img);

        var strong = document.createElement('strong');
        strong.textContent = item.title;
        li.appendChild(strong);

        // 본문/출처/거리가 하나도 없으면 p 를 만들지 않는다 (이름만 있는 폴백 경로)
        if (!item.body && !item.source && !item.distance) {
          ul.appendChild(li);
          return;
        }

        var p = document.createElement('p');
        if (item.body) p.appendChild(document.createTextNode(item.body));

        if (item.source) {
          var span = document.createElement('span');
          span.textContent = item.source;
          p.appendChild(span);
        }
        if (item.distance) {
          var em = document.createElement('em');
          em.textContent = item.distance;
          p.appendChild(em);
        }

        li.appendChild(p);
        ul.appendChild(li);
      });
    });
  };

  document.addEventListener('DOMContentLoaded', function () {
    if (window.previewHandler) return;
    var mapper = new NearbyAttractionsMapper();
    mapper.initialize();
    global.nearbyAttractionsMapperInstance = mapper;
  });

  global.NearbyAttractionsMapper = NearbyAttractionsMapper;
})(window);
