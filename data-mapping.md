# Data Mapping 정의서 — t-template-E2

`standard-template-data.json` 기준 HTML의 `data-*` 속성 매핑 정의.

원본 디자인: [gjyeoul.co.kr](https://gjyeoul.co.kr/) (동일 계열 대조: [여수 헤미쉬](https://xn--hg3bi2hoqarkh3m1yyzud.kr/))

두 사이트는 같은 트립일레븐/makehome 원본의 동일 디자인이다. `style.css` 실diff가 87줄뿐이고
gjyeoul 쪽이 더 최신(YBS 버튼, `.mo` 클래스, 예약 아이콘 흑백 전환 포함)이라 gjyeoul을 정본으로 삼는다.

베이스 인프라는 **t-template-C2**에서 가져왔다. C2도 같은 트립일레븐 계열이라
CSS selector가 48개 중 24개 겹치고 HTML 골격(`#wrap > .header > .hd_lnb/.aside`,
`#container > .visual > #content > .footer_wrap`)이 사실상 동일하다.

## 진행 현황

| 구분   | 파일                                                                                       | 상태               |
| ------ | ------------------------------------------------------------------------------------------ | ------------------ |
| 공통   | `styles/theme.css` (토큰 5개)                                                              | 완료               |
| 공통   | `styles/reset.css` (gjyeoul 원본 이식)                                                     | 완료               |
| 공통   | `styles/style.css` (gjyeoul 원본 전체 이식 + 템플릿 확장)                                  | 완료               |
| 공통   | `styles/popup.css` (A/B/C2/D2 공통본)                                                      | 완료               |
| 공통   | `common/header.html` + `header-footer-mapper.js`                                           | 완료               |
| 공통   | `common/footer.html`                                                                       | 완료               |
| 공통   | `js/common.js` (원본 `custom.js` UI 동작 + `TplSwiper`)                                    | 완료               |
| 페이지 | `index.html` + `index-mapper.js` + `pages/index.js`                                        | 완료               |
| 페이지 | `main.html` + `main-mapper.js` + `pages/main.js`                                           | 완료               |
| 페이지 | `layout-map.html` + `layout-map-mapper.js` + `pages/layout-map.js`                         | 완료               |
| 페이지 | `room.html` + `room-mapper.js` + `pages/room.js`                                           | 완료               |
| 페이지 | `facility.html` + `facility-mapper.js` + `pages/facility.js`                               | 완료               |
| 페이지 | `reservation.html` + `reservation-mapper.js` + `pages/reservation.js`                      | 완료               |
| 페이지 | `nearby-attractions.html` + `nearby-attractions-mapper.js` + `pages/nearby-attractions.js` | 완료               |
| 페이지 | `directions.html` + `directions-mapper.js` + `pages/directions.js`                         | 완료               |
| 페이지 | `404.html`                                                                                 | 공통본 그대로 사용 |

---

## 작업 순서

1. ~~공통 (`header.html` / `footer.html`)~~ — 완료
2. ~~`index.html`~~ — 완료
3. ~~`main.html` — 원본 `about.html` + `view.html` 병합~~ — 완료
4. ~~`layout-map.html` — 원본 `room.html` 목록~~ — 완료
5. ~~`room.html` — 원본 `room.html?room_id=`~~ — 완료
6. ~~`facility.html` — 원본 `special1~10.html`~~ — 완료
7. ~~`reservation.html` — 원본 `reservation.html`~~ — 완료
8. ~~`nearby-attractions.html` — 원본 `travel.html`~~ — 완료
9. ~~`directions.html` — 원본 `traffic.html`~~ — 완료

각 페이지 작업 단위는 아래 4개를 한 세트로 처리한다.

- HTML: gjyeoul 원본 마크업 + `data-*` 속성
- mapper: `js/data-mapper/pages/{page}-mapper.js`
- 스크립트: `js/pages/{page}.js` (Swiper 등 초기화, 원본 selector 기준)
- 이 문서의 해당 섹션

---

## 구현 원칙

- 파일명과 JS 구조는 우리 템플릿 구조를 따른다. 원본 `about.html`, `view.html`, `special1~10.html`, `travel.html`, `traffic.html` 파일명은 쓰지 않는다.
- 페이지 링크는 GitHub Pages 하위 경로 배포를 위해 상대경로(`./xxx.html`)만 쓴다.
- 이미지·아이콘 등 템플릿 고정 에셋은 `images/`에 둔다. 원본 도메인(`/assets/...`) 직접 참조 금지.
- **로고는 고정 저장하지 않는다.** `homepage.images[0].logo[isSelected]` → 숙소명 텍스트 → placeholder 3단 폴백. 원본의 `w_logo.png` / `b_logo.png`는 업체 전용이라 받지 않는다.
- 각 페이지 mapper는 `js/preview-handler.js`의 `mapperConfig`에 등록한다. 초기화 주체는 `preview-handler.js`이고, 페이지 mapper는 `if (window.previewHandler) return;`로 빠진다.
- 렌더 게이트는 각 HTML `<head>`의 `html.tpl-loading body{opacity:0}` + `window.__tplReveal`(3초 타임아웃)로 처리한다.
- 객실 목록의 단일 소스는 `homepage.customFields.roomtypes`다. `rooms[]`는 같은 `id`의 상세값 조회에만 쓴다.
- **원본의 장식용 하드코딩 텍스트는 그대로 둔다.** 모든 영역을 매핑하지 않는다.
- 값이 비어 있으면(`''` 또는 공백 한 칸) `firstText()`가 `trim()` 후 판단해 다음 폴백으로 넘어간다.
- Swiper 초기화는 `TplSwiper.init()` / `TplSwiper.initRoomList()`를 거친다. 슬라이드가 `slidesPerView`보다 적으면 `loop`를 자동으로 끄고, `new Swiper()`가 실패해도 같은 페이지의 다른 슬라이더 초기화를 막지 않는다.
- 넘길 슬라이드가 없으면 화살표 영역을 숨긴다 (`lockHide` 옵션). 아래 **슬라이더 화살표 자동 숨김** 참조.

---

## 슬라이더 화살표 자동 숨김 (`lockHide`)

슬라이드가 한 화면에 다 들어와 넘길 게 없으면 화살표(`.arw`) 영역을 숨긴다.
`TplSwiper.init()` 에 `lockHide: '<선택자>'` 를 넘기면 된다.

Swiper 의 `watchOverflow`(기본 on)가 그 상태를 `isLocked` 와 `lock` / `unlock` 이벤트로 알려준다.
**브레이크포인트마다 `slidesPerView` 가 달라 잠김 여부가 바뀌므로** `resize` 에도 다시 판정한다.

| 상황                                 | 데스크톱 | 640px 이하              |
| ------------------------------------ | -------- | ----------------------- |
| 히어로 이미지 1장                    | 숨김     | 숨김                    |
| 객실 2개 (데스크톱 2열 / 모바일 1열) | 숨김     | **노출** (넘길 수 있음) |
| 객실 5개 이상 (4열 루프)             | 노출     | 노출                    |

적용 위치

| 페이지            | 대상                                                         |
| ----------------- | ------------------------------------------------------------ |
| `index.html`      | `.main_visual .arw` (히어로) / `.main_room .arw` (객실 카드) |
| `layout-map.html` | `.main_room .arw` (객실 카드)                                |

`.main_room .arw` 는 `margin:-30px 0 80px` 를 갖고 있어 숨기면 제목과 카드 사이가 약 50px 좁아진다.

---

## 원본 페이지 → 템플릿 파일명

| 원본 (gjyeoul)             | 템플릿                    | 데이터 소스                                  |
| -------------------------- | ------------------------- | -------------------------------------------- |
| `index.html`               | `index.html`              | `pages.index.sections[0]`                    |
| `about.html` + `view.html` | `main.html` (병합)        | `pages.main.sections[0]`                     |
| `room.html` 목록           | `layout-map.html`         | `pages.layoutMap.sections[0]`                |
| `room.html?room_id=`       | `room.html?room_id=`      | `pages.room[]` + `rooms[]`                   |
| `special1~10.html`         | `facility.html?id=`       | `pages.facility[]` + `property.facilities[]` |
| `reservation.html`         | `reservation.html`        | `pages.reservation.sections[0]`              |
| `travel.html`              | `nearby-attractions.html` | `pages.nearbyAttractions.sections[0]`        |
| `traffic.html`             | `directions.html`         | `pages.directions.sections[0]`               |
| —                          | `404.html`                | 공통본                                       |

---

## 레이아웃 규약

C2와 달리 **sticky/parallax 히어로를 쓰지 않는다.** 원본은 일반 스크롤 + `.scroll_down` 인디케이터라
`js/parallax.js`를 가져오지 않았다.

헤더는 폭에 따라 배치가 바뀐다.

| 폭          | `.header`                                         | `#container`                                      |
| ----------- | ------------------------------------------------- | ------------------------------------------------- |
| 1024px 이상 | `position:fixed` + 반투명 배경 → 히어로 위에 겹침 | 상단 여백 없음                                    |
| 1023px 이하 | `position:absolute` + 흰 배경                     | `js/common.js`가 헤더 높이만큼 `padding-top` 부여 |

1023px 이하에서 `padding-top`을 주지 않으면 히어로가 헤더에 가린다. 반대로 1024px 이상에서 주면
상단에 흰 띠가 생긴다. `js/common.js`의 `updateContainerOffset()`이 `resize`까지 포함해 처리한다.

### 스크롤 상태(`.header.on`)

`scrollTop > 0`이면 `.header`에 `.on`이 붙어 배경이 흰색으로 바뀐다. 이때 아래가 함께 뒤집힌다.

- 로고: `filter: brightness(0) invert(1)` 해제 → 원본 색
- 예약 아이콘: `.icon_white` → `.icon_black` (원본 CSS 그대로)
- 서브메뉴: 원본은 배경이 항상 `rgba(50,50,50,.2)` + 글자 `#fff`라 흰 지면 위에서 읽히지 않는다. **원본 버그를 보정**해 `.on`일 때만 흰 배경 + 본문색으로 뒤집는다.

---

## 테마 색상/폰트

소스는 `styles/theme.css`의 `:root` 변수다. 백오피스에서 `theme.color` / `theme.font`가 내려오면 이 변수만 덮어쓴다.

| CSS 변수            | 값                | 용도                                                                                                      |
| ------------------- | ----------------- | --------------------------------------------------------------------------------------------------------- |
| `--color-primary`   | `#fafafa`         | 섹션 배경 (표 헤더 셀, 지도 로드 전 자리)                                                                 |
| `--color-secondary` | `#333`            | 포인트 (푸터 배경, aside 배경, 대제목, 예약 버튼, 표 상단선)                                              |
| `--font-en-main`    | `'ZCOOL XiaoWei'` | 영문 자리 전반 — 히어로 `strong`, `.title_box h3`, `.about_fixed_bnr strong`, `.view_img_bnr .txt strong` |
| `--font-ko-main`    | `'Noto Sans KR'`  | 본문 기본 (`reset.css` 전역) + 한글 강조                                                                  |
| `--font-ko-sub`     | `'Open Sans'`     | 영문 우선 본문 스택 — 메뉴/버튼/객실명 (한글은 `--font-ko-main`으로 폴백)                                 |

### 토큰 적용 현황

| CSS 변수            | 값                | 적용                                                                     |
| ------------------- | ----------------- | ------------------------------------------------------------------------ |
| `--color-primary`   | `#fafafa`         | 6곳 — `.sub_reserve` 배경, 표 헤더 셀, 지도 로드 전 자리, 푸터 copy 글자 |
| `--color-secondary` | `#333`            | 8곳 — 푸터·aside 배경, 대제목, 예약 버튼 2종, 표 상단선, 로고 텍스트 2종 |
| `--font-en-main`    | `'ZCOOL XiaoWei'` | 4곳 — 히어로 88px, 대제목 47px, 고정 배너 70px, `.view_img_bnr` 30px     |
| `--font-ko-main`    | `'Noto Sans KR'`  | 17곳 (`reset.css` 전역 포함)                                             |
| `--font-ko-sub`     | `'Open Sans'`     | 10곳                                                                     |

총 **41곳**이 5개 토큰으로 묶여 있다.

### 색상 원칙

원본 CSS는 사실상 모노톤이다. 유채색은 `.table_default` 상단선의 `#f89725` 한 곳뿐이었고
C2 선례를 따라 그 값도 `--color-secondary`로 바꿔 **유채색 0**으로 맞췄다.
(남은 유채색은 `.table_text li.point`의 `#b00` 하나 — 경고 문구 전용이라 고정)

**토큰은 "면과 강조 요소"만 잡는다.** 본문·보조 글자색과 테두리는 무채색 계조라 하드코딩으로 남긴다.

| 역할                                        | 값                                | 처리                    |
| ------------------------------------------- | --------------------------------- | ----------------------- |
| 브랜드 포인트 (배경·대제목·버튼·표 상단선)  | `#333`                            | **`--color-secondary`** |
| 섹션 배경                                   | `#fafafa`                         | **`--color-primary`**   |
| 본문 기본 글자 / 헤더 스크롤 상태 / 표 강조 | `#333`                            | 하드코딩 (10곳)         |
| 보조 텍스트                                 | `#666`                            | 하드코딩 (8곳)          |
| 흐린 텍스트                                 | `#999`                            | 하드코딩 (2곳)          |
| 테두리                                      | `#ddd` `#dcdcdc` `#dbdbdb` `#ccc` | 하드코딩 (7곳)          |

**`#333`이 두 역할을 겸하지만 토큰은 하나만 쓴다.** 백오피스가 `--color-secondary`를
유채색으로 바꿔도 본문 글자는 `#333` 그대로 남아야 가독성이 유지되기 때문이다.
푸터 배경이 브랜드색이 되는 건 의도지만, 객실명·표 본문까지 브랜드색이 되면 읽기 어려워진다.

### 명암비

| 조합                                     | 명암비     | 등급     |
| ---------------------------------------- | ---------- | -------- |
| 포인트색 on 흰 배경                      | 12.63:1    | AAA      |
| 포인트색 on `--color-primary`            | 12.10:1    | AAA      |
| 흰 글자 on 포인트색                      | 12.63:1    | AAA      |
| 보조 텍스트(`#666`) on 흰 배경           | 5.74:1     | AA       |
| 흐린 텍스트(`#999`) on 흰 배경           | **2.85:1** | **미달** |
| 푸터 copy(`--color-primary`) on 포인트색 | 12.10:1    | AAA      |

`#999`는 원본 값 그대로다. 객실 카드의 구조 문자열과 시설 카드의 한글명에 쓰이는데
WCAG AA(4.5:1)에 못 미친다. **원본 디자인 유지를 우선해 그대로 뒀다.**
접근성을 맞추려면 `#767676`(4.54:1)로 올리면 되고 육안 차이는 크지 않다.

### 영문 서체를 하나로 합친 이유

원본은 영문 세리프를 둘로 나눠 썼다 — 히어로 88px 은 `ZCOOL XiaoWei`, 대제목 47px 은 `Lora`.

히어로가 사이트에서 가장 큰 텍스트이자 원본 아이덴티티라, **토큰 값을 `ZCOOL XiaoWei` 로 맞추고
`Lora` 를 걷어냈다.** 이제 영문 자리가 모두 `--font-en-main` 하나를 따라간다.

|                                  | 이전                     | 현재                           |
| -------------------------------- | ------------------------ | ------------------------------ |
| 히어로 88px                      | `ZCOOL XiaoWei` 하드코딩 | `--font-en-main` (모양 그대로) |
| `.view_img_bnr .txt strong` 30px | `ZCOOL XiaoWei` 하드코딩 | `--font-en-main` (모양 그대로) |
| 대제목 47px                      | `Lora`                   | `--font-en-main` (모양 변경)   |
| `.about_fixed_bnr strong` 70px   | `Lora`                   | `--font-en-main` (모양 변경)   |
| 로드 서체                        | 5종                      | **4종**                        |

이렇게 하면 백오피스가 `theme.font` 로 이 토큰을 바꿀 때 **가장 큰 히어로까지 함께 바뀐다.**
반대로 히어로를 `Lora` 로 옮겼다면 원본에서 가장 눈에 띄는 요소가 달라졌을 것이다.

### 하드코딩 유지 서체

원본 고유 장식 서체라 사용처가 고정이다. 토큰으로 빼지 않는다.

| 서체          | 사용처                                                         |
| ------------- | -------------------------------------------------------------- |
| `Great Vibes` | 배너 소제목(`.main_bar_bnr`, `.about_img_bnr`의 `.txt strong`) |

### 로드하지 않는 서체 정리

원본 `style.css`의 유틸 클래스가 로드되지 않는 서체를 지정하고 있었다.

```css
.ff_noto_serif {
  font-family: 'Noto Serif KR', sans-serif !important;
}
.ff_notokr {
  font-family: 'Noto sans KR', sans-serif !important;
}
```

원본 `reset.css`의 `@import`는 `ZCOOL XiaoWei` / `Lora` / `Great Vibes` / `Open Sans`뿐이라
**원본 사이트에서도 폴백으로 렌더**되고 있었다. `.ff_noto_serif`는 `room.html`의 객실명
(히어로 `strong` + 본문 `h3`)이 실제로 쓰는 클래스다.

로드하지 않는 서체를 늘리는 대신 `--font-ko-main` 스택으로 정리해 실제 렌더와 일치시켰다.
(`.sub_room_detail .title_box .ff_noto_serif { font-size: 36px }` 규칙이 클래스에 의존하므로
클래스 자체는 남긴다)

### 원본 웹폰트 처리

원본 `reset.css`는 Noto Sans KR을 `fonts.gstatic.com/ea/notosanskr/v2/` 구버전 경로로 직접 참조했다.
현재 404 + CORS 미허용이라 콘솔 오류가 쌓인다. `@font-face` 6벌을 걷어내고
`theme.css`의 Google Fonts CSS API `@import` 한 줄로 일원화했다. 원본의 `ZCOOL XiaoWei`
`@import` 중복(2회)도 정리했다.

---

## 고정 에셋 (`images/common/`)

원본 `/assets/images/common/`에서 받아 온 템플릿 공용 아이콘. **업체 전용 이미지는 받지 않는다.**

| 파일                             | 크기  | 사용처                                                     |
| -------------------------------- | ----- | ---------------------------------------------------------- |
| `btn_left.png` / `btn_right.png` | 31×56 | 히어로 좌우 화살표 (`.visual .swiper-button-prev/next`)    |
| `close.png`                      | 15×14 | 모바일 aside 닫기 (`.aside .btn_close`)                    |
| `icon.png`                       | 40×30 | 섹션 대제목 위 장식 (`.title_box h3` 배경)                 |
| `mobile_menu.png`                | 20×17 | 모바일 메뉴 버튼 (`.btn_menu`)                             |
| `price.png`                      | 50×24 | 헤더 예약 버튼 특가 배지 (`.badge_price`)                  |
| `reser1.png` / `reser2.png`      | 13×13 | 헤더 예약 아이콘 흰색/검정 (`.icon_white` / `.icon_black`) |
| `scroll.png`                     | 98×85 | 히어로 스크롤 인디케이터 (`.scroll_down`)                  |
| `talk.png`                       | 92×91 | 모바일 고정 예약 버튼 (`.ft_btn_reserve`)                  |

받지 않은 것:

- `w_logo.png` / `b_logo.png` — 업체 로고. 백오피스 데이터로 대체.
- `mark.png` — 농어촌민박 신고 마크. 업체별로 다르고 모든 숙소에 해당하지도 않아 제외했다.
- `call.png`, `i1~i3.png` — `.btn_call` / `.aside_btm` 용인데 E2 마크업에 해당 요소가 없다. 참조 규칙도 CSS에서 제거했다.

---

## 공통 — `common/header.html`

메뉴 구성은 원본 6단(ABOUT / ROOMS / SPECIAL / RESERVE / TRAVEL / LOCATION)을 그대로 따른다.
원본 ABOUT 하위의 `외경보기(view.html)`는 `main.html`로 병합되므로 `펜션소개` 한 항목만 남겼다.

| `data-*`                              | 요소                                                  | JSON 경로                                      | 폴백 / 비고                                                                    |
| ------------------------------------- | ----------------------------------------------------- | ---------------------------------------------- | ------------------------------------------------------------------------------ |
| `data-logo-image`                     | `.logo img`                                           | `homepage.images[0].logo[isSelected].url`      | 없으면 `img` 숨기고 `.logo_text` 노출 → 그것도 없으면 placeholder              |
| `data-property-name`                  | `.logo .logo_text`                                    | `customFields.property.name` → `property.name` | 로고 폴백 전용 텍스트                                                          |
| `data-rooms-submenu`                  | ROOMS `.depth_box` / aside `.depth_list`              | `customFields.roomtypes[]`                     | `미리보기` li 뒤에 `data-generated="room"`으로 추가                            |
| `data-special-submenu`                | SPECIAL `.depth_box` / aside `.depth_list`            | `property.facilities[]`                        | 컨테이너를 비우고 전량 생성                                                    |
| `data-booking-link`                   | RESERVE `depth1_a` / `예약하기` / `.btn_reservation`  | `property.realtimeBookingId`                   | URL 형태일 때만 `href` 주입, 아니면 `#!` 유지                                  |
| `data-ybs-button` / `data-ybs-wrap`   | `.btn_ybs` (감싼 `span.ybs_wrap`)                     | `property.ybsId`                               | 없으면 `span` 째 숨김. 링크는 `https://www.yapen.co.kr/external?ypIdx={ybsId}` |
| `data-menu-id="layout-map"`           | ROOMS `미리보기` li                                   | `pages.layoutMap.sections[0].enabled`          | `false`면 li 숨김                                                              |
| `data-rooms-link`                     | 대메뉴 ROOMS `depth1_a` (PC. aside ROOMS 는 링크 아님) | `pages.layoutMap.sections[0].enabled`          | 켜짐 → `layout-map.html` / 꺼짐 → 첫 객실 상세 (`getRoomsEntryLink()`)          |
| `data-travel-menu`                    | TRAVEL `li` / aside 블록                              | `pages.nearbyAttractions.sections[0].enabled`  | `false`면 숨김                                                                 |
| `data-homepage-socialLinks-blog`      | 헤더 `.hd_right .sns` / aside `.sns_aside` 네이버     | `homepage.socialLinks.blog`                    | 값 없으면(null·빈 문자열·공백·키 없음) 숨김. `target=_blank rel=noopener`      |
| `data-homepage-socialLinks-instagram` | 헤더 `.hd_right .sns` / aside `.sns_aside` 인스타그램 | `homepage.socialLinks.instagram`               | 값 없으면 숨김. 둘 다 없으면 `[data-social-wrap]` 래퍼째 숨김                  |

### 네이버·인스타그램 버튼 (`homepage.socialLinks`)

원본(gjyeoul / gpskybridge / youngsu) 헤더에는 SNS 버튼이 없어 자리를 새로 정했다.
네이버 버튼은 어드민 **blog** 칸(네이버 플레이스·블로그 주소), 인스타그램 버튼은 **instagram** 칸을 쓴다.

| 폭          | 위치                                                     | 크기      |
| ----------- | -------------------------------------------------------- | --------- |
| 1024px 이상 | `.hd_right` 맨 앞(YBS 앞) 같은 줄, 둘 사이 8px           | 높이 26px |
| 641~1023px  | 같은 자리                                                | 높이 22px |
| 640px 이하  | 헤더에서 숨기고 aside 메뉴 목록 아래(구분선 + 간격 14px) | 높이 36px |

- 로고 PNG 는 `images/n_logo.png`(200×200) / `images/insta_logo.png`(122×126). 높이만 고정하고 폭은 비율대로.
- 마크업은 `.hidden-social-link`(숨김) 로 시작하고 `mapSocialLinks()` 가 값이 있을 때만 `href` 를 넣고 클래스를 뗀다.
  매퍼는 `facebook / instagram / blog / youtube` 4종을 처리하고 E2 마크업은 blog·instagram 두 개다.
- 버튼이 하나라도 보이면 루트에 `data-social="on"`(아니면 `off`). 소셜이 있을 때만 1024~1100px 메뉴 좌우 여백을
  `0.93em → 0.7em` 으로 줄인다(TRAVEL 이 켜지면 LOCATION 과 맞닿는 구간). `:has()` 는 쓰지 않는다.
- 어드민 프리뷰 `section_update` 의 `section === 'socialLinks'` 는 루트에 병합하지 않고 `homepage.socialLinks` 에
  반영한 뒤 헤더 버튼만 다시 매핑한다.

### 로고 처리 (원본과 다른 점)

원본은 흰 로고(`w_logo`)와 검정 로고(`b_logo`) **두 장**을 스크롤 상태로 갈아끼운다.
백오피스는 로고를 한 장만 내려주므로 이미지 한 장 + CSS `filter`로 대체했다.

```css
.header .logo img {
  filter: brightness(0) invert(1);
} /* 히어로 위 = 흰색 */
.header.on .logo img {
  filter: none;
} /* 흰 헤더 = 원본 색 */
@media (max-width: 1023px) {
  .header .logo img {
    filter: none;
  }
} /* 항상 흰 헤더 */
```

푸터 로고도 어두운 배경 위라 같은 반전 필터를 건다.
로고 영역에는 `height:80px; min-height:45px`를 줘서 이미지가 없을 때 헤더가 눌리지 않게 했다.

### 원본 인라인 style 이관

원본 헤더는 `.hd_right`, `.btn_reservation`, `.reservation_wrap`, 특가 배지, `.btn_close`에
인라인 `style=`을 박아 뒀다. 전부 `styles/style.css`로 옮겼다.

---

## 공통 — `common/footer.html`

| `data-*`                                       | 요소                     | JSON 경로                                           | 폴백 / 비고                            |
| ---------------------------------------------- | ------------------------ | --------------------------------------------------- | -------------------------------------- |
| `data-footer-logo`                             | `.ft_logo img`           | `homepage.images[0].logo[isSelected].url`           | 헤더와 같은 3단 폴백 (`.ft_logo_text`) |
| `data-property-name`                           | `.ft_logo .ft_logo_text` | `customFields.property.name` → `property.name`      | 로고 폴백 전용 텍스트                  |
| `data-footer-phone-link` / `data-footer-phone` | `dd.call > a`            | `property.contactPhone[]`                           | 번호 개수만큼 `a`를 복제해 `           | `로 구분. 배열이 비면 `1833-9306` |
| `data-footer-address`                          | `dd`                     | `property.address` → `businessInfo.businessAddress` |                                        |
| `data-footer-business-name`                    | `업체명 :`               | `businessInfo.businessName`                         | 값 없으면 `p` 줄째 숨김                |
| `data-footer-representative`                   | `대표자 :`               | `businessInfo.representativeName`                   | 값 없으면 `p` 줄째 숨김                |
| `data-footer-business-number`                  | `사업자번호 :`           | `businessInfo.businessNumber`                       | 값 없으면 `p` 줄째 숨김                |
| `data-ybs-button`                              | `a.privacy` (야놀자 YBS) | `property.ybsId`                                    | 없으면 링크 자체 숨김                  |
| `data-booking-link`                            | `.ft_btn_reserve a`      | `property.realtimeBookingId`                        | 모바일 고정 예약 버튼                  |

매핑하지 않는 것:

- `COPYRIGHT©(주)트립일레븐` — `property.tripProviderName` 이 있으면 그 이름으로 치환(아래 「카피라이트」).
- `talk_custom_button`(부킹플레이 카톡) — 원본에서도 주석 처리 상태라 이식하지 않았다.
- `.nmark`(농어촌민박 신고 마크) — 업체별로 달라 제외.
- `개인정보처리방침` 링크 — 원본은 트립일레븐 공통 정책 페이지로 하드코딩돼 있었으나 제외.

### 푸터 span 색상 (원본 버그 보정)

`reset.css` 가 `span` 에 `color:#333` 을 **직접** 박아 둬서 상속이 끊긴다.
원본 푸터는 값이 전부 텍스트 노드라 문제가 없었지만, 템플릿은 매핑 슬롯을
`<span data-footer-*>` 로 두기 때문에 `#333` 배경 위 `#333` 글자가 되어 값이 보이지 않는다.
`.footer_wrap .footer span { color: inherit }` 로 되살렸다.

전화번호도 원본은 `<dd class="call">` 안의 평문이라 링크가 아니었다. 템플릿은 `tel:` 링크로
감싸는데 그러면 `.footer dd a` 의 버튼 테두리(개인정보처리방침 / 야놀자 YBS 용)가 붙어서
`.footer dd.call a` 로 테두리·여백을 되돌렸다.

---

## `index.html`

원본 구성: 히어로 슬라이더(11장) → `.main_room`(객실 카드 슬라이더) → `.main_bar_bnr`(가로 배너 3칸) → `.main_special`(`ul.special_list` 정적 그리드)

섹션 배정 — `pages.index.sections[0]`

| 섹션 키     | 대응 영역                                                              |
| ----------- | ---------------------------------------------------------------------- |
| `hero`      | 히어로 비주얼                                                          |
| `essence`   | Room's Preview 헤딩 + `essence.images[0]` = 히어로 타이틀 로고 (있으면 영문명 대신 로고, description `hero_logo_only` 면 Welcome To 숨김·원본 크기) |
| `gallery`   | Special Info 헤딩 (부대시설 목록 헤딩)                                 |
| `signature` | **main.html 외경 갤러리 설명** — `pages.main` 에 자리가 없어 빌려 쓴다 |
| `closing`   | **main.html 고정 배경 배너 이미지** — 〃 (D2 도 같은 방식)             |

> 가로 배너(`.main_bar_bnr`)는 `property.facilities[]` 를 직접 쓴다 — `signature` 를 쓰지 않는다.

| `data-*`                                | 요소                           | JSON 경로                                | 폴백                                                                                    |
| --------------------------------------- | ------------------------------ | ---------------------------------------- | --------------------------------------------------------------------------------------- |
| `data-index-hero-title`                 | `.visual_txt strong`           | `essence.images[isSelected][0]` 로고가 있으면 `<img>`, 없으면 `hero.title` | `customFields.property.nameEn` → `property.nameEn`                                      |
| `data-index-hero-description`           | `.visual_txt p`                | `hero.description`                       | **폴백 없음** — 비면 `<p>` 째 숨김                                                      |
| `data-index-hero-slides`                | `.main_visual .swiper-wrapper` | `hero.images[isSelected]` (배경 `cover`) | placeholder 슬라이드 1장                                                                |
| `data-index-room-title`                 | `.main_room h3`                | `essence.title`                          | `Room's Preview`                                                                        |
| `data-index-room-description`           | `.main_room p`                 | `essence.description`                    | `편안하고 안락한 {name}의 객실입니다.`                                                  |
| `data-index-room-slides`                | `.room_list .swiper-wrapper`   | `customFields.roomtypes[]`               | 썸네일 없으면 interior 첫 장 → placeholder                                              |
| `data-index-facility-banner` / `-items` | `.main_bar_bnr` / 그 안의 `ul` | `property.facilities[0..2]`              | `strong`은 `Special 01~03`, 아래로 시설명 + 시설 설명. 부대시설이 없으면 밴드 전체 숨김 |
| `data-index-special-title`              | `.main_special h3`             | `gallery.title`                          | `Special Info`                                                                          |
| `data-index-special-description`        | `.main_special p`              | `gallery.description`                    | `{name}에 준비된 부대시설 & 서비스 입니다.`                                             |
| `data-index-special-list`               | `ul.special_list`              | `property.facilities[]`                  | 항목 없으면 그리드 비움                                                                 |
| `#popup-container`                      | 팝업                           | `customFields.popup.popups[]`            | `js/popup.js`가 직접 로드                                                               |

`.visual_txt span`의 `Welcome To`는 원본 장식 문구라 하드코딩으로 둔다.

히어로 설명은 **폴백을 두지 않는다.** `property.subtitle` 로 떨어뜨리면 백오피스에서
의도적으로 비운 값을 되살려 버리기 때문이다. 비면 `<p>` 를 숨긴다.

`.main_special` 헤딩은 부대시설 목록의 제목이라 `closing`(마무리 문구)이 아니라 `gallery` 를 쓴다.
카드 이미지는 계속 `property.facilities[]` 에서 가져오고 `gallery.images` 는 쓰지 않는다.

### `.main_bar_bnr` 조립 규칙

원본도 이 밴드를 부대시설 3개(오션뷰 / 반려견 플레이그라운드 / 개별 바베큐)에서 뽑아
이미지 + 소제목 + 한 줄 텍스트로 좌우 지그재그 배치한다. 같은 소스를 쓴다.

| 슬롯                  | 소스                                                                        |
| --------------------- | --------------------------------------------------------------------------- |
| 이미지                | `facilities[i]` 대표 이미지(`isSelected` 첫 장) → placeholder               |
| 소제목 (`strong`)     | **`Special 01` / `02` / `03`** — `Great Vibes` 필기체 장식 문구 + 순번      |
| 시설명 (`p.bnr_name`) | `facilities[i].name`                                                        |
| 설명 (`p.bnr_desc`)   | `facilities[i].description` — 숙소 > 시설관리의 시설 설명. 비면 줄째 미노출 |

> `facility.html` 의 설명은 `usageGuide` 까지 폴백하지만, **이 배너는 `description` 만 쓴다.**
> 가로 배너는 한 줄짜리 소개 카피 자리라 `- 이용 요금: 무료` 같은 목록이 들어가면 무너진다.
> 값이 없으면 빈 값(줄 미노출)로 둔다.

- `property.facilities[]` 앞에서 최대 3개.
- 시설명이 비는 항목은 건너뛴다.
- 부대시설이 하나도 없으면 `.main_bar_bnr`을 통째로 숨긴다.

**소제목을 고정한 이유.** 원본은 이 자리에 시설별 영문명(`Ocean View` / `Private BBQ` …)을
`Great Vibes` 필기체로 올린다. 그런데 백오피스 `facilities[]` 스키마에는 영문명 필드가 없다.

```
facilities[i] = { id, name, description, usageGuide, displayOrder, images }
```

한글 시설명을 그 자리에 넣으면 `Great Vibes` 에 한글 글리프가 없어 고딕으로 떨어져
원본의 장식 느낌이 사라진다. 그래서 필기체 줄은 `Special` + 순번(`01`/`02`/`03`)으로
칸을 구분하고, 한글 시설명 / 시설 설명을 아래 두 줄로 나눴다.

시설명을 필기체 줄에 인라인으로 붙이지 않은 이유: 30px 필기체와 17px 한글이 같은
베이스라인에 서면 크기 대비가 어색하고, 긴 시설명(`편의 및 주변 시설`)에서 줄바꿈이 생긴다.
이 밴드는 좌우 지그재그(짝수 칸 우측 정렬)라 정렬도 더 불안정해진다.

실데이터에서 `description` 이 비어 오는 시설이 흔해 설명 줄이 렌더되지 않는 경우가 많다.
(그 숙소에서 채워진 텍스트는 `usageGuide` 뿐인데 `- 이용 요금: 무료` 같은 목록이라
한 줄 카피 자리에는 맞지 않아 쓰지 않는다)

**가로 배너는 `signature` 섹션을 쓰지 않는다.** 섹션 객체 하나에 `title` / `description` 이
한 벌뿐이라 3칸짜리 밴드의 문구 3벌을 담을 수 없다.
(그래서 이 슬롯은 비어 있었고, 지금은 main.html 외경 갤러리 설명이 빌려 쓴다 — 위 섹션 배정 표 참조)

시설별 자유 문구가 필요해지면 `pages.facility[i].sections[0].hero.title` /
`.hero.description` / `.about.description` 이 백오피스가 시설별로 받는 자리다.
(백오피스에서 시설 페이지를 만들지 않으면 `pages.facility` 가 `[]` 로 온다)

### 카드 렌더러 (`base-mapper.js` 공용)

`renderRoomSlides()` / `renderSpecialCards()`는 C2 마크업이 아니라 **gjyeoul 원본 마크업**으로 다시 썼다.
`layout-map.html` / `room.html` / `facility.html`도 같은 렌더러를 쓴다.

```html
<!-- 객실 카드 (.room_list .swiper-slide) -->
<div class="swiper-slide">
  <a href="./room.html?room_id={id}" class="link"></a>
  <div class="img"><img src="{thumbnail}" alt="{객실명}" /></div>
  <strong>{객실명}</strong>
  <p>{구조 문자열}</p>
  <em>
    Review
    <span>&gt;</span>
  </em>
</div>

<!-- 시설 카드 (ul.special_list li) -->
<li>
  <a href="./facility.html?id={id}"></a>
  <div class="img"><img src="{시설 이미지}" alt="{시설명}" /></div>
  <strong>{nameEn || name}</strong>
  <p>{name}</p>
  <!-- nameEn 이 없어 strong 이 한글명으로 폴백하면 p 는 숨긴다 -->
</li>
```

- 구조 문자열은 `formatRoomStructure()` — `"원룸형/ 침대룸 화장실 주방"` 형태. `rooms[].roomStructures[0]` + `totalRoomCount` 조합.
- 객실 썸네일 비율이 제각각이라 카드 높이가 어긋난다. `.img`를 4:3(`padding-bottom:75%`) + `object-fit:cover`로 고정했다.

### Swiper (`js/pages/index.js`)

| 키            | 대상                             | 옵션                                                                                                                         |
| ------------- | -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `indexVisual` | `.main_visual .swiper-container` | `loop`, `effect:'fade'`, autoplay 4초, 좌우 화살표                                                                           |
| `indexRoom`   | `.room_list .swiper-container`   | `TplSwiper.initRoomList()` — 4개 이하 균등 배치 / 5개 이상 4열 루프. **autoplay 없음** (원본 `custom.js`가 객실만 주석 처리) |

**`.main_special`은 Swiper가 아니다.** 원본이 `ul.special_list` 정적 그리드(10칸)라 초기화 대상이 없다.

### 부대시설 그리드 열 배분 (`TplGrid`)

원본은 열 수가 브레이크포인트로만 고정돼 있어 시설이 5개면 `4+1` 처럼 마지막 줄에
하나만 남는 배치가 나온다. `js/common.js` 의 `TplGrid` 가 개수와 화면 폭을 보고
열 수를 계산해 `ul` 에 `data-cols` 를 넣고, 폭은 `style.css` 의
`.special_list[data-cols='N'] li` 규칙이 잡는다. `resize` 에도 다시 계산한다.

```
열 수 = min(브레이크포인트 최대, ceil(개수 / ceil(개수 / 최대)))
```

브레이크포인트별 최대 열 수는 원본 반응형 값을 따른다 — PC 4 / 1023↓ 5 / 860↓ 4 / 767↓ 3 / 479↓ 2.

| 시설 수 | PC    | 1023↓ | 860↓  | 767↓  | 479↓      |
| ------- | ----- | ----- | ----- | ----- | --------- |
| 4       | 4     | 4     | 4     | 2+2   | 2+2       |
| 5       | 3+2   | 5     | 3+2   | 3+2   | 2+2+1     |
| 6       | 3+3   | 3+3   | 3+3   | 3+3   | 2+2+2     |
| 7       | 4+3   | 4+3   | 4+3   | 3+3+1 | 2+2+2+1   |
| 8       | 4+4   | 4+4   | 4+4   | 3+3+2 | 2+2+2+2   |
| 9       | 3+3+3 | 5+4   | 3+3+3 | 3+3+3 | 2+2+2+2+1 |

1~2개일 때 원이 지나치게 커지지 않도록 `li { max-width: 230px }` 상한도 둔다 (479px 이하는 해제).

---

## `main.html` (원본 `about.html` + `view.html` 병합)

C2 / D2와 같은 방식으로 **탭을 만들지 않고 한 페이지에 이어 붙였다.**
`.sub_cate_wrap` 탭은 `펜션소개` 하나만 둔다 (E2는 헤더에 `LOCATION > 오시는길`이
최상위로 따로 있어 C2처럼 `오시는길`을 탭에 넣지 않는다).

```
.sub_wide_visual  히어로 슬라이더                ← main.hero.images
.sub_cate_wrap    탭 (펜션소개 1개)
.sub_cont
   .title_box                                   고정 문구
   [data-main-about-blocks]                     ← main.about[] 블록마다 .about_img_bnr 1개
   .sub1_2 > .title_box + .about_img_bnr (3칸)  ← 숙소 외부풍경 + main.hero.title/description
   .about_fixed_bnr  배경 고정 배너              ← 두 원본의 공통 블록, 하나만 유지
```

`.sub1_2`는 원본이 `view.html`의 `<section>`에 주던 클래스다. 한 페이지로 합치면서
외경 갤러리 블록만 이 클래스로 감싸 원본 CSS(`.sub1_2 .about_img_bnr`)를 그대로 살렸다.

### 섹션 배정

백오피스 `pages.main.sections[0]`은 `hero` / `about[]` **두 개뿐**이다.

| 섹션 키                           | 쓰이는 곳                             |
| --------------------------------- | ------------------------------------- |
| `hero.images`                     | 서브 히어로 슬라이더                  |
| `hero.title` / `hero.description` | **본문 `.title_box`** (대제목 + 부제) |
| `about[]`                         | 펜션소개 `.about_img_bnr` 블록 반복   |

히어로(88px 필기체)에는 문구를 넣지 않는다 — `hero.title`/`hero.description`은 길이가
들쭉날쭉해 그 자리에 넣으면 레이아웃이 무너진다. 대신 **본문 `.title_box`가 받는다.**
값이 없으면 기존 고정 문구(`Welcome to {nameEn}` / `{name}을 소개합니다.`)로 떨어진다.

외경 갤러리의 `.txt`는 고정 카피다. 같은 필드를 두 곳에 쓰면 한 페이지에 같은 문구가 두 번 나온다.

외경 갤러리 **이미지**는 **홈페이지 외경**(`customFields.property.images` 중 `category: property_exterior`)을 쓴다.
임포트가 원본 `view.html` 외경 조각컷을 여기에 담고, 백오피스 홈페이지 외경에서 고칠 수 있다.
`숙소 > 외부풍경`(`property.images[0].exterior`)은 Trip11 동기화 사진이라 원본 조각컷과 달라 쓰지 않는다
(2026-11-30 거제 여울: 외부풍경 앞 3장이 나와 부대시설 사진처럼 보였다).

세 이미지 풀은 업로드 경로가 달라 실제 데이터에서 서로 겹치지 않는다
(`main_hero` / `main_about` / `property_exterior`).

### 히어로는 고정 문구, 본문 `.title_box`가 hero 필드를 받는다

| 요소                                          | 값                                                 |
| --------------------------------------------- | -------------------------------------------------- |
| `.visual_txt span` (`data-main-hero-eyebrow`) | `{nameEn},` → 한글 숙소명 + `,`                    |
| `.visual_txt strong`                          | `About` 페이지 라벨 고정 (원본과 동일)             |
| `.visual_txt p`                               | `{name} 펜션소개` (`data-property-caption`)        |
| `.title_box h3` (`data-main-about-title`)     | **`hero.title`** → `Welcome to {nameEn}` → `About` |
| `.title_box p` (`data-main-about-subtitle`)   | **`hero.description`** → `{name}을/를 소개합니다.` |

원본은 영문 숙소명(`span`)을 `margin-left:140px`로 왼쪽에 치우쳐 놨는데,
숙소명 길이가 데이터마다 달라 가운데 정렬로 되돌렸다
(`.visual_txt`가 이미 `text-align:center`라 `margin`만 제거).

### 펜션소개 블록 (`about[]` 반복)

`about[]` 길이만큼 `.about_img_bnr`을 만든다. 블록 하나가 **콜라주 4칸 + 소제목 + 설명 + 예약 버튼**이다.

| 슬롯                          | 소스                          | 폴백                                          |
| ----------------------------- | ----------------------------- | --------------------------------------------- |
| 콜라주 `img01~04`             | `about[i].images[isSelected]` | **칸을 이미지 개수만큼만 만든다** (아래 참조) |
| `strong` (`Great Vibes` 50px) | `about[i].title`              | `{nameEn},` → 한글 숙소명 + `,`               |
| `p`                           | `about[i].description`        | 없으면 `<p>` 숨김                             |
| `a.btn_reserve`               | `property.realtimeBookingId`  | 매퍼가 직접 `href` 주입                       |

- 짝수 번째 블록(`i % 2 === 1`)은 `.is-reverse`로 좌우를 뒤집어 지그재그 배치한다.
- **DOM 순서는 항상 `이미지 → 텍스트`** 다. 반전은 CSS `flex-direction: row-reverse` 로만 한다.
  DOM 을 뒤집으면 세로로 쌓이는 모바일에서 텍스트가 이미지 위로 올라간다.

| 폭          | 배치                                                                               |
| ----------- | ---------------------------------------------------------------------------------- |
| 1024px 이상 | 홀수 블록 `이미지 좌 / 텍스트 우`, 짝수 블록 `텍스트 좌 / 이미지 우` (지그재그)    |
| 1023px 이하 | `.is-reverse` 의 flex 를 풀어 **모든 블록이 이미지 위 / 텍스트 아래**, 가운데 정렬 |

모바일에서 순서가 블록마다 뒤바뀌면 스크롤하며 읽을 때 흐름이 끊긴다.

- `about[]`이 비어 있어도 블록 하나는 만든다 (매핑 위치 안내 placeholder 노출).
- 예약 버튼은 매퍼가 만든 요소라 `header-footer-mapper` 실행 순서에 기대지 않고
  `getBookingUrl()`로 직접 `href`를 넣는다.

### 외경 갤러리 (`.sub1_2`)

| `data-*`                          | 요소              | 소스                                                                       | 폴백                                      |
| --------------------------------- | ----------------- | -------------------------------------------------------------------------- | ----------------------------------------- |
| `data-main-landscape-title`       | `.title_box h3`   | `{nameEn}, Landscape` 고정                                                 | `Landscape`                               |
| `data-main-landscape-subtitle`    | `.title_box p`    | `{name}의 전경을 확인해 보세요.` 고정                                      | —                                         |
| `data-main-landscape-images`      | 콜라주 `img01~03` | **`customFields.property.images[category=property_exterior]`**             | 개수에 맞춰 `data-count` 배치 (아래 참조) |
| `data-main-landscape-lead`        | `.txt strong`     | `This place provides the best time for those who are staying` 고정         | —                                         |
| `data-main-landscape-description` | `.txt p`          | **`index.signature.description`** (원본 `view.html .about_img_bnr .txt p`) | 없으면 `<p>` 째 숨김                      |

### 고정 배경 배너 (`.about_fixed_bnr`) — 페이지 맨 아래

`.sub_cont`의 마지막 블록이자 푸터 바로 위. 원본 `about.html` / `view.html` 양쪽 하단에
똑같이 있던 블록이라 병합하면서 하나만 남겼다.

| `data-*`                      | 요소                                                             | 소스                                           | 폴백                                           |
| ----------------------------- | ---------------------------------------------------------------- | ---------------------------------------------- | ---------------------------------------------- |
| `data-main-fixed-bnr`         | `.about_fixed_bnr` 배경 (`cover`, `background-attachment:fixed`) | **`thumbnail` → `commonArea` → `surrounding`** | 홈페이지 외경 마지막 장 → 공용 pool → placeholder |
| —                             | `span`                                                           | `Welcome To` 고정                              | —                                              |
| `data-main-fixed-title`       | `strong` (`--font-en-main` 70px)                                 | `{nameEn},`                                    | 한글 숙소명 + `,`                              |
| `data-main-fixed-description` | `p`                                                              | `완벽한 휴식을 선물하는 {name} 입니다.` 고정   | —                                              |

배경 소스를 홈페이지 외경이 아닌 다른 카테고리에서 먼저 찾는 이유: 외경 갤러리가
홈페이지 외경을 앞에서부터 쓰기 때문에 여기서도 그걸 쓰면 같은 사진이 두 번 나올 수 있다.
**외경이 몇 장 올라올지는 알 수 없으므로 장수에 기대지 않는다.**
`thumbnail` / `commonArea` / `surrounding` 은 별도 카테고리라 외경 장수와 무관하게 겹치지 않는다.
셋 다 비었을 때만 홈페이지 외경 마지막 장으로 내려가고, 그때는 중복을 감수한다.
`:before`로 `#333` 40% 오버레이가 깔려 흰 글자 대비를 확보한다.

### `property.images[0]` 카테고리

숙소 이미지는 `category` 필드가 아니라 **배열 키**로 갈린다
(객실 이미지의 `roomtype_thumbnail` / `roomtype_exterior` 같은 접두사가 없다).

| 키            | main.html 에서 쓰는 곳                    |
| ------------- | ----------------------------------------- |
| `thumbnail`   | `.about_fixed_bnr` 배경 1순위             |
| `exterior`    | 쓰지 않는다 (외경 갤러리는 홈페이지 외경) |
| `commonArea`  | `.about_fixed_bnr` 배경 2순위             |
| `surrounding` | `.about_fixed_bnr` 배경 3순위             |

`getPropertyImagesByCategory(category)` 가 `isSelected` + `sortOrder` 순으로 반환하고,
`isSelected` 가 하나도 없으면 카테고리 전체를 폴백으로 쓴다.

### 콜라주 렌더 규칙

`.about_img_bnr .img ul`은 `li`가 서로 겹쳐 배치되는 콜라주다
(`img01` 79.3% / `img02` 51% 우측 -16% / `img03` 44.9% clear / `img04` 39.6%).

**칸은 이미지 개수만큼만 만든다.** 모자란 칸을 다른 소스로 메우면 백오피스에서
3장만 고른 의도가 무시되고 엉뚱한 사진이 끼어든다. 이미지가 하나도 없을 때만
전체 칸을 placeholder 로 세워 매핑 위치를 보여준다.

- `buildCollage()` — `about[]` 블록처럼 개수가 유동적인 경우 `.img > ul > li`를 개수만큼 생성
- `fillCollage()` — 외경 갤러리처럼 HTML에 이미 있는 `li` 슬롯을 채우고, 남는 `li`는 숨김

원본은 `ul`에 `height:0` + `padding-bottom:95.8%`(외경은 72%)로 콜라주 높이를 고정했다.
이미지 4장 + 특정 비율을 전제한 값이라 3장만 오거나 비율이 다른 사진이 오면
아래에 빈 공간이 남거나 잘린다. `padding-bottom`을 걷어내고 `overflow:hidden`이 만드는
BFC로 float를 감싸 **높이를 내용에 맞췄다.**

### 외경 콜라주 — 이미지 개수별 배치

원본은 3장 고정 콜라주(`img01` 58.9% / `img02` 46.4% -14% / `img03` 40.6%)다.
외부풍경이 1~2장뿐이면 그 배치가 어색해지므로, 매퍼가 `ul`에 `data-count`를 넣고
CSS가 개수에 맞는 단순 그리드로 바꾼다.

| 장수   | 배치                                        |
| ------ | ------------------------------------------- |
| 1      | 한 장을 72% 폭으로 가운데 (640px 이하 100%) |
| 2      | 50%씩 나란히 (640px 이하 세로 스택)         |
| 3 이상 | 원본 콜라주 그대로                          |

### 섹션 간 여백

원본은 콜라주 `ul`의 `padding-bottom:95.8%` 안에 실제 이미지 아래 여백
(폭의 약 15%, 1588px 기준 ~240px)이 함께 들어가 있었다. 높이를 내용에 맞추면서
그 여백이 사라져 섹션이 붙어 보이므로 아래 값으로 다시 확보했다.

| 항목                                 | 원본                          | 현재                                        |
| ------------------------------------ | ----------------------------- | ------------------------------------------- |
| `.about_img_bnr .img ul` 아래 여백   | `padding-bottom:95.8%`에 포함 | `padding-bottom:5%` (폭 비례)               |
| `.about_img_bnr` `margin-bottom`     | 150px / 860↓ 50px             | 200px / 1023↓ 130px / 860↓ 90px / 640↓ 70px |
| `.sub_cont .title_box` `padding-top` | 100px                         | 150px / 1023↓ 110px                         |

`.title_box`는 `.sub_cont` 안으로 한정해 index의 `Room's Preview` / `Special Info` 헤딩은 건드리지 않는다.

### 조사 선택 (`withJosa`)

숙소명은 백오피스 입력값이라 받침 유무를 알 수 없다. `base-mapper.js`의
`hasFinalConsonant()` / `withJosa(word, '을/를')`이 마지막 글자의 종성을 보고 고른다.
한글 음절이 아닌 문자로 끝나면(영문·숫자) 받침 없는 쪽을 쓴다.

| 입력            | 결과              |
| --------------- | ----------------- |
| `○○ 펜션`       | `○○ 펜션을`       |
| `스테이`        | `스테이를`        |
| `Stay Andamiro` | `Stay Andamiro를` |

### Swiper (`js/pages/main.js`)

| 키           | 대상                                 | 옵션                                               |
| ------------ | ------------------------------------ | -------------------------------------------------- |
| `mainVisual` | `.sub_wide_visual .swiper-container` | `loop`, `effect:'fade'`, autoplay 4초, 좌우 화살표 |

---

## `directions.html` (원본 `traffic.html`)

```
.sub_wide_visual  히어로 슬라이더          ← directions.hero.images
.sub_cate_wrap    탭 (오시는길 1개)
.sub_cont
   .title_box                              고정 문구 + hero.title
   .map_box.inner > #kakao-map             ← property.latitude / longitude
   .info_box  .img + dl                    ← 숙소 이미지 카테고리 + directions.notice
```

### 섹션 배정

`pages.directions.sections[0]` = `hero` / `notice` 두 개.

| `data-*`                           | 요소                     | 소스                                             | 폴백                               |
| ---------------------------------- | ------------------------ | ------------------------------------------------ | ---------------------------------- |
| —                                  | `.visual_txt strong`     | `Traffic` 페이지 라벨 고정 (원본과 동일)         | —                                  |
| —                                  | `.visual_txt p`          | `{name} 오시는길` 고정 (`data-property-caption`) | —                                  |
| `data-directions-hero-slides`      | 히어로 `.swiper-wrapper` | `directions.hero.images` — **`[1]` 제외**        | placeholder 슬라이드 1장           |
| `data-directions-body-title`       | `.title_box h3`          | `{nameEn}, Traffic` 고정                         | `Traffic`                          |
| `data-directions-body-description` | `.title_box p`           | **`directions.hero.description`**                | 비면 줄째 숨김                     |
| `#kakao-map`                       | `.map_box`               | `property.latitude` / `property.longitude`       | 좌표 없으면 빈 영역 유지           |
| `data-directions-info-image`       | `.info_box .img` 배경    | **`directions.hero.images[1]`**                  | 숙소 이미지 카테고리 → placeholder |
| `data-directions-notice`           | `.info_box dl`           | `directions.notice` → `dt`/`dd` 쌍 반복          | 주소 기반 안내 문구 조립           |

### `hero.images` 를 두 슬롯에 나눠 쓴다

이 페이지는 이미지 자리가 둘이다 — 히어로 슬라이더 + 지도 아래 `.info_box .img`.
백오피스에 `.info_box` 전용 필드가 없어 `directions.hero.images` 를 나눠 쓴다.
한 페이지 안에서 소스가 닫히고, 다른 페이지 이미지와도 겹치지 않는다.

| 인덱스     | 쓰이는 곳                   |
| ---------- | --------------------------- |
| `[0]`      | 히어로 슬라이더             |
| `[1]`      | `.info_box .img`            |
| `[2]` 이후 | 히어로 슬라이더에 이어 붙임 |

같은 사진이 두 곳에 나오지 않도록 히어로 슬라이더는 `[1]` 을 건너뛴다.
장수는 숙소마다 다르므로 **개수에 기대지 않는다** — 아래처럼 자연스럽게 줄어든다.

| `hero.images` | 히어로 슬라이더            | `.info_box .img`     |
| ------------- | -------------------------- | -------------------- |
| 0장           | placeholder 1장            | 숙소 이미지 카테고리 |
| 1장           | `[0]`                      | 숙소 이미지 카테고리 |
| 2장           | `[0]`                      | `[1]`                |
| 3장           | `[0]`, `[2]`               | `[1]`                |
| 5장           | `[0]`, `[2]`, `[3]`, `[4]` | `[1]`                |

`.info_box .img` 폴백 순서:
`hero.images[1]` → `surrounding` → `exterior` → `thumbnail` → `commonArea` → placeholder

**`hero.images[0]` 으로는 폴백하지 않는다.** 그 장은 바로 위 히어로가 쓰고 있어서
같은 페이지에 같은 사진이 두 번 나온다. 폴백 소스가 하나도 없으면 placeholder 로 둔다.

> **크롤러 참고** — 오시는길 이미지는 **2장 이상** 넣는 것이 좋다.
> 1장이면 지도 아래 영역이 숙소 이미지(외부풍경 등)로 떨어지고,
> 그마저 없으면 placeholder 가 노출된다.

### 히어로는 문구를 매핑하지 않는다

| 요소                 | 값                                          |
| -------------------- | ------------------------------------------- |
| `.visual_txt strong` | `Traffic` 페이지 라벨 고정 (원본과 동일)    |
| `.visual_txt p`      | `{name} 오시는길` (`data-property-caption`) |

`hero.title` / `hero.description` 은 둘 다 본문 `.title_box` 로 내려간다.

### `hero.title` 은 쓰지 않는다

이 페이지의 제목은 전부 고정 문구다.

| 요소                 | 값                    |
| -------------------- | --------------------- |
| `.visual_txt strong` | `Traffic` 페이지 라벨 |
| `.visual_txt p`      | `{name} 오시는길`     |
| `.title_box h3`      | `{nameEn}, Traffic`   |

`.title_box h3`는 47px `--font-en-main`(영문 대제목) 자리인데 `directions.hero.title`은
`{숙소명}에 찾아 오시는 길을 안내해 드립니다.` 처럼
**한글 문장**으로 오는 게 일반적이라 그 자리에 맞지 않는다.
`hero.description` 만 `h3` 아래 13px `p` 로 받는다.

### 지도 — daum roughmap → Kakao Maps SDK

원본은 다음 roughmap 임베드였는데 `key`가 **업체 고정값**이라 템플릿으로 쓸 수 없다.

```html
<div id="daumRoughmapContainer1732239776266" class="root_daum_roughmap ..."></div>
<script>
  new daum.roughmap.Lander({ key: '2mb2b', mapHeight: '360' }).render();
</script>
```

`js/kakao-maps-sdk.js` + `property.latitude` / `longitude` 기반으로 교체했다.

- 줌 레벨 4, `scrollwheel:false` / `draggable:false` (페이지 스크롤을 뺏지 않는다)
- `#kakao-map`은 원본 `mapHeight`와 같은 360px (860↓ 300px / 640↓ 240px)
- 좌표가 없어도 영역은 유지된다 — CSS가 높이와 `--color-primary` 배경을 갖고 있다
- preview는 데이터가 바뀔 때마다 `mapPage()`를 다시 부르므로, 이미 만든 지도가 있으면
  `new Map()` 대신 중심/마커만 옮긴다 (인스턴스 누적 방지)
- SDK 로드는 100ms 간격 최대 20회(2초) 재시도

## 안내사항(`notice`) 다중 블록 규약 — **크롤러 참고**

원본 사이트는 안내가 블록 여러 개다.

```
01, 자가용 이용 시
※ 네비게이션에 주소를 검색해주세요
지번 주소 : 전남 여수시 돌산읍 평사리 1006-17
도로명 주소 : 전남 여수시 돌산읍 평사로 328-22

02, 대중교통 이용 시
여수엑스포-L 정류장 -> … -> 헤미쉬 스파펜션 도착
```

그런데 백오피스 스키마는 **객체 하나**다. A / C2 / D2 / E / L 전 템플릿이 동일하다.

```json
"notice": { "title": "이용안내", "description": "" }
```

블록을 여러 개 받을 필드가 없으므로 **`description` 한 필드 안에서 블록을 나눠 담는 규약**을 쓴다.
스키마 변경 없이 동작한다.

### 크롤러가 채워야 하는 형식

```
자가용 이용 시
※ 네비게이션에 주소를 검색해주세요
지번 주소 : 전남 여수시 돌산읍 평사리 1006-17
도로명 주소 : 전남 여수시 돌산읍 평사로 328-22

대중교통 이용 시
여수엑스포-L 정류장 -> … -> 헤미쉬 스파펜션 도착
```

- **빈 줄(`\n\n`)로 블록을 구분한다.**
- **각 블록의 첫 줄이 제목**이다 (`dt`).
- 제목의 `01,` `02,` 번호는 **넣지 않는다.** 템플릿이 블록 수를 보고 자동으로 붙인다.
- 원본 제목에 번호가 붙어 있으면 떼고 넣는다 (`01, 자가용 이용 시` → `자가용 이용 시`).
- `notice.title` 은 **첫 블록의 제목**으로만 쓰인다. `description` 첫 줄에 제목을 넣었다면 비워도 된다.

### 템플릿의 파싱 규칙

`parseNoticeBlocks()` (`js/data-mapper/pages/directions-mapper.js`)

| 순서 | 규칙                                                                               |
| ---- | ---------------------------------------------------------------------------------- |
| 1    | `notice` 가 배열이면 항목마다, 객체면 그 하나를 처리한다                           |
| 2    | `description` 을 빈 줄로 블록 분리                                                 |
| 3    | **첫 블록**은 `notice.title` 이 있으면 그걸 제목으로 쓰고 본문 첫 줄을 떼지 않는다 |
| 4    | 그 외 블록은 첫 줄이 **제목 조건**을 만족하면 제목으로 뗀다                        |
| 5    | 제목이 비는 블록은 `notice.title` → `자가용 이용 시` 로 채운다                     |
| 6    | 본문이 하나도 없으면 `property.address` 로 안내 문구를 조립한다                    |
| 7    | 블록이 **2개 이상일 때만** 제목 앞에 `01,` `02,` 를 붙인다                         |
| 8    | 본문 첫 줄이 `※` 로 시작하면 그 줄만 `<strong>` 으로 분리 (원본 구조)              |

**제목 조건**: 첫 줄이 `※` 로 시작하지 않고 `:` 를 포함하지 않으면 제목으로 본다.
`지번 주소 : …` 처럼 콜론이 들어간 줄이나 `※` 로 시작하는 안내문을 제목으로 오인하지 않기 위한 규칙이다.

### 검증된 케이스

| 입력                                        | 결과                                                |
| ------------------------------------------- | --------------------------------------------------- |
| `title` 있음 + `description` 이 `※` 로 시작 | `dt` = `승용차 이용 시`, `dd` = ※ 강조 + 주소 2줄   |
| `title` 없음 + 2블록 (크롤러 규약)          | `01, 자가용 이용 시` / `02, 대중교통 이용 시`       |
| `description` 비어 있음                     | `dt` = `이용안내`, `dd` = 주소 기반 조립            |
| `notice` 가 배열 2개                        | `01,` / `02,` — 본문 첫 줄을 제목으로 오인하지 않음 |
| `notice` 자체가 없음                        | `dt` = `자가용 이용 시`, `dd` = 주소 기반 조립      |

### Swiper (`js/pages/directions.js`)

| 키                 | 대상                                 | 옵션                                                   |
| ------------------ | ------------------------------------ | ------------------------------------------------------ |
| `directionsVisual` | `.sub_wide_visual .swiper-container` | `loop`, `effect:'fade'`, autoplay 4초, **화살표 없음** |

원본 `traffic.html`은 히어로 좌우 화살표를 주석 처리해 뒀다(슬라이드 1장 전제).
템플릿은 백오피스에서 여러 장이 올 수 있으므로 autoplay만 두고 화살표는 두지 않는다.

---

## `layout-map.html` (원본 `room.html` 목록)

```
.sub_wide_visual  히어로 슬라이더        ← layoutMap.hero.images
.main_room        객실 카드 슬라이더      ← customFields.roomtypes[]  (index 와 동일)
.sub_cont > .wide_img > img              ← layoutMap.about.images[0]  (배치도)
```

원본 `room.html` 목록에는 **`.sub_cate_wrap` 탭이 없다.** 객실 이동은 헤더 `ROOMS` 서브메뉴와
카드 링크로 한다. 탭은 `room.html`(상세)에만 있다 — 원본 그대로 따랐다.

### 섹션 배정

`pages.layoutMap.sections[0]` = `hero` / `about` / `enabled`.

| 섹션 키           | 업로드 경로        | 쓰이는 곳                                                     |
| ----------------- | ------------------ | ------------------------------------------------------------- |
| `hero.images`     | `layout_map_hero`  | 서브 히어로 슬라이더                                          |
| `about.images[0]` | `layout_map_about` | **배치도**                                                    |
| `enabled`         | —                  | `false` 면 헤더 `미리보기` 메뉴 숨김 (`header-footer-mapper`) |

`enabled === false` 면 이 페이지는 `404.html` 로 보낸다(섹션이 없으면 켜짐으로 본다).
판정은 base-mapper 의 `isLayoutMapEnabled()` 하나로 모았다.

**대메뉴 `ROOMS`(`[data-rooms-link]`)는 이 값에 따라 이동처가 갈린다.** — `getRoomsEntryLink()`

| `layoutMap` | ROOMS 클릭 시                                                |
| ----------- | ------------------------------------------------------------ |
| 켜짐        | `layout-map.html`                                            |
| 꺼짐        | 첫 번째 객실 상세 (헤더 객실 메뉴 첫 항목과 같음, 그룹 반영) |

꺼진 상태에서 그대로 두면 `layout-map.html` 이 404 로 튕긴다. `HeaderFooterMapper.mapPageToggles()` 가
매 렌더(백오피스 preview 재렌더 포함) 다시 넣는다. 객실이 하나도 없으면 원래 href 를 둔다.
`room.html` 객실 탭 첫 칸 `미리보기` 도 꺼져 있으면 숨긴다(`renderRoomNav`).

`hero.title` / `hero.description` / `about.title` / `about.description` 은 쓰지 않는다.
이 페이지의 문구는 전부 고정이다.

| `data-*`                           | 요소                         | 소스                                                 | 폴백                                          |
| ---------------------------------- | ---------------------------- | ---------------------------------------------------- | --------------------------------------------- |
| —                                  | `.visual_txt strong`         | `Room Preview` 페이지 라벨 고정 (원본과 동일)        | —                                             |
| —                                  | `.visual_txt p`              | `{name} 룸 미리보기` 고정 (`data-property-caption`)  | —                                             |
| `data-layout-map-hero-slides`      | 히어로 `.swiper-wrapper`     | `layoutMap.hero.images[isSelected]`                  | 객실 이미지 pool 앞 5장 → placeholder         |
| `data-layout-map-room-title`       | `.main_room h3`              | `Room's Preview` 고정                                | —                                             |
| `data-layout-map-room-description` | `.main_room p`               | `편안하고 안락한 {name}의 객실입니다.` 고정          | —                                             |
| `data-layout-map-room-slides`      | `.room_list .swiper-wrapper` | `customFields.roomtypes[]` (base `renderRoomSlides`) | 썸네일 없으면 interior 첫 장 → placeholder    |
| `data-layout-map-images`           | `.wide_img` 블록 반복        | **`layoutMap.about.images`** 전량                    | placeholder 1칸 (객실 사진으로 폴백하지 않음) |

### 배치도 처리

`layoutMap.about.images` 는 배열이다. **장수만큼 `.wide_img` 를 만들어 세로로 쌓는다.**
배치도는 동/층별로 여러 장인 경우가 흔한데, 슬라이더로 감추면 다른 도면이 있는 줄 모른다.
블록 사이 간격은 원본 `.sub_room .wide_img { margin: 0 auto 100px }` 가 그대로 낸다
(1023↓ 80px / 640↓ 50px).

| `about.images` | 결과                          |
| -------------- | ----------------------------- |
| 0장            | placeholder 1칸 (영역 유지)   |
| 1장            | `.wide_img` 1개 — 원본과 동일 |
| 3장            | `.wide_img` 3개 세로 나열     |

- 이 페이지의 **본 목적**이라 이미지가 없어도 영역을 지우지 않고 `객실 배치도` placeholder 를 세운다.
- 도면이라 잘리면 안 되므로 `background: cover` 가 아니라 `<img>` 로 넣고
  `width:100%; height:auto` 로 원본 비율을 유지한다.
  (원본 CSS 는 `.sub_room .wide_img` 에 `margin` 만 있고 `img` 규칙이 없다 —
  원본 `layout.webp` 이 컨테이너 폭에 맞는 크기였기 때문. 템플릿 확장으로 추가했다)
- **객실 사진으로 폴백하지 않는다.** 배치도 자리에 인테리어 사진이 들어가면
  도면인 줄 알고 보는 사용자를 헷갈리게 한다.

> **크롤러 참고** — 배치도가 여러 장이면 `layoutMap.about.images` 에 순서대로 담으면 된다.
> `sortOrder` 순으로 위에서 아래로 쌓인다.

### 히어로 폴백 — 객실 이미지 pool

`layoutMap.hero.images` 가 비면 `roomtypes[]` 사진으로 채운다 (원본도 객실 사진 한 장이었다).

```
roomtype_thumbnail → roomtype_exterior → roomtype_interior  (URL 중복 제거, 앞 5장)
```

### Swiper (`js/pages/layout-map.js`)

| 키                | 대상                                 | 옵션                                                                              |
| ----------------- | ------------------------------------ | --------------------------------------------------------------------------------- |
| `layoutMapVisual` | `.sub_wide_visual .swiper-container` | `loop`, `effect:'fade'`, autoplay 4초, 화살표 없음                                |
| `layoutMapRoom`   | `.room_list .swiper-container`       | `TplSwiper.initRoomList()` — 4개 이하 균등 / 5개 이상 4열 루프, **autoplay 없음** |

객실 카드 렌더러(`renderRoomSlides`)와 Swiper 규격 모두 `index.html` 과 동일하다.

---

## `room.html?room_id=` (원본 `room.html?room_id=`)

```
.sub_wide_visual  히어로 슬라이더        ← 객실 사진 (thumbnail → interior → exterior)
.sub_cate_wrap    객실 탭                ← roomtypes[] (그룹 단위)
.sub_cont
   .title_box     객실명 / '객실 정보보기'
   .table_box     PC 표 + 모바일 표 + 예약 버튼
   .view_img_bnr  객실 사진 3칸 콜라주
   .wide_img      객실 사진 와이드 (원본 자리) — 없으면 영역째 숨김
   .wide_img      평면도 (별개 블록. 없으면 영역째 숨김)
   .main_room     다른 객실 카드 슬라이더
```

## 객실 그룹 규칙 (`groupName`)

`roomtypes[].groupName`이 **하나라도 있으면** 그룹 모드로
동작한다. 없으면 객실 하나가 항목 하나다. 규칙은 `base-mapper.js` 한 곳에 있다.

**그룹으로 접히는 곳은 헤더 ROOMS 메뉴와 객실 상세 탭뿐이다.**
Room Preview(미리보기) 카드는 그룹과 무관하게 **항상 전체 객실**을 깔고,
카드마다 자기 객실 상세로 연결한다 — 원본이 그렇다.

| 함수                     | 역할                                                                      |
| ------------------------ | ------------------------------------------------------------------------- |
| `hasRoomGroups()`        | `groupName` 이 하나라도 있는지                                            |
| `getRoomMenuItems()`     | 그룹 단위 항목 배열 — `{ label, groupName, roomtype(대표), roomtypes[] }` |
| `getRoomMenuLabel()`     | 메뉴에 쓸 이름 — **그룹명** (없으면 객실명)                               |
| `getRoomMenuLink()`      | **그룹의 첫 객실** 상세로 연결                                            |
| `isRoomMenuItemActive()` | 그룹 안 **어느 객실 id 로 들어와도** 그 항목을 활성으로 본다              |
| `renderRoomSlides()`     | 미리보기 카드 — **그룹을 쓰지 않고 `roomtypes[]` 전체**를 깐다            |

### 화면 흐름

```
헤더 ROOMS 메뉴        →  그룹명        (스파동 | 프리미엄동)
        ↓ 그룹명 클릭
그룹의 첫 번째 객실 상세 →  탭에 그 그룹의 모든 객실
                          (미리보기 | 에버골드 | 퍼블하제 | 유메)

Room Preview(미리보기)  →  전체 객실 (그룹과 무관), 카드마다 자기 객실 상세로 연결
```

### ⚠️ 객실 상세 탭은 그룹을 펼친다

헤더 ROOMS 메뉴는 그룹명 하나로 접히므로, **상세 페이지 탭까지 접으면 그룹의 첫 객실
외에는 헤더로 도달할 방법이 없다.** 그래서 탭은 현재 객실이 속한 그룹을 찾아
**그 그룹의 객실만** 렌더한다.

| 상황                             | 탭                                                                                 |
| -------------------------------- | ---------------------------------------------------------------------------------- |
| 그룹 밖 (미리보기 / 미그룹 객실) | `미리보기 \| 스파동 \| 프리미엄동 \| …`                                            |
| 그룹 안 (멤버 2실 이상)          | `미리보기 \| 에버골드 \| 퍼블하제 \| 유메`                                         |
| 멤버 1실 그룹                    | 펼치지 않음 — 항목이 하나뿐이라 탭이 비다시피 하고 그룹명 = 객실명이라 의미가 없다 |
| `groupName` 없음                 | 기존과 동일 (객실 하나가 항목 하나)                                                |

**다른 그룹은 이 줄에 섞지 않는다.** 그룹명과 객실명이 나란히 놓이면 부모/자식이
형제처럼 보인다. 다른 그룹으로는 헤더 ROOMS 메뉴나 미리보기를 거쳐 이동한다.
(미리보기에서는 어느 객실이든 바로 갈 수 있다.)

탭을 다시 그릴 때 **첫 li(`미리보기`)는 남기고** `data-generated="room"` 이 붙은
이전 생성분만 지운다. 통째로 비우면 미리보기로 돌아갈 길이 없어진다.
단 `layoutMap` 이 꺼져 있으면(`isLayoutMapEnabled()`) 미리보기 li 는 숨긴다 — 눌러도 404 다.

---

## 매핑

| `data-*`                                  | 요소                              | 소스                                                           | 폴백                                  |
| ----------------------------------------- | --------------------------------- | -------------------------------------------------------------- | ------------------------------------- |
| `data-room-name`                          | 히어로 `strong` + `.title_box h3` | `getRoomMenuLabel()` (그룹명 또는 객실명)                      | —                                     |
| `data-room-structure`                     | 히어로 `p`                        | `formatRoomStructure(room)`                                    | 빈 값                                 |
| `data-room-hero-slides`                   | 히어로 `.swiper-wrapper`          | 객실 사진 pool 전량                                            | placeholder 슬라이드 1장              |
| `data-room-nav`                           | `.sub_cate_wrap ul`               | `renderRoomNav()` — `미리보기` li 뒤에 그룹 li 생성            | —                                     |
| `data-room-table-pc`                      | PC 표 `tbody`                     | 아래 표 참조                                                   | 값 없으면 `-`                         |
| `data-room-table-mobile`                  | 모바일 표 `tbody`                 | 평형 열만 제외                                                 | 값 없으면 `-`                         |
| `data-room-amenities`                     | `.table_text li`                  | `rooms[].amenities[]` `, ` join                                | 없으면 `li` 숨김                      |
| `data-room-gallery`                       | `.view_img_bnr` 3칸               | 선택된 `roomtype_exterior` 첫 번째~세 번째                                    | 부족한 `li` 숨김 |
| `data-room-wide-wrap` / `-wide-image`     | `.wide_img` (콜라주 아래)         | `roomtypes[].images[category='roomtype_exterior']`             | **없으면 영역째 숨김**                |
| `data-room-floorplan-wrap` / `-floorplan` | `.wide_img` (그 아래, 별개 블록)  | `roomtypes[].images[category='roomtype_floorplan']`            | **없으면 영역째 숨김**                |
| `data-room-list-title` / `-description`   | 하단 `.title_box`                 | `Room's Preview` / `편안하고 안락한 {name}의 객실입니다.` 고정 | —                                     |
| `data-room-list-slides`                   | 하단 `.room_list`                 | `renderRoomSlides()` (index 와 동일)                           | —                                     |
| `.btn_reserve`                            | 예약 버튼                         | `data-booking-link` (`header-footer-mapper`)                   | —                                     |

### 객실 정보표

원본은 PC / 모바일 두 벌을 따로 두고 `.for_pc` / `.for_m` 로 640px 에서 전환한다.

| 열     | 소스                                         | PC  | 모바일              |
| ------ | -------------------------------------------- | --- | ------------------- |
| 객실명 | `getRoomMenuLabel()`                         | O   | O                   |
| 기준   | `rooms[].baseOccupancy`                      | O   | O                   |
| 최대   | `rooms[].maxOccupancy`                       | O   | O                   |
| 유형   | `rooms[].roomInfo` → `formatRoomStructure()` | O   | O                   |
| 평형   | `rooms[].sizePyeong` → `toPyeong(size)`      | O   | **X** (원본이 뺀다) |

- `rooms[]` 는 `roomtypes[i].id === rooms[j].id` 매칭으로 찾는다.
- 실제 데이터에 `sizePyeong` 이 없는 경우가 많다. `size`(㎡)를 `toPyeong()` 으로 환산한다
  (1평 = 3.305785㎡, 소수 1자리). 예) `92.56㎡` → `28평`
