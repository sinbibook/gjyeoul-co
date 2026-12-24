(function (global) {
  'use strict';

  function setAllText(selector, value) {
    document.querySelectorAll(selector).forEach(function (el) {
      el.textContent = value;
    });
  }

  function ReservationMapper() {
    BaseDataMapper.call(this);
  }
  ReservationMapper.prototype = Object.create(BaseDataMapper.prototype);
  ReservationMapper.prototype.constructor = ReservationMapper;

  ReservationMapper.prototype.mapPage = function () {
    this.mapPropertyNames();
    this.mapHeadings();
    this.mapHero();
    this.mapBlocks();

    if (typeof window.initReservationSwipers === 'function') window.initReservationSwipers();
  };

  ReservationMapper.prototype.mapPropertyNames = function () {
    setAllText('[data-property-name-en]', this.getPropertyNameEn());
    setAllText('[data-property-name]', this.getPropertyName());
    this.applyPropertyCaptions();
  };

  // reservation 페이지 섹션 (customFields.pages.reservation.sections[0])
  //   hero  = 서브 히어로 슬라이더
  //   about = 안내 블록 배경 이미지
  ReservationMapper.prototype.getSection = function () {
    var page = this.getPages().reservation;
    return (page && page.sections && page.sections[0]) || {};
  };

  // MAPPER: 본문 .title_box — 고정 문구
  //   h3 = '{nameEn}, Reservation'
  //   p  = '{name}의 이용안내를 확인하세요.'
  // 히어로 strong('Reservation') / p('이용안내')는 원본 그대로 페이지 라벨 고정이다.
  ReservationMapper.prototype.mapHeadings = function () {
    var name = this.getPropertyName();
    var nameEn = this.cleanText(this.getPropertyNameEn());

    setAllText('[data-reservation-title]', nameEn ? nameEn + ', Reservation' : 'Reservation');
    setAllText('[data-reservation-subtitle]', name ? name + '의 이용안내를 확인하세요.' : '');
  };

  // 안내 블록 배경으로 쓸 이미지 pool
  //   reservation.about.images → reservation.hero.images(2번째부터)
  //   → 숙소 이미지(thumbnail / exterior / commonArea / surrounding)
  ReservationMapper.prototype.getBlockImages = function () {
    var section = this.getSection();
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

    push(this.getSelectedImages((section.about && section.about.images) || []));
    // 히어로가 [0] 을 쓰므로 그 뒤부터 가져온다
    push(this.getSelectedImages((section.hero && section.hero.images) || []).slice(1));

    var self = this;
    ['thumbnail', 'exterior', 'commonArea', 'surrounding'].forEach(function (category) {
      push(self.getPropertyImagesByCategory(category));
    });

    return pool;
  };

  // MAPPER: reservation.hero.images → 히어로 슬라이더
  ReservationMapper.prototype.mapHero = function () {
    var hero = this.getSection().hero || {};
    var images = this.getSelectedImages(hero.images || []);

    var wrapper = document.querySelector('[data-reservation-hero-slides]');
    if (!wrapper) return;
    wrapper.innerHTML = '';

    if (!images.length) {
      var empty = document.createElement('div');
      empty.className = 'swiper-slide';
      ImageHelpers.applyBackgroundPlaceholder(empty, '이용안내 히어로');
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

  // ── 01, Reservation 본문 ────────────────────────────────
  // property.usageGuide 가 입퇴실/인원추가/부대시설 안내를 통째로 담는 주 필드다.
  // checkInOutInfo 는 그 앞부분(입퇴실안내)과 겹치는 경우가 많아,
  // usageGuide 안에 이미 포함돼 있으면 다시 붙이지 않는다.
  ReservationMapper.prototype.getUsageText = function () {
    var property = this.getProperty();
    var parts = [];

    // ⚠️ usageGuide 뒤에 붙는 채널 문구 블록은 걷어낸다 (base-mapper stripChannelBlocks)
    var usage = this.cleanText(this.stripChannelBlocks(property.usageGuide));
    var checkInOut = this.cleanText(property.checkInOutInfo);
    var reservation = this.cleanText(property.reservationGuide);

    if (checkInOut && (!usage || usage.indexOf(checkInOut) === -1)) parts.push(checkInOut);
    if (usage) parts.push(usage);
    if (reservation && parts.indexOf(reservation) === -1) parts.push(reservation);

    return parts.join('\n\n');
  };

  // ── 02, Refund Info 본문 ────────────────────────────────
  // property.refundPolicies[] 는 { refundProcessingDays, refundRate } 배열이다.
  // 원본처럼 "이용일 N일전 취소시 N% 환불" 문장으로 조립한다.
  ReservationMapper.prototype.getRefundText = function () {
    var property = this.getProperty();
    var policies = property.refundPolicies || [];
    var settings = property.refundSettings || {};

    var lines = policies
      .slice()
      .sort(function (a, b) {
        return (b.refundProcessingDays || 0) - (a.refundProcessingDays || 0);
      })
      .map(function (policy) {
        var days = Number(policy.refundProcessingDays);
        var rate = Number(policy.refundRate);
        var when = days > 0 ? '이용일 ' + days + '일전 취소시' : '이용일 당일 취소시';
        var result = rate > 0 ? (rate >= 100 ? '전액 환불' : rate + '% 환불') : '환불 불가';
        return '* ' + when + ' ' + result;
      });

    var notice = this.cleanText(settings.customerRefundNotice);
    if (notice) lines.push('', notice);

    return lines.join('\n');
  };

  // MAPPER: .reserve_info — 안내 블록 2개 생성
  //   01, Reservation ← property.usageGuide / checkInOutInfo / reservationGuide
  //   02, Refund Info ← property.refundPolicies[] + refundSettings.customerRefundNotice
  // 내용이 없는 블록은 만들지 않는다 (빈 상자가 남으면 어색하다).
  ReservationMapper.prototype.mapBlocks = function () {
    var self = this;
    var pool = this.getBlockImages();

    var sources = [
      { title: 'Reservation', body: this.getUsageText() },
      { title: 'Refund Info', body: this.getRefundText() }
    ].filter(function (item) {
      return !!item.body;
    });

    document.querySelectorAll('[data-reservation-blocks]').forEach(function (container) {
      container.innerHTML = '';

      sources.forEach(function (item, i) {
        var box = document.createElement('div');
        box.className = 'box';

        var img = document.createElement('div');
        img.className = 'img';
        var picked = pool[i];
        self.setBackground(img, picked && picked.url, '이용안내 이미지');

        var dl = document.createElement('dl');

        var dt = document.createElement('dt');
        // 원본과 같은 "01, Reservation" 형태
        dt.textContent = ('0' + (i + 1)).slice(-2) + ', ' + item.title;

        var dd = document.createElement('dd');
        dd.innerHTML = self.nl2br(item.body);

        dl.appendChild(dt);
        dl.appendChild(dd);
        box.appendChild(img);
        box.appendChild(dl);
        container.appendChild(box);
      });
    });
  };

  document.addEventListener('DOMContentLoaded', function () {
    if (window.previewHandler) return;
    var mapper = new ReservationMapper();
    mapper.initialize();
    global.reservationMapperInstance = mapper;
  });

  global.ReservationMapper = ReservationMapper;
})(window);
