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

  function MainMapper() {
    BaseDataMapper.call(this);
  }
  MainMapper.prototype = Object.create(BaseDataMapper.prototype);
  MainMapper.prototype.constructor = MainMapper;

  MainMapper.prototype.mapPage = function () {
    this.mapPropertyNames();
    this.mapHero();
    this.mapAbout();
    this.mapFixedBanner();
    this.mapLandscape();

    if (typeof window.initMainSwipers === 'function') window.initMainSwipers();
  };

  // main 페이지 섹션 (customFields.pages.main.sections[0])
  //   hero.images       = 서브 히어로 슬라이더
  //   hero.title/desc   = 본문 .title_box (대제목 + 부제)
  //   about[]           = 펜션소개 .about_img_bnr 블록 반복 (콜라주 + 소제목 + 설명)
  // 외경 갤러리의 이미지는 홈페이지 외경(customFields.property.images, property_exterior)을 쓴다.
  // 숙소 > 외부풍경(property.images[0].exterior)은 쓰지 않는다 (getExteriorImages 참고).
  MainMapper.prototype.getSection = function () {
    var page = this.getPages().main;
    return (page && page.sections && page.sections[0]) || {};
  };

  MainMapper.prototype.mapPropertyNames = function () {
    setAllText('[data-property-name-en]', this.getPropertyNameEn());
    setAllText('[data-property-name]', this.getPropertyName());
    this.applyPropertyCaptions();
  };

  // 원본이 "Yeoul," 처럼 영문 숙소명 + 쉼표를 장식으로 쓰는 자리.
  // 영문명이 없으면 한글 숙소명으로 떨어뜨린다 (쉼표만 남는 것 방지).
  MainMapper.prototype.getNameLead = function () {
    var nameEn = this.cleanText(this.getPropertyNameEn());
    if (nameEn) return nameEn + ',';
    var name = this.getPropertyName();
    return name ? name + ',' : '';
  };

  // ── 이미지 소스 ────────────────────────────────────────
  // 세 풀이 서로 다른 업로드 경로라 실제 데이터에서 겹치지 않는다.
  //   main_hero / main_about / 홈페이지 외경(property_exterior)
  MainMapper.prototype.getAboutImages = function () {
    var section = this.getSection();
    var blocks = Array.isArray(section.about) ? section.about : [];
    var list = [];
    var self = this;
    blocks.forEach(function (block) {
      self.getSelectedImages((block && block.images) || []).forEach(function (img) {
        if (img && img.url) list.push(img);
      });
    });
    return list;
  };

  // 홈페이지 외경 — customFields.property.images 중 category=property_exterior (isSelected + sortOrder 순).
  // 임포트가 원본 view.html 외경 조각컷을 여기에 담고, 백오피스 홈페이지 외경에서 고칠 수 있다.
  // 숙소 > 외부풍경(property.images[0].exterior)은 Trip11 동기화 사진이라 원본 조각컷과 달라
  // 쓰지 않는다 (C · E 템플릿과 같은 소스).
  MainMapper.prototype.getExteriorImages = function () {
    var cf = this.getCustomFields();
    var list = ((cf.property && cf.property.images) || []).filter(function (img) {
      return img && img.category === 'property_exterior';
    });
    return this.getSelectedImages(list);
  };

  // 개별 슬롯이 비었을 때 끌어다 쓰는 공용 pool (URL 중복 제거)
  MainMapper.prototype.getImagePool = function () {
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
    push(this.getAboutImages());
    push(this.getExteriorImages());
    push(this.getSelectedImages((this.getSection().hero || {}).images || []));
    return pool;
  };

  // ── 콜라주 ──────────────────────────────────────────────
  // .about_img_bnr .img ul 은 li 가 서로 겹쳐 배치되는 콜라주다
  // (img01 79.3% / img02 51% 우측 -16% / img03 44.9% clear / img04 39.6%).
  //
  // 칸은 이미지 개수만큼만 만든다. 모자란 칸을 다른 소스로 메우면
  // 백오피스에서 3장만 고른 의도가 무시되고 엉뚱한 사진이 끼어든다.
  // 이미지가 하나도 없을 때만 전체 칸을 placeholder 로 세워 매핑 위치를 보여준다.
  MainMapper.prototype.COLLAGE_CLASSES = ['img01', 'img02', 'img03', 'img04'];

  MainMapper.prototype.applyCollageImage = function (img, picked, label, index) {
    if (picked && picked.url) {
      img.src = picked.url;
      img.alt = '';
      img.classList.remove('empty-image-placeholder');
    } else {
      ImageHelpers.applyPlaceholder(img, label + ' ' + (index + 1));
    }
  };

  // HTML 에 이미 있는 li 슬롯을 채운다 (외경 갤러리처럼 고정 블록용).
  // 이미지보다 슬롯이 많으면 남는 li 는 숨긴다.
  MainMapper.prototype.fillCollage = function (selector, images, label) {
    var self = this;

    document.querySelectorAll(selector).forEach(function (ul) {
      var slots = ul.querySelectorAll('li');
      var shown = images.length ? Math.min(images.length, slots.length) : slots.length;

      slots.forEach(function (li, i) {
        var img = li.querySelector('img');
        if (!img) return;

        if (i >= shown) {
          li.style.display = 'none';
          return;
        }
        li.style.display = '';
        self.applyCollageImage(img, images[i], label, i);
      });

      // 개수별 배치는 CSS 가 잡는다 (1~2장이면 원본 콜라주 대신 단순 그리드)
      ul.setAttribute('data-count', shown);
    });
  };

  // .img > ul > li(img01~04) 를 통째로 만든다 (about[] 블록처럼 개수가 유동적인 경우)
  MainMapper.prototype.buildCollage = function (images, label) {
    var self = this;
    var classes = this.COLLAGE_CLASSES;
    // 이미지가 없으면 칸 전체를 placeholder 로, 있으면 개수만큼만 (최대 4칸)
    var count = images.length ? Math.min(images.length, classes.length) : classes.length;

    var wrap = document.createElement('div');
    wrap.className = 'img';
    var ul = document.createElement('ul');

    classes.slice(0, count).forEach(function (cls, i) {
      var li = document.createElement('li');
      li.className = cls;
      var img = document.createElement('img');
      self.applyCollageImage(img, images[i], label, i);
      li.appendChild(img);
      ul.appendChild(li);
    });

    wrap.appendChild(ul);
    return wrap;
  };

  // 예약 버튼 — 매퍼가 만든 요소라 header-footer-mapper 실행 순서에 기대지 않고
  // 여기서 직접 href 를 넣는다.
  MainMapper.prototype.buildReserveButton = function () {
    var url = this.getBookingUrl();
    var a = document.createElement('a');
    a.className = 'btn_reserve';
    a.textContent = '예약하기';
    a.setAttribute('data-booking-link', '');
    a.href = url;
    if (url !== '#!') a.target = '_blank';
    return a;
  };

  function renderSlides(selector, images, label) {
    var wrapper = document.querySelector(selector);
    if (!wrapper) return;
    wrapper.innerHTML = '';

    if (!images.length) {
      var empty = document.createElement('div');
      empty.className = 'swiper-slide';
      ImageHelpers.applyBackgroundPlaceholder(empty, label);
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
  }

  // MAPPER: pages.main.sections[0].hero → 히어로 슬라이더 + 본문 .title_box
  //
  // 히어로(88px 필기체)에는 문구를 넣지 않는다. 길이가 들쭉날쭉해 레이아웃이 무너진다.
  //   히어로 span   = '{nameEn},'
  //   히어로 strong = 'About' 페이지 라벨 고정 (원본과 동일)
  //   히어로 p      = '{name} 펜션소개' (data-property-caption)
  //
  // hero.title / hero.description 은 본문 .title_box 가 받는다.
  //   h3 = hero.title       → 'Welcome to {nameEn}' → 'About'
  //   p  = hero.description → '{name}을/를 소개합니다.'
  MainMapper.prototype.mapHero = function () {
    var hero = this.getSection().hero || {};
    var nameEn = this.cleanText(this.getPropertyNameEn());
    var name = this.getPropertyName();

    setAllText('[data-main-hero-eyebrow]', this.getNameLead());

    setAllText(
      '[data-main-about-title]',
      this.firstText(hero.title, nameEn ? 'Welcome to ' + nameEn : 'About')
    );
    setAllHtml(
      '[data-main-about-subtitle]',
      this.nl2br(
        this.firstText(hero.description, name ? this.withJosa(name, '을/를') + ' 소개합니다.' : '')
      )
    );

    var images = this.getSelectedImages(hero.images || []);
    if (!images.length) images = this.getImagePool();
    renderSlides('[data-main-hero-slides]', images, '펜션소개 히어로');
  };

  // MAPPER: pages.main.sections[0].about[] → .about_img_bnr 블록 반복
  //
  // 블록 하나 = 콜라주 4칸 + 소제목 + 설명 + 예약 버튼.
  // about[] 길이만큼 만들고, 짝수 번째 블록은 좌우를 뒤집어 지그재그로 배치한다.
  //   콜라주 ← block.images   소제목 ← block.title   설명 ← block.description
  MainMapper.prototype.mapAbout = function () {
    var self = this;
    var blocks = this.getSection().about;
    blocks = Array.isArray(blocks) ? blocks : [];
    // 블록이 하나도 없어도 영역은 남긴다 (매핑 위치 안내용 placeholder 노출)
    if (!blocks.length) blocks = [{}];

    document.querySelectorAll('[data-main-about-blocks]').forEach(function (container) {
      container.innerHTML = '';

      blocks.forEach(function (block, i) {
        // 짝수 번째(0-based 홀수) 블록을 좌우 반전한다 — 배치는 CSS 담당
        var isReverse = i % 2 === 1;

        var bnr = document.createElement('div');
        bnr.className = 'about_img_bnr' + (isReverse ? ' is-reverse' : '');

        var imgWrap = self.buildCollage(
          self.getSelectedImages((block && block.images) || []),
          '펜션소개 이미지'
        );

        var txt = document.createElement('div');
        txt.className = 'txt';

        var strong = document.createElement('strong');
        strong.textContent = self.firstText(block && block.title, self.getNameLead());

        var p = document.createElement('p');
        var desc = self.cleanText(block && block.description);
        if (desc) p.innerHTML = self.nl2br(desc);
        else p.style.display = 'none';

        txt.appendChild(strong);
        txt.appendChild(p);
        txt.appendChild(self.buildReserveButton());

        // DOM 순서는 항상 이미지 → 텍스트로 고정한다.
        // 좌우 반전(지그재그)은 CSS 가 flex-direction:row-reverse 로 처리한다.
        // 세로로 쌓이는 1023px 이하에서는 그 flex 를 풀어 DOM 순서 그대로
        // '이미지 위 / 텍스트 아래' 가 되게 한다 (모바일에서 순서가 뒤집히지 않는다).
        bnr.appendChild(imgWrap);
        bnr.appendChild(txt);
        container.appendChild(bnr);
      });
    });
  };

  // MAPPER: 고정 배경 배너 배경
  //
  // 외경 갤러리가 홈페이지 외경을 앞에서부터 쓰기 때문에 여기서도 그걸 쓰면
  // 같은 사진이 두 번 나올 수 있다. 몇 장이 올라올지는 알 수 없으므로
  // 장수에 기대지 않고, 외경과 **다른 카테고리**를 먼저 찾는다.
  //   thumbnail → commonArea → surrounding → 홈페이지 외경 마지막 장 → 공용 pool → placeholder
  // (앞의 셋이 모두 비었을 때만 외경으로 내려가고, 그때는 중복을 감수한다)
  MainMapper.prototype.FIXED_BNR_CATEGORIES = ['thumbnail', 'commonArea', 'surrounding'];

  MainMapper.prototype.getFixedBannerImage = function () {
    // 크롤러가 원본 `.about_fixed_bnr` 배경을 index.closing.images 에 담는다.
    // 숙소 이미지(property.images)로는 못 넘긴다 — ingest 가 customFields.property.images
    // 를 전부 property_exterior 로 밀어 넣어 thumbnail 지정이 살아남지 않는다.
    var closing = this.getIndexSection().closing || {};
    var fromClosing = this.getSelectedImages(closing.images || []);
    if (fromClosing.length) return fromClosing[0];

    var picked = this.pickPropertyImage(this.FIXED_BNR_CATEGORIES);
    if (picked) return picked;

    var pool = this.getExteriorImages();
    if (!pool.length) pool = this.getImagePool();
    return pool.length ? pool[pool.length - 1] : null;
  };

  MainMapper.prototype.mapFixedBanner = function () {
    var el = document.querySelector('[data-main-fixed-bnr]');
    if (el) this.setBackground(el, (this.getFixedBannerImage() || {}).url, '펜션 전경');

    var name = this.getPropertyName();
    setAllText('[data-main-fixed-title]', this.getNameLead());
    setAllText(
      '[data-main-fixed-description]',
      name ? '완벽한 휴식을 선물하는 ' + name + ' 입니다.' : ''
    );
  };

  // MAPPER: 외경 갤러리
  //   이미지  ← 홈페이지 외경 (customFields.property.images, property_exterior)
  //   문구    ← 전부 고정 (숙소명만 치환)
  //
  // hero.title / hero.description 은 본문 .title_box 가 쓴다 (mapHero 참고).
  // 여기서도 쓰면 한 페이지에 같은 문구가 두 번 나온다.
  //
  // 콜라주 옆 .txt 에는 설명 문구를 두지 않는다. main.html 은 원본 about + view 를
  // 합친 페이지라, 바로 위 .title_box 가 이미 '{name}의 전경을 확인해 보세요.' 를 말한다.
  // customFields.pages.index.sections[0] — main.html 이 signature / closing 을 빌려 쓴다.
  // pages.main 의 섹션에는 hero / about[] 밖에 없어 담을 자리가 없다 (D2 도 같은 방식).
  MainMapper.prototype.getIndexSection = function () {
    var pages = this.getPages();
    var sections = (pages.index && pages.index.sections) || [];
    return sections[0] || {};
  };

  MainMapper.prototype.LANDSCAPE_LEAD =
    'This place provides the best time for those who are staying';

  MainMapper.prototype.mapLandscape = function () {
    var name = this.getPropertyName();
    var nameEn = this.cleanText(this.getPropertyNameEn());

    this.fillCollage('[data-main-landscape-images]', this.getExteriorImages(), '펜션 전경');

    setAllText('[data-main-landscape-title]', nameEn ? nameEn + ', Landscape' : 'Landscape');
    setAllText('[data-main-landscape-subtitle]', name ? name + '의 전경을 확인해 보세요.' : '');
    setAllText('[data-main-landscape-lead]', this.LANDSCAPE_LEAD);

    // 설명 — 원본 view.html `.about_img_bnr .txt p` 의 숙소별 문구.
    // pages.main 에는 hero/about[] 뿐이라 크롤러가 index.signature 에 담는다.
    // 값이 없으면 <p> 째 숨긴다 (예전처럼 고정 카피를 만들어 넣지 않는다).
    var landscapeDesc = this.cleanText(
      this.getIndexSection().signature && this.getIndexSection().signature.description
    );
    var self = this;
    document.querySelectorAll('[data-main-landscape-description]').forEach(function (el) {
      el.innerHTML = landscapeDesc ? self.nl2br(landscapeDesc) : '';
      el.style.display = landscapeDesc ? '' : 'none';
    });
  };

  document.addEventListener('DOMContentLoaded', function () {
    if (window.previewHandler) return;
    var mapper = new MainMapper();
    mapper.initialize();
    global.mainMapperInstance = mapper;
  });

  global.MainMapper = MainMapper;
})(window);
