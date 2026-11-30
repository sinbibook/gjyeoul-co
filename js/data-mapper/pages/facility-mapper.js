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

  function FacilityMapper() {
    BaseDataMapper.call(this);
  }
  FacilityMapper.prototype = Object.create(BaseDataMapper.prototype);
  FacilityMapper.prototype.constructor = FacilityMapper;

  FacilityMapper.prototype.mapPage = function () {
    this.mapPropertyNames();
    this.mapNav();
    this.mapHeadings();
    this.mapHero();
    this.mapDescription();
    this.mapGallery();
    this.mapFacilityList();

    if (typeof window.initFacilitySwipers === 'function') window.initFacilitySwipers();
  };

  FacilityMapper.prototype.mapPropertyNames = function () {
    setAllText('[data-property-name-en]', this.getPropertyNameEn());
    setAllText('[data-property-name]', this.getPropertyName());
    this.applyPropertyCaptions();
  };

  // ── 현재 시설 ──────────────────────────────────────────
  // 시설 목록의 단일 소스는 property.facilities[] 다.
  // pages.facility[] 는 시설별 페이지 섹션(hero / about / experience)을 담는 배열로
  // id 매칭해서 문구·이미지를 보강하는 용도다. 백오피스에서 안 만들면 빈 배열로 온다.
  FacilityMapper.prototype.getFacilities = function () {
    return this.getProperty().facilities || [];
  };

  FacilityMapper.prototype.getFacilityIdFromUrl = function () {
    try {
      return new URLSearchParams(window.location.search).get('id') || '';
    } catch (e) {
      return '';
    }
  };

  FacilityMapper.prototype.getCurrentFacility = function () {
    var facilities = this.getFacilities();
    if (!facilities.length) return null;

    var id = this.getFacilityIdFromUrl();
    if (!id) return facilities[0];

    var found = null;
    facilities.forEach(function (f) {
      if (!found && String(f.id) === String(id)) found = f;
    });
    return found || facilities[0];
  };

  // pages.facility[] 에서 같은 id 의 섹션을 찾는다 (없으면 빈 객체)
  FacilityMapper.prototype.getFacilitySection = function (facility) {
    if (!facility) return {};
    var pages = this.getPages().facility;
    var list = Array.isArray(pages) ? pages : [];

    var found = null;
    list.forEach(function (page) {
      if (!found && String(page.id) === String(facility.id)) found = page;
    });
    return (found && found.sections && found.sections[0]) || {};
  };

  // 시설 이미지 — 섹션 이미지(hero → about)를 먼저 보고 없으면 facilities[].images
  FacilityMapper.prototype.getFacilityImages = function (facility) {
    var section = this.getFacilitySection(facility);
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

    push(this.getSelectedImages((section.hero && section.hero.images) || []));
    push(this.getSelectedImages((section.about && section.about.images) || []));
    push(this.getSelectedImages((facility && facility.images) || []));

    return pool;
  };

  // MAPPER: property.facilities[] → .sub_cate_wrap 탭
  FacilityMapper.prototype.mapNav = function () {
    var self = this;
    var facilities = this.getFacilities();
    var currentId = String((this.getCurrentFacility() || {}).id || '');

    document.querySelectorAll('[data-special-nav]').forEach(function (ul) {
      ul.innerHTML = '';
      facilities.forEach(function (f) {
        var name = self.cleanText(f.name);
        if (!name) return;

        var li = document.createElement('li');
        if (String(f.id) === currentId) li.className = 'on';

        var a = document.createElement('a');
        a.href = './facility.html?id=' + f.id;
        a.textContent = name;
        a.title = name;

        li.appendChild(a);
        ul.appendChild(li);
      });
    });
  };

  // MAPPER: 시설명 — 히어로와 본문 .title_box 가 같은 슬롯을 쓴다
  //   strong / h3 = nameEn → name
  //   p           = nameEn 이 있을 때만 한글명 (없으면 위와 같은 문구라 숨긴다)
  // facilities[] 스키마에는 영문명 필드가 없어 실제로는 h3 가 한글명으로 떨어진다.
  FacilityMapper.prototype.mapHeadings = function () {
    var facility = this.getCurrentFacility() || {};
    var nameEn = this.cleanText(facility.nameEn);
    var name = this.cleanText(facility.name);

    setAllText('[data-special-title]', this.firstText(nameEn, name));

    var subtitle = nameEn ? name : '';
    document.querySelectorAll('[data-special-subtitle]').forEach(function (el) {
      el.textContent = subtitle;
      el.style.display = subtitle ? '' : 'none';
    });
  };

  // MAPPER: 히어로 슬라이더
  FacilityMapper.prototype.mapHero = function () {
    var images = this.getFacilityImages(this.getCurrentFacility());
    var wrapper = document.querySelector('[data-special-hero-slides]');
    if (!wrapper) return;
    wrapper.innerHTML = '';

    if (!images.length) {
      var empty = document.createElement('div');
      empty.className = 'swiper-slide';
      ImageHelpers.applyBackgroundPlaceholder(empty, '부대시설 이미지');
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

  // MAPPER: .special_img_bnr > p (시설 이용안내)
  //
  //   pages.facility[].sections[0].hero.title  ← 백오피스에서 직접 입력한 값 (1순위)
  //   → facilities[].usageGuide                ← 상세 페이지의 주 내용
  //   → facilities[].description
  //
  // 상세 페이지에서는 usageGuide 가 description 보다 앞선다. 운영에서 description 은
  // 한 줄짜리 소개 카피로만 쓰고 실제 안내(이용 요금/시간/제약)는 usageGuide 에 넣기 때문이다.
  // E / L 템플릿도 hero.title → usageGuide 순서를 쓴다.
  // (index 의 가로 배너는 반대로 description 만 쓴다 — 한 줄 카피 자리라 목록이 들어가면 무너진다)
  //
  // usageGuide 는 "- 이용 요금: 무료" 형태의 여러 줄이라 그대로 <br> 로 펼친다.
  FacilityMapper.prototype.mapDescription = function () {
    var self = this;
    var facility = this.getCurrentFacility() || {};
    var section = this.getFacilitySection(facility);
    var hero = section.hero || {};

    // description(소개문)과 usageGuide(이용안내)를 한 줄 띄워 **둘 다** 보여준다.
    // 예전에는 폴백이라 description 이 있으면 usageGuide 가 통째로 묻혔다 —
    // 이용 요금·시간·제약이 화면에서 사라졌다. 둘 다 비면 슬롯을 숨긴다.
    // (t-template-H · I · J 와 같은 방식)
    var body = this.cleanText(facility.description);
    var guide = this.cleanText(facility.usageGuide);
    var joined = body + (body && guide ? '\n\n' : '') + guide;
    var desc = this.firstText(hero.title, joined);

    document.querySelectorAll('[data-special-description]').forEach(function (el) {
      el.innerHTML = desc ? self.nl2br(desc) : '';
      el.style.display = desc ? '' : 'none';
    });
  };

  // MAPPER: .special_img_bnr .img — 사진 콜라주 (최대 4칸)
  //
  // 히어로가 앞에서부터 쓰므로 뒤쪽 컷을 골라 같은 사진이 반복되지 않게 한다.
  // 사진이 4장 이하면 겹침을 감수하고 앞에서부터 채운다.
  //
  // 원본은 폭·비율이 서로 다른 고정 4칸 직소다. 시설마다 사진 수가 달라
  // 1~3장이면 배치가 무너지므로 ul 에 data-count 를 넣고 CSS 가 개수별로 다시 잡는다.
  // 남는 li 는 숨긴다.
  FacilityMapper.prototype.mapGallery = function () {
    var pool = this.getFacilityImages(this.getCurrentFacility());
    var picked = pool.length > 4 ? pool.slice(-4) : pool.slice(0, 4);

    document.querySelectorAll('[data-special-gallery]').forEach(function (ul) {
      var slots = ul.querySelectorAll('li');

      slots.forEach(function (li, i) {
        if (i >= picked.length) {
          li.style.display = 'none';
          li.style.backgroundImage = '';
          return;
        }
        li.style.display = '';
        li.style.backgroundImage = 'url(' + picked[i].url + ')';
        li.style.backgroundRepeat = 'no-repeat';
        li.style.backgroundPosition = 'center';
        li.style.backgroundSize = 'cover';
      });

      // 이미지가 하나도 없으면 첫 칸만 placeholder 로 남긴다
      if (!picked.length && slots[0]) {
        slots[0].style.display = '';
        ImageHelpers.applyBackgroundPlaceholder(slots[0], '부대시설 이미지');
      }

      // 개수별 배치는 CSS 가 잡는다 (4장 이상이면 원본 직소 그대로)
      ul.setAttribute('data-count', picked.length || 1);
    });
  };

  // MAPPER: 하단 전체 부대시설 목록 (index 와 같은 카드 렌더러 + 열 배분)
  FacilityMapper.prototype.mapFacilityList = function () {
    var name = this.getPropertyName();

    setAllText('[data-special-list-title]', 'Special Info');
    var desc = name ? name + '에 준비된 부대시설 & 서비스 입니다.' : '';
    setAllHtml('[data-special-list-description]', desc ? this.nl2br(desc) : '');

    this.renderSpecialCards('[data-special-list]');
    if (window.TplGrid) window.TplGrid.apply('[data-special-list]');
  };

  document.addEventListener('DOMContentLoaded', function () {
    if (window.previewHandler) return;
    var mapper = new FacilityMapper();
    mapper.initialize();
    global.specialMapperInstance = mapper;
  });

  global.FacilityMapper = FacilityMapper;
})(window);