- `.for_pc` 의 기본값이 `display:inline-block` 이라 표 래퍼가 shrink-to-fit 이 된다.
  템플릿 확장에서 `display:block` 으로 되돌렸다.

### 객실 사진 배분

히어로는 대표·내부 이미지로 구성한다. 선택된 `roomtype_exterior`의 첫 세 장은
조각컷, 네 번째는 와이드다. 네 번째가 없으면 첫 장을 와이드에 함께 사용한다. 조각컷이 부족하면 남는 칸은 숨긴다.
기존 임포트 데이터는 외경 칸에 조각컷을 직접 등록해야 한다. 평면도는 별도 카테고리다.

### 평면도 이미지 카테고리

`base-mapper.js` 의 `getRoomFloorplanImages()` 가 아래를 모두 받는다.

| 소스                    | 형태                                                                             |
| ----------------------- | -------------------------------------------------------------------------------- |
| **`images[].category`** | `roomtype_floorplan` **(정본)** · `floorplan` · `room_floorplan` · `floor_plan`  |
| 전용 필드               | `roomtype.floorplanImages` · `roomtype.floorplans` · `roomtype.floorplan.images` |

다른 객실 이미지 카테고리가 `roomtype_thumbnail` / `roomtype_interior` / `roomtype_exterior` 이므로
**`roomtype_floorplan`** 을 쓴다. 나머지는 다른 배포본 호환용이다.

