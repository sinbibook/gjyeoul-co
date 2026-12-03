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

  function IndexMapper() {
    BaseDataMapper.call(this);
  }
  IndexMapper.prototype = Object.create(BaseDataMapper.prototype);
  IndexMapper.prototype.constructor = IndexMapper;

  IndexMapper.prototype.mapPage = function () {
    this.mapPropertyNames();
    this.mapHero();
    this.mapRoomIntro();
    this.mapRoomSlides();
    this.mapFacilityBanner();
    this.mapSpecialIntro();
    this.mapSpecialList();

    if (typeof window.initIndexSwipers === 'function') window.initIndexSwipers();
  };

  // 섹션 배정
  //   hero      → 히어로 비주얼
  //   essence   → Room's Preview 헤딩
  //   signature → 미사용 (가로 배너는 property.facilities[] 를 직접 쓴다)
  //   gallery   → Special Info 헤딩 (부대시설 목록 헤딩)
  //   closing   → 원본에 대응 영역이 없어 미사용
  IndexMapper.prototype.getSection = function () {
    var page = this.getPages().index;
    return (page && page.sections && page.sections[0]) || {};
  };

  IndexMapper.prototype.mapPropertyNames = function () {
    setAllText('[data-property-name-en]', this.getPropertyNameEn());
    setAllText('[data-property-name]', this.getPropertyName());
    this.applyPropertyCaptions();
  };

  // MAPPER: pages.index.sections[0].hero → .main_visual
  // .visual_txt span("Welcome To")은 원본 장식 문구라 하드코딩으로 둔다.
  //
  // 제목은 hero.title → customFields.property.nameEn(영문 숙소명) 순으로 떨어진다.
  // 설명은 폴백 없이 hero.description 만 쓰고, 비면 <p> 째 숨긴다.
  // (subtitle 로 폴백하면 백오피스에서 의도적으로 비운 경우를 되살려 버린다)
  // 히어로 타이틀 — essence.images[0](타이틀 로고)가 있으면 글자 대신 로고를 띄운다.
  // 원본 히어로 타이틀 자리가 로고 이미지인 숙소용 (파트너 요청 title.png, 여수헤미쉬 · 제이플러스).
  // essence 는 Room's Preview 헤딩이라 사진을 안 써서 그 칸을 빌린다 (A형과 같은 자리).
  // 로고 description 이 'hero_logo_only' 면 원본이 로고만 띄우는 숙소라 Welcome To 를 숨기고 원본 크기로 띄운다.
  // 로고를 지우면(선택 해제 포함) 지금처럼 hero.title → 영문 숙소명 글자로 돌아간다.
  IndexMapper.prototype.mapHeroTitle = function (titleText) {
    var essence = this.getSection().essence || {};
    var logo = this.getSelectedImages(essence.images || [])[0];
    var logoUrl = logo && logo.url;
    var logoOnly = !!logoUrl && logo.description === 'hero_logo_only';

    document.querySelectorAll('[data-index-hero-title]').forEach(function (el) {
      var box = el.closest('.visual_txt');
      if (box) box.classList.toggle('logo-only', logoOnly);
      el.classList.toggle('has-logo', !!logoUrl);
      if (!logoUrl) {
        el.textContent = titleText;
        return;
      }
      var img = el.querySelector('img');
      if (!img) {
        el.textContent = '';
        img = document.createElement('img');
        el.appendChild(img);
      }
      if (img.getAttribute('src') !== logoUrl) img.src = logoUrl;
      img.alt = titleText;
    });
  };

  IndexMapper.prototype.mapHero = function () {
    var self = this;
    var hero = this.getSection().hero || {};
    var images = this.getSelectedImages(hero.images || []);

    this.mapHeroTitle(this.firstText(hero.title, this.getPropertyNameEn()));

    var desc = this.cleanText(hero.description);
    document.querySelectorAll('[data-index-hero-description]').forEach(function (el) {
      if (desc) {
        el.innerHTML = self.nl2br(desc);
        el.style.display = '';
      } else {
        el.textContent = '';
        el.style.display = 'none';
      }
    });

    var wrapper = document.querySelector('[data-index-hero-slides]');
    if (!wrapper) return;
    wrapper.innerHTML = '';

    if (!images.length) {
      var empty = document.createElement('div');
      empty.className = 'swiper-slide';
      ImageHelpers.applyBackgroundPlaceholder(empty, 'Hero Image');
      wrapper.appendChild(empty);
      return;
    }

    images.forEach(function (img) {
      var slide = document.createElement('div');
      slide.className = 'swiper-slide';
      if (img.url) {
        slide.style.backgroundImage = 'url(' + img.url + ')';
        slide.style.backgroundPosition = 'center';
        slide.style.backgroundSize = 'cover';
      }
      wrapper.appendChild(slide);
    });
  };

  // MAPPER: pages.index.sections[0].essence → .main_room .title_box
  IndexMapper.prototype.mapRoomIntro = function () {
    var essence = this.getSection().essence || {};
    var name = this.getPropertyName();

    setAllText('[data-index-room-title]', this.firstText(essence.title, "Room's Preview"));
    var desc = this.firstText(
      essence.description,
      name ? '편안하고 안락한 ' + name + '의 객실입니다.' : ''
    );
    setAllHtml('[data-index-room-description]', desc ? this.nl2br(desc) : '');
  };

  // MAPPER: customFields.roomtypes[] → .room_list (base 공용 렌더러)
  IndexMapper.prototype.mapRoomSlides = function () {
    this.renderRoomSlides('[data-index-room-slides]');
  };

  // 가로 배너 소제목 — 원본은 시설별 영문명(Ocean View / Private BBQ …)을 필기체로 올린다.
  // 백오피스 facilities[] 스키마에는 영문명 필드가 없어(id/name/description/usageGuide/images)
  // 시설별 영문 문구를 만들 소스가 없다. 한글을 넣으면 Great Vibes 에 글리프가 없어
  // 고딕으로 떨어지므로, 장식 문구 'Special' + 순번(01/02/03)으로 칸을 구분하고
  // 한글 시설명은 아래 줄에 둔다.
  IndexMapper.prototype.BANNER_EYEBROW = 'Special';

  IndexMapper.prototype.getBannerEyebrow = function (index) {
    return this.BANNER_EYEBROW + ' ' + ('0' + (index + 1)).slice(-2);
  };

  // MAPPER: property.facilities[0..2] → .main_bar_bnr (가로 배너 3칸)
  //
  // 원본도 이 밴드를 부대시설 3개(오션뷰 / 반려견 플레이그라운드 / 개별 바베큐)에서 뽑아
  // 이미지 + 소제목 + 한 줄 텍스트로 좌우 지그재그 배치한다. 같은 소스를 쓴다.
  //   이미지 : facilities[i] 대표 이미지 → placeholder
  //   소제목 : 'Special 01' / '02' / '03' (장식 필기체 + 순번)
  //   시설명 : facilities[i].name
  //   설명   : 노출하지 않는다 — 시설 설명은 길게 들어와 조각컷 배너가 무거워진다
  //            (시설 상세 페이지에서 보인다)
  // pages.index.sections[0].signature 는 이 밴드에 쓰지 않는다.
  // (섹션 객체 하나에 title/description 이 한 벌뿐이라 3칸을 채울 수 없다)
  // 부대시설이 하나도 없으면 밴드 전체를 숨긴다.
  IndexMapper.prototype.mapFacilityBanner = function () {
    var self = this;
    var facilities = this.getProperty().facilities || [];

    var wrap = document.querySelector('[data-index-facility-banner]');
    var ul = document.querySelector('[data-index-facility-banner-items]');
    if (!ul) return;
    ul.innerHTML = '';

    var items = [];
    facilities.slice(0, 3).forEach(function (f) {
      var name = self.cleanText(f.name);
      if (!name) return;
      items.push({
        url: self.getFirstSelectedImage(f.images || []),
        name: name
      });
    });

    if (!items.length) {
      if (wrap) wrap.style.display = 'none';
      return;
    }
    if (wrap) wrap.style.display = '';

    items.forEach(function (item, i) {
      var li = document.createElement('li');

      var img = document.createElement('div');
      img.className = 'img';
      self.setBackground(img, item.url, '부대시설 이미지');

      var box = document.createElement('div');
      box.className = 'txt_box';

      var strong = document.createElement('strong');
      strong.textContent = self.getBannerEyebrow(i);
      box.appendChild(strong);

      var name = document.createElement('p');
      name.className = 'bnr_name';
      name.textContent = item.name;
      box.appendChild(name);

      li.appendChild(img);
      li.appendChild(box);
      ul.appendChild(li);
    });
  };

  // MAPPER: pages.index.sections[0].gallery → .main_special .title_box
  // 이 영역은 부대시설 목록의 헤딩이라 마무리 문구(closing)보다 gallery 가 맞다.
  // 카드 이미지는 여전히 property.facilities[] 에서 가져온다 (gallery.images 는 쓰지 않는다).
  IndexMapper.prototype.mapSpecialIntro = function () {
    var gallery = this.getSection().gallery || {};
    var name = this.getPropertyName();

    setAllText('[data-index-special-title]', this.firstText(gallery.title, 'Special Info'));
    var desc = this.firstText(
      gallery.description,
      name ? name + '에 준비된 부대시설 & 서비스 입니다.' : ''
    );
    setAllHtml('[data-index-special-description]', desc ? this.nl2br(desc) : '');
  };

  // MAPPER: property.facilities[] → ul.special_list (base 공용 렌더러)
  // 렌더 후 개수에 맞춰 열 수를 다시 계산한다 (5개 → 4+1 대신 3+2).
  IndexMapper.prototype.mapSpecialList = function () {
    this.renderSpecialCards('[data-index-special-list]');
    if (window.TplGrid) window.TplGrid.apply('[data-index-special-list]');
  };

  document.addEventListener('DOMContentLoaded', function () {
    if (window.previewHandler) return;
    var mapper = new IndexMapper();
    mapper.initialize();
    global.indexMapperInstance = mapper;
  });

  global.IndexMapper = IndexMapper;
})(window);
