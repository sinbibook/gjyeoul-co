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

  function RoomMapper() {
    BaseDataMapper.call(this);
  }
  RoomMapper.prototype = Object.create(BaseDataMapper.prototype);
  RoomMapper.prototype.constructor = RoomMapper;

  RoomMapper.prototype.mapPage = function () {
    this.mapPropertyNames();
    this.mapRoomNav();
    this.mapHero();
    this.mapTable();
    this.mapGallery();
    this.mapWideImage();
    this.mapFloorplan();
    this.mapRoomList();

    if (typeof window.initRoomSwipers === 'function') window.initRoomSwipers();
  };

  RoomMapper.prototype.mapPropertyNames = function () {
    setAllText('[data-property-name-en]', this.getPropertyNameEn());
    setAllText('[data-property-name]', this.getPropertyName());
    this.applyPropertyCaptions();
  };

  // ── 현재 객실 ──────────────────────────────────────────
  // URL 의 ?room_id= 로 객실을 고른다.
  //
  // groupName 이 있으면 메뉴/카드가 그룹 단위로 묶이고, 상세는 **그룹의 첫 객실**을 보여준다.
  // (base-mapper 의 getRoomMenuItems 가 그 규칙을 갖고 있다)
  // 그래서 그룹 안 두 번째 객실 id 로 들어와도 대표 객실로 정규화된다.
  // groupName 이 없으면 roomtype 하나가 그대로 항목 하나다.
  RoomMapper.prototype.getRoomIdFromUrl = function () {
    try {
      return new URLSearchParams(window.location.search).get('room_id') || '';
    } catch (e) {
      return '';
    }
  };

  // URL 의 room_id 가 가리키는 **개별 객실** — 그룹 대표로 정규화하지 않는다.
  // 그룹으로 접히는 곳은 헤더 ROOMS 메뉴와 객실 상세 탭(mapRoomNav)뿐이다.
  RoomMapper.prototype.getCurrentRoomtype = function () {
    var roomtypes = this.getRoomtypes();
    if (!roomtypes.length) return null;

    var id = this.getRoomIdFromUrl();
    if (!id) return roomtypes[0];

    var found = null;
    roomtypes.forEach(function (rt) {
      if (!found && String(rt && rt.id) === String(id)) found = rt;
    });
    return found || roomtypes[0];
  };

  // 제목에 쓰는 이름 — 그룹명이 아니라 개별 객실명
  RoomMapper.prototype.getCurrentLabel = function () {
    var roomtype = this.getCurrentRoomtype();
    return roomtype ? this.getRoomtypeName(roomtype) : '';
  };

  // 크롤러가 3칸 콜라주용으로 고른 컷에 붙이는 마커 (description: "room_gallery:0")
  // 원본은 이 3장을 객실 사진 순서와 무관하게 따로 고른다
  // (여울 34862: 원본 2·9·13 / 히어로 뒤 3장이면 12·13·14).
  var ROOM_GALLERY_MARK = 'room_gallery';
  function galleryMarkIndex(im) {
    var d = (im && im.description) || '';
    if (d.indexOf(ROOM_GALLERY_MARK + ':') !== 0) return -1;
    var n = parseInt(d.slice(ROOM_GALLERY_MARK.length + 1), 10);
    return isNaN(n) ? -1 : n;
  }

  // 객실 사진 pool — 히어로/갤러리가 같이 쓴다
  //   thumbnail → interior (URL 중복 제거)
  //
  // exterior 는 빼둔다. 원본 `.wide_img` 의 큰 사진 한 장이 그 카테고리로 오는데,
  // pool 에 섞으면 히어로 슬라이더에 한 번 더 나온다. 와이드 블록이 직접 읽는다.
  RoomMapper.prototype.getRoomImages = function (roomtype) {
    var self = this;
    var pool = [];

    ['roomtype_thumbnail', 'roomtype_interior'].forEach(function (category) {
      self.getRoomtypeImages(roomtype, category).forEach(function (img) {
        if (!img || !img.url) return;
        var dup = pool.some(function (p) {
          return p.url === img.url;
        });
        // 마커 붙은 컷은 콜라주 전용이라 pool 에서 뺀다 — 히어로에 두 번 나오지 않게
        if (!dup && galleryMarkIndex(img) < 0) pool.push(img);
      });
    });

    return pool;
  };

  // MAPPER: roomtypes[] → .sub_cate_wrap (base 공용 렌더러)
  // 첫 li('미리보기')는 유지하고 그 뒤에 객실(그룹) li 를 생성한다.
  RoomMapper.prototype.mapRoomNav = function () {
    this.renderRoomNav('[data-room-nav]', this.getRoomIdFromUrl());
  };

  // MAPPER: 히어로 — 객실명 + 구조 문자열 + 객실 사진 슬라이더
  RoomMapper.prototype.mapHero = function () {
    var roomtype = this.getCurrentRoomtype();
    var room = roomtype ? this.findRoomById(roomtype.id) : null;

    setAllText('[data-room-name]', this.getCurrentLabel());
    setAllText('[data-room-structure]', this.formatRoomStructure(room));

    var images = roomtype ? this.getRoomImages(roomtype) : [];
    var wrapper = document.querySelector('[data-room-hero-slides]');
    if (!wrapper) return;
    wrapper.innerHTML = '';

    if (!images.length) {
      var empty = document.createElement('div');
      empty.className = 'swiper-slide';
      ImageHelpers.applyBackgroundPlaceholder(empty, '객실 이미지');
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

  // 평형 — rooms[].sizePyeong 우선, 없으면 size(㎡)를 평으로 환산
  RoomMapper.prototype.getRoomPyeong = function (room) {
    if (!room) return '';
    var direct = this.cleanText(room.sizePyeong);
    if (direct) return /평$/.test(direct) ? direct : direct + '평';
    return this.toPyeong(room.size);
  };

  // MAPPER: rooms[] → 객실 정보표 (PC / 모바일 두 벌)
  //   객실명 / 기준(baseOccupancy) / 최대(maxOccupancy) / 유형 / 평형
  // 모바일 표는 원본이 평형 열을 뺀다.
  RoomMapper.prototype.mapTable = function () {
    var roomtype = this.getCurrentRoomtype();
    var room = roomtype ? this.findRoomById(roomtype.id) : null;

    var name = this.getCurrentLabel();
    var base = room && room.baseOccupancy != null ? String(room.baseOccupancy) : '-';
    var max = room && room.maxOccupancy != null ? String(room.maxOccupancy) : '-';
    var type = this.firstText(room && room.roomInfo, this.formatRoomStructure(room)) || '-';
    var pyeong = this.getRoomPyeong(room) || '-';

    function buildRow(cells) {
      var tr = document.createElement('tr');
      cells.forEach(function (value) {
        var td = document.createElement('td');
        td.textContent = value;
        tr.appendChild(td);
      });
      return tr;
    }

    document.querySelectorAll('[data-room-table-pc]').forEach(function (tbody) {
      tbody.innerHTML = '';
      tbody.appendChild(buildRow([name, base, max, type, pyeong]));
    });

    // 모바일 표는 첫 tr 이 헤더(th)라 그 뒤만 갈아 끼운다
    document.querySelectorAll('[data-room-table-mobile]').forEach(function (tbody) {
      tbody.querySelectorAll('tr').forEach(function (tr, i) {
        if (i > 0) tr.remove();
      });
      tbody.appendChild(buildRow([name, base, max, type]));
    });

    // 집기품목 — rooms[].amenities[]
    var amenities = (room && room.amenities) || [];
    var html = amenities.length
      ? '<strong>집기품목</strong> : ' + this.nl2br(amenities.join(', '))
      : '';
    document.querySelectorAll('[data-room-amenities]').forEach(function (li) {
      li.innerHTML = html;
      li.style.display = html ? '' : 'none';
    });
  };

  // MAPPER: 객실 사진 3칸 콜라주 (.view_img_bnr)
  //
  // 콜라주는 li 가 서로 겹쳐 배치되므로 개수만큼만 만들지 않고 남는 li 를 숨긴다.
  RoomMapper.prototype.mapGallery = function () {
    var roomtype = this.getCurrentRoomtype();
    // 외경 앞 세 장은 조각컷, 네 번째는 와이드다.
    var exterior = this.getSelectedImages(((roomtype && roomtype.images) || []).filter(function (im) {
      return im.category === 'roomtype_exterior';
    }));
    var picked = exterior.slice(0, 3);

    document.querySelectorAll('[data-room-gallery]').forEach(function (ul) {
      var slots = ul.querySelectorAll('li');
      var shown = picked.length;

      slots.forEach(function (li, i) {
        var img = li.querySelector('img');
        if (!img) return;

        if (i >= shown) {
          li.style.display = 'none';
          return;
        }
        li.style.display = '';

        if (picked[i] && picked[i].url) {
          img.src = picked[i].url;
          img.alt = '객실사진';
          img.classList.remove('empty-image-placeholder');
        } else {
          ImageHelpers.applyPlaceholder(img, '객실 이미지');
        }
      });
    });
  };

  // MAPPER: 평면도 (.wide_img)
  //
  // 부가 정보라 이미지가 없으면 **영역째 숨긴다** (layout-map 의 배치도와 반대).
  // 일반 객실 사진으로 폴백하지 않는다 — 평면도 자리에 인테리어 사진이 들어가면
  // 도면인 줄 알고 보는 사용자를 헷갈리게 한다.
  // MAPPER: 객실 사진 와이드 (원본 `.wide_img`) ← roomtype_exterior
  //
  // 원본은 3칸 콜라주 아래에 객실 사진 큰 것 한 장을 둔다. 평면도가 아니다
  // (여울 34862 는 room/34862/11.webp, 객실 폴더 안의 사진이다).
  // 예전에는 이 자리를 평면도 전용으로 써서 원본의 큰 사진이 아예 안 나왔다.
  //
  // 평면도와 별개 블록이라 둘 다 있으면 둘 다 나온다 — 사진 먼저, 평면도 그 아래.
  // 없으면 영역째 숨긴다.
  RoomMapper.prototype.mapWideImage = function () {
    var roomtype = this.getCurrentRoomtype();
    var images = this.getSelectedImages(((roomtype && roomtype.images) || []).filter(function (im) {
      return im.category === 'roomtype_exterior';
    }));
    var image = images[3] || images[0];
    var url = image ? image.url : '';

    var wrap = document.querySelector('[data-room-wide-wrap]');
    if (wrap) wrap.style.display = url ? '' : 'none';

    document.querySelectorAll('[data-room-wide-image]').forEach(function (img) {
      if (!url) return;
      img.src = url;
      img.alt = '객실 사진';
      img.classList.remove('empty-image-placeholder');
    });
  };

  RoomMapper.prototype.mapFloorplan = function () {
    var roomtype = this.getCurrentRoomtype();
    var image = roomtype ? this.getRoomFloorplanImage(roomtype) : null;
    var url = image && image.url;

    var wrap = document.querySelector('[data-room-floorplan-wrap]');
    if (wrap) wrap.style.display = url ? '' : 'none';

    document.querySelectorAll('[data-room-floorplan]').forEach(function (img) {
      if (!url) return;
      img.src = url;
      img.alt = '객실 평면도';
      img.classList.remove('empty-image-placeholder');
    });
  };

  // MAPPER: 하단 다른 객실 목록 — index / layout-map 과 같은 카드 렌더러
  RoomMapper.prototype.mapRoomList = function () {
    var name = this.getPropertyName();

    setAllText('[data-room-list-title]', "Room's Preview");
    var desc = name ? '편안하고 안락한 ' + name + '의 객실입니다.' : '';
    setAllHtml('[data-room-list-description]', desc ? this.nl2br(desc) : '');

    this.renderRoomSlides('[data-room-list-slides]');
  };

  document.addEventListener('DOMContentLoaded', function () {
    if (window.previewHandler) return;
    var mapper = new RoomMapper();
    mapper.initialize();
    global.roomMapperInstance = mapper;
  });

  global.RoomMapper = RoomMapper;
})(window);