```json
{
  "url": "…",
  "sortOrder": 0,
  "isSelected": true,
  "blockId": "<roomtype id>",
  "category": "roomtype_floorplan"
}
```

이 카테고리는 히어로·콜라주가 쓰는 pool(`thumbnail`/`interior`/`exterior`)에 들어가지 않으므로
평면도가 객실 사진 슬라이드에 섞이지 않는다.

### 평면도 — layout-map 의 배치도와 반대

|                | `layout-map.html` 배치도    | `room.html` 평면도 |
| -------------- | --------------------------- | ------------------ |
| 이미지 없을 때 | **영역 유지 + placeholder** | **영역째 숨김**    |
| 이유           | 그 페이지의 본 목적         | 부가 정보          |

둘 다 일반 사진으로 폴백하지 않는다. 도면 자리에 인테리어 사진이 들어가면
도면인 줄 알고 보는 사용자를 헷갈리게 한다.

### Swiper (`js/pages/room.js`)

| 키           | 대상                                 | 옵션                                                            |
| ------------ | ------------------------------------ | --------------------------------------------------------------- |
| `roomVisual` | `.sub_wide_visual .swiper-container` | `loop`, `effect:'fade'`, autoplay 4초, 좌우 화살표 (`lockHide`) |
| `roomList`   | `.room_list .swiper-container`       | `TplSwiper.initRoomList()`, autoplay 없음 (`lockHide`)          |

---

## `facility.html?id=` (원본 `special1~10.html`)

원본은 시설마다 파일이 하나씩(`special1.html` ~ `special10.html`)이다.
템플릿은 `facility.html?id=` 한 페이지로 합치고 `property.facilities[].id` 로 고른다.

```
.sub_wide_visual  히어로 슬라이더        ← 시설 이미지
.sub_cate_wrap    시설 탭                ← property.facilities[] 전량
.sub_cont
   .title_box       시설명
   .special_img_bnr 설명 + 4칸 콜라주
   .main_special    전체 부대시설 목록 (index 와 동일)
```

### 데이터 소스 두 갈래

| 소스                        | 역할                                                                                |
| --------------------------- | ----------------------------------------------------------------------------------- |
| **`property.facilities[]`** | 시설 목록의 **단일 소스** — `id` / `name` / `description` / `usageGuide` / `images` |
| `pages.facility[]`          | 시설별 페이지 섹션(`hero` / `about` / `experience`)을 `id` 매칭으로 보강            |

`pages.facility[]` 는 백오피스에서 시설 페이지를 만들지 않으면 **빈 배열**로 온다
그때는 `facilities[]` 만으로 페이지가 완성된다.

| `data-*`                                   | 요소                              | 소스                                                              | 폴백                                      |
| ------------------------------------------ | --------------------------------- | ----------------------------------------------------------------- | ----------------------------------------- |
| `data-special-nav`                         | `.sub_cate_wrap ul`               | `property.facilities[]` 전량, 현재 항목에 `.on`                   | —                                         |
| `data-special-title`                       | 히어로 `strong` + `.title_box h3` | `facilities[].nameEn`                                             | `facilities[].name`                       |
| `data-special-subtitle`                    | 히어로 `p` + `.title_box p`       | `nameEn` 이 있을 때만 `name`                                      | 없으면 줄째 숨김                          |
| `data-special-hero-slides`                 | 히어로 `.swiper-wrapper`          | 시설 이미지 pool 전량                                             | placeholder 슬라이드 1장                  |
| `data-special-description`                 | `.special_img_bnr p`              | **`usageGuide`** 우선 (아래 체인)                                 | 없으면 숨김                               |
| `data-special-gallery`                     | `.special_img_bnr` 콜라주         | pool **뒤쪽 4장**                                                 | 개수에 맞춰 `data-count` 배치 (아래 참조) |
| `data-special-list-title` / `-description` | 하단 `.title_box`                 | `Special Info` / `{name}에 준비된 부대시설 & 서비스 입니다.` 고정 | —                                         |
| `data-special-list`                        | 하단 `ul.special_list`            | `renderSpecialCards()` + `TplGrid` (index 와 동일)                | —                                         |

### 시설 이미지 pool

```
pages.facility[].hero.images → pages.facility[].about.images → facilities[].images
(URL 중복 제거)
히어로  = pool 전량
콜라주  = pool 뒤쪽 4장 (4장 이하면 앞에서부터)
```

### 설명 폴백 체인 — `usageGuide` 우선

```
pages.facility[].sections[0].hero.title   ← 백오피스에서 직접 입력한 값 (1순위)
  → facilities[].usageGuide               ← 상세 페이지의 주 내용
  → facilities[].description
```

운영에서 **`description` 은 한 줄짜리 소개 카피로만 쓰고 실제 안내(이용 요금·시간·제약)는
`usageGuide` 에 넣는다.** 상세 페이지에서 손님에게 필요한 건 후자이므로 `usageGuide` 를 앞에 둔다.
별도 이용안내 영역은 두지 않는다 — 전 템플릿이 설명 슬롯 하나로 처리한다.

| 템플릿  | 체인                                            |
| ------- | ----------------------------------------------- |
| **E2**  | **`hero.title` → `usageGuide` → `description`** |
| E       | `hero.title` → `usageGuide`                     |
| L       | `hero.title` → `usageGuide`                     |
| A       | `hero.title` → `description` → `usageGuide`     |
| F       | `hero.title` → `description` → `usageGuide`     |
| C2 / D2 | `description` → `usageGuide`                    |

E / L 과 같은 순서다. `usageGuide` 는 여러 줄이므로 `\n` 을 `<br>` 로 펼친다.

**index 의 가로 배너는 반대로 `description` 만 쓴다** — 한 줄 카피 자리라
`- 이용 요금: 무료` 같은 목록이 들어가면 레이아웃이 무너진다.

### 사진 콜라주 — 개수별 배치

원본은 폭·비율이 서로 다른 **4칸 고정 직소**다.

```
img01  29.4% × 49.1%(세로)      img02  36.1% × 23.8%(가로)
                                img03  36.1% × 24.1%
img04  32.9% × 45.3%(세로, margin-top -29% 로 끌어올림)
```

시설마다 사진 수가 달라 1~3장이면 이 배치가 무너진다. 매퍼가 `ul` 에 `data-count` 를 넣고
CSS 가 개수별로 폭·비율을 다시 잡는다. 높이는 원본과 같은 `padding-bottom`(폭 대비 %) 방식이라
반응형이 그대로 따라온다.

| 장수   | 배치                                                    | 검산                                                          |
| ------ | ------------------------------------------------------- | ------------------------------------------------------------- |
| 1      | 가로 배너 한 장 — `100% × 45%`                          | —                                                             |
| 2      | 같은 크기로 나란히 — `49.6% × 33%`                      | 폭 49.6 + 0.8 + 49.6 = **100%**                               |
| 3      | 왼쪽 세로(`40% × 55%`) + 오른쪽 가로 2단(`59.2% × 27%`) | 폭 40 + 0.8 + 59.2 = **100%** / 높이 55% vs 54.8% (차이 0.2%) |
| 4 이상 | **원본 직소 그대로**                                    | 뒤쪽 4장만 사용                                               |

이미지가 하나도 없으면 첫 칸만 남기고 placeholder 를 세운다 (`data-count="1"`).

### 제목 서체 — 영문명 필드가 없다

원본은 시설 영문명(`Ocean View`)을 히어로 88px / 대제목 47px 영문 세리프로 올린다.
백오피스 `facilities[]` 스키마에는 **영문명 필드가 없어** 실제로는 한글 시설명이 들어가는데,
두 서체 모두 한글 글리프가 없어 폴백되고 88px 한글은 화면을 넘긴다.

| 요소            | 원본                  | 템플릿                                             |
| --------------- | --------------------- | -------------------------------------------------- |
| 히어로 `strong` | 88px `--font-en-main` | **52px** `--font-ko-main` (1023↓ 38px / 640↓ 24px) |
| `.title_box h3` | 47px `--font-en-main` | 47px **`--font-ko-main`**                          |

`nameEn` 이 내려오기 시작하면 `strong`/`h3` 는 영문명, 그 아래 `p` 는 한글명으로 자동 분리된다.

### Swiper (`js/pages/facility.js`)

| 키              | 대상                                 | 옵션                                                            |
| --------------- | ------------------------------------ | --------------------------------------------------------------- |
| `specialVisual` | `.sub_wide_visual .swiper-container` | `loop`, `effect:'fade'`, autoplay 4초, 좌우 화살표 (`lockHide`) |

하단 전체 목록은 Swiper 가 아니라 정적 그리드다 — 열 배분은 `TplGrid` 가 처리한다.

---

## `reservation.html` (원본 `reservation.html`)

```
.sub_wide_visual  히어로 슬라이더        ← reservation.hero.images
.sub_cate_wrap    탭 (예약하기 / 이용안내)
.sub_cont
   .title_box     고정 문구
   .reserve_info  안내 블록 2개          ← property 이용안내 / 환불규정
```

`.sub_cate_wrap` 의 `예약하기` 는 `data-booking-link` 로 실시간 예약창을 새 탭으로 연다 (원본과 동일).

### 문구는 전부 고정, 본문만 매핑

| 요소                                         | 값                                      |
| -------------------------------------------- | --------------------------------------- |
| `.visual_txt strong`                         | `Reservation` 페이지 라벨 고정          |
| `.visual_txt p`                              | `이용안내` 고정                         |
| `.title_box h3` (`data-reservation-title`)   | `{nameEn}, Reservation` → `Reservation` |
| `.title_box p` (`data-reservation-subtitle`) | `{name}의 이용안내를 확인하세요.`       |

`reservation.hero.title` / `.description` 은 쓰지 않는다 (다른 서브페이지와 같은 규약).

### 안내 블록 (`.reserve_info`)

`property` 필드에서 두 블록을 조립한다. 원본처럼 `01,` `02,` 번호가 붙고,
`.box + .box` 규칙으로 이미지/텍스트가 좌우 반전된다.

| 블록                | 소스                                                                            |
| ------------------- | ------------------------------------------------------------------------------- |
| **01, Reservation** | `property.checkInOutInfo` + `property.usageGuide` + `property.reservationGuide` |
| **02, Refund Info** | `property.refundPolicies[]` + `property.refundSettings.customerRefundNotice`    |

- **`checkInOutInfo` 중복 제거** — `usageGuide` 가 입퇴실 안내를 통째로 포함하는 경우가 흔하다.
  `usageGuide` 안에 이미 들어 있으면 앞에 다시 붙이지 않는다.
  (실데이터에서 `checkInOutInfo` 전체가 `usageGuide` 앞부분과 동일한 경우가 흔하다)
- 내용이 없는 블록은 **만들지 않는다.** 빈 상자가 남으면 어색하다.

### 환불규정 조립

`refundPolicies[]` 는 `{ refundProcessingDays, refundRate }` 배열이다.
`refundProcessingDays` 내림차순으로 정렬해 원본과 같은 문장으로 만든다.

| 조건                         | 출력                                      |
| ---------------------------- | ----------------------------------------- |
| `days > 0`, `rate >= 100`    | `* 이용일 {days}일전 취소시 전액 환불`    |
| `days > 0`, `0 < rate < 100` | `* 이용일 {days}일전 취소시 {rate}% 환불` |
| `days === 0`                 | `* 이용일 당일 취소시 …`                  |
| `rate === 0`                 | `… 환불 불가`                             |

`refundSettings.customerRefundNotice` 가 있으면 빈 줄 뒤에 덧붙인다.

현재 데이터(10일~당일, 11단계)로 원본 사이트와 **동일한 11줄**이 나온다.

### 블록 배경 이미지

```
reservation.about.images
  → reservation.hero.images (히어로가 [0] 을 쓰므로 [1] 부터)
  → thumbnail → exterior → commonArea → surrounding
  → placeholder
```

### Swiper (`js/pages/reservation.js`)

| 키                  | 대상                                 | 옵션                                               |
| ------------------- | ------------------------------------ | -------------------------------------------------- |
| `reservationVisual` | `.sub_wide_visual .swiper-container` | `loop`, `effect:'fade'`, autoplay 4초, 화살표 없음 |

원본은 히어로 화살표를 주석 처리해 뒀다 (슬라이드 1장 전제).

---

## `nearby-attractions.html` (원본 `travel.html`)

```
.sub_wide_visual  히어로 슬라이더        ← nearbyAttractions.hero.images
.sub_cate_wrap    탭 (주변여행지)
.sub_cont
   .title_box     고정 문구
   .travel_list   여행지 2열 그리드      ← nearbyAttractions.about[]
```

### 문구는 고정, 목록만 매핑

| 요소                                    | 값                                             |
| --------------------------------------- | ---------------------------------------------- |
| `.visual_txt strong`                    | `Travel` 페이지 라벨 고정                      |
| `.visual_txt p`                         | `{name}, 주변여행지` (`data-property-caption`) |
| `.title_box h3` (`data-nearby-title`)   | `Travel Info` 고정                             |
| `.title_box p` (`data-nearby-subtitle`) | `{name} 주변여행지`                            |

`sections[0].enabled === false` 면 헤더 `TRAVEL` 메뉴가 숨는다 (`header-footer-mapper` 가 처리).

### 항목 소스

| 순위 | 소스                           | 담기는 것                                                                        |
| ---- | ------------------------------ | -------------------------------------------------------------------------------- |
| 1    | `nearbyAttractions.about[]`    | `{ title, description, images }` — 사진·설명까지                                 |
| 2    | `property.nearbyAttractions[]` | **문자열 배열** (이름만) — 사진/설명 없음, `p` 를 만들지 않고 placeholder 이미지 |

`01.` `02.` 번호는 매퍼가 넣지 않는다. 원본 CSS 의 `strong:before { counter-increment }` 가 붙인다.

### 항목 필드 매핑 — **크롤러 참고**

원본 `li` 는 본문 / 자료출처 / 거리 세 덩어리다.

```html
<p>
  본문…
  <span>자료출처 - …</span>
  <em>펜션에서 약 561m, 도보 약 9분 거리</em>
</p>
```

| 슬롯            | 소스                                      |
| --------------- | ----------------------------------------- |
| `img`           | `about[i].images[0].url`                  |
| `strong`        | `about[i].title`                          |
| 본문            | `about[i].description`                    |
| `<span>` 출처   | `about[i].description` 안의 `자료출처` 줄 |
| **`<em>` 거리** | **`about[i].images[0].description`**      |

**거리는 `images[0].description` 이 정본이다.** C2 / D2 / L 이 모두 그 필드를 거리 정보로 쓴다
(C2 주석 예시: `펜션에서 약 3.9km, 차량 약 7분 거리`).

출처는 전용 필드가 없어 `description` 안에서 가려낸다
(A 주석: "출처가 필요하면 크롤러가 description 끝에 포함시켜 내려준다").

```
about[i].description
  조선시대 대표적인 여류 예술가 신사임당과 …                    ← 본문 (여러 줄 가능)
  자료출처 - 대한민국 구석구석(http://korean.visitkorea.or.kr)   ← <span>

about[i].images[0].description
  펜션에서 약 8.4km, 차량 약 15분 거리                          ← <em>
```

| 판정  | 규칙                                                                                       | 렌더                      |
| ----- | ------------------------------------------------------------------------------------------ | ------------------------- |
| 출처  | `자료출처` / `출처` 로 시작                                                                | `<span>` (회색 보조 문구) |
| 거리  | `images[0].description` → 없으면 `펜션에서` / `숙소에서` 로 시작하거나 `거리` 로 끝나는 줄 | `<em>`                    |
| 그 외 | —                                                                                          | 본문                      |

출처·거리는 **각각 첫 번째로 매칭된 줄 하나만** 쓰고 나머지는 본문으로 남는다. 줄 순서는 상관없다.

### Swiper (`js/pages/nearby-attractions.js`)

| 키             | 대상                                 | 옵션                                               |
| -------------- | ------------------------------------ | -------------------------------------------------- |
| `nearbyVisual` | `.sub_wide_visual .swiper-container` | `loop`, `effect:'fade'`, autoplay 4초, 화살표 없음 |

목록은 Swiper 가 아니라 2열 정적 그리드다 (860↓ 2열 유지 / 640↓ 1열).

---

## 카피라이트 (`data-copyright`)

푸터 카피라이트는 `property.tripProviderName`(Trip11 공급자명)으로 렌더한다.

`common/footer.html` 의 카피라이트 요소에 템플릿 문자열을 두고,
`header-footer-mapper.js` 의 `mapCopyright()` 가 `{provider}` 를 치환한다.

```html
<a href="http://trip11.kr/" data-copyright="COPYRIGHT©{provider}. ALL RIGHTS RESERVED.">
  COPYRIGHT©(주)트립일레븐. ALL RIGHTS RESERVED.
</a>
```

| `property.tripProviderName` | 결과                                     |
| --------------------------- | ---------------------------------------- |
| `"신비서"`                  | `COPYRIGHT©신비서. ALL RIGHTS RESERVED.` |
| `""` / 미입력               | HTML 에 적힌 기존 문구 그대로            |

- 문구 형식(대소문자, `ⓒ` 접두, `(주)` 표기)은 템플릿마다 달라서 **형식은 `data-copyright` 속성값이 갖고
  매퍼는 이름만 바꾼다**.
- 값이 없을 때(백오피스 미입력 → `""`) 는 건드리지 않으므로 기존 트립일레븐 문구가 그대로 남는다.
- `trip11.kr` 링크는 변경하지 않는다.

---

## landing.html (선택 기능 — 여러 숙소 게이트)

헤더/푸터가 없는 별도 페이지다. 한 운영자가 여러 숙소를 가진 경우 홈에 들어가기 전에 숙소 카드 1~3장을 보여 준다 (t-template-A 와 같은 구현).

- `pages.landing.sections[0].enabled === true` 면 `index.html` 진입을 `landing.html` 로 되돌린다 (`index-mapper.js` 의 `shouldEnterLanding` · `earlyLandingGate`).
- 어드민 미리보기(iframe), 같은 사이트 안에서 온 경우, 카드에 등록된 연결 숙소 도메인에서 온 경우는 건너뛴다. 쿼리 파라미터 없이 `document.referrer` 로만 가른다.
- `enabled !== true` 인데 `landing.html` 을 직접 열면 `404.html` 로 보낸다.

| data-\* 속성 / 요소     | JSON 경로 (`pages.landing.sections[0]` 기준)                                        |
| ---------------------- | ----------------------------------------------------------------------------------- |
| `data-landing-cards`   | `about[]` — `order` 순으로 li 동적 생성, `data-count` = `min(카드 수, 3)`             |
| `.landing_card_bg`     | `about[i].images` 중 선택된 첫 장                                                   |
| `.landing_card_logo_img` | `hero.images` 중 `blockId === about[i].blockId` (없으면 `about[i].propertyName` 글자) |
| `.landing_card_title`  | `about[i].title` (입력했을 때만)                                                    |
| 카드 링크(새 탭)       | `about[i].propertyId === property.id` → `./index.html`, 그 외 → `about[i].domain`, 도메인이 없으면 이동 없음 |
