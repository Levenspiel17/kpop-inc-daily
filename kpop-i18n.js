/* ==========================================================================
   K-POP INC. DAILY — EN | 한국어 | 日本語 language switch (kpop-i18n.js)
   Self-contained, no dependencies. Copied into the public repo by
   kpop-magazine-build/build_repo_page.py, which also appends
   <script src="kpop-i18n.js" defer></script> before </body>.

   · Toggle EN | 한국어 | 日本語 in its own thin utility row at the very top of the
     header (.kp-langbar, first child of .v2head: right under the FREE NOW banner
     and above the Live Edition ribbon) — it is NOT inside the .v2nav menu row, so
     the 6-tab pill keeps the full width beside the brand and nothing overlaps
   · ?lang=en | ko | ja  → switches immediately and is remembered in localStorage 'kpiLang'
   · default = EN (the page is unchanged when lang = en)
   · translates text nodes with an exact dictionary + regex rules, and keeps
     translating after the app re-renders (calendar, drawer) via
     MutationObserver
   · article bodies stay in the original English; only UI chrome, the current
     cover's headline/summary, the calendar labels and the promo popup copy
     are translated
   · EXCEPT the Kindle free-event promo popup (#kpBanner + #kpModal, injected by
     promo-popup.js) stays in the ORIGINAL ENGLISH in every language — it is a
     skip selector here (skipParent) and carries data-kp-i18n-skip, and its
     dictionary/rules were removed, so ?lang=ko and ?lang=ja never translate it
   ========================================================================== */
(function () {
  'use strict';
  if (window.__kpI18n) return;
  window.__kpI18n = true;

  var LANGS = ['en', 'ko', 'ja'];
  var LS_KEY = 'kpiLang';
  var MNUM = { January: 1, February: 2, March: 3, April: 4, May: 5, June: 6, July: 7, August: 8, September: 9, October: 10, November: 11, December: 12 };
  var SNUM = { JAN: 1, FEB: 2, MAR: 3, APR: 4, MAY: 5, JUN: 6, JUL: 7, AUG: 8, SEP: 9, OCT: 10, NOV: 11, DEC: 12 };
  var MON3 = { Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6, Jul: 7, Aug: 8, Sep: 9, Oct: 10, Nov: 11, Dec: 12 };
  var WDK = { Sunday: '일요일', Monday: '월요일', Tuesday: '화요일', Wednesday: '수요일', Thursday: '목요일', Friday: '금요일', Saturday: '토요일' };
  var WDJ = { Sunday: '日曜日', Monday: '月曜日', Tuesday: '火曜日', Wednesday: '水曜日', Thursday: '木曜日', Friday: '金曜日', Saturday: '土曜日' };

  var DICT = {
    "ko": {
      "Live Visual Edition": "라이브 비주얼 에디션",
      "Open Live Visual Magazine": "라이브 비주얼 매거진 열기",
      "Live Edition": "라이브 에디션",
      "Feed": "피드",
      "Share": "공유",
      "· Copy link": "· 링크 복사",
      "For You": "추천",
      "(Feed)": "(피드)",
      "Issues": "지난 호",
      "(Archive)": "(아카이브)",
      "Releases": "신곡·컴백",
      "Charts": "차트",
      "Ledger": "원장",
      "Calendar": "캘린더",
      "Subscribe free ↗": "무료 구독 ↗",
      "The Book ↗": "책 보기 ↗",
      "Read Full Story": "전문 읽기",
      "In this issue": "이 호의 내용",
      "From the book · Kindle": "책 보기 · Kindle",
      "Like": "좋아요",
      "Liked": "좋아요함",
      "Save": "보관",
      "Saved": "보관됨",
      "Book": "책",
      "COVER STORY · THE YEAR-END STAGE": "커버 스토리 · 연말 무대",
      "The Newest Faces on Japan's Oldest Stage": "일본에서 가장 오래된 무대에 오른 가장 새로운 얼굴들",
      "Tonight TBS airs the 68th Japan Record Awards — launched in 1959, four and a half hours live from Tokyo. The winners were named in November, and three K-pop acts are already on the list: ILLIT, the first K-pop group to win three years running; &TEAM, in its second straight year; and CORTIS, the fastest Special International Music Award winner the category has had. Only the grand prize and Best New Artist are still open on the night. In Korean, a night like this is a 시상식 (si-sang-sik) — an awards ceremony.": "오늘 밤 TBS가 제68회 일본레코드대상을 생중계합니다 — 1959년에 시작해 도쿄에서 4시간 30분간 이어지는 생방송. 수상자는 11월에 이미 발표됐고, K-POP 3팀이 이름을 올렸습니다. 3년 연속 수상한 첫 K-POP 그룹 ILLIT, 2년 연속 수상한 &TEAM, 그리고 이 부문 역대 최단 기록을 세운 CORTIS. 대상과 신인상만이 오늘 밤 가려집니다. 한국어로 이런 밤을 시상식(si-sang-sik)이라 부릅니다 — an awards ceremony.",
      "Tonight TBS airs the 68th Japan Record Awards — launched in 1959, four and a half hours live from Tokyo. The winners were named in November, and three K-pop acts are already on the list: ILL…": "오늘 밤 TBS가 제68회 일본레코드대상을 생중계합니다 — 1959년에 시작해 도쿄에서 4시간 30분간 이어지는 생방송. 수상자는 11월에 이미 발표됐고, K-POP 3팀이 이미 이름을 올렸습니다: ILL…",
      "68th": "제68회",
      "3 yrs": "3년",
      "1y 3m": "1년 3개월",
      "Japan Record Awards — TBS live tonight, 17:30–22:00 JST, from the New National Theatre, Tokyo": "일본레코드대상 — 오늘 밤 TBS 생중계, 17:30–22:00 JST, 도쿄 신국립극장",
      "ILLIT at the awards: Best New Artist 2024, Excellent Work 2025 and 2026 — a first for a K-pop group": "ILLIT 수상 이력: 2024 신인상, 2025·2026 우수작품상 — K-POP 그룹 최초",
      "CORTIS from debut to the Special International Music Award — the category's fastest winner": "CORTIS, 데뷔에서 특별국제음악상까지 — 이 부문 역대 최단",
      "30 December 2026": "2026년 12월 30일",
      "Sixty Thousand, and a Birthday Crown": "6만 명, 그리고 생일 왕관",
      "Seventy-Seven Days, and a Grand Prize": "77일, 그리고 대상",
      "December 2026 – July 2027 K-Pop & Korean Culture Calendar": "2026년 12월 – 2027년 7월 K-POP·한국문화 캘린더",
      "COVER STORY · THE FIRST MORNING": "커버 스토리 · 새해 첫 아침",
      "Twenty Shows Left": "남은 공연은 스무 번",
      "At midnight on Jan 1 BTS posted a New Year video to its YouTube channel — all seven in one frame — and looked back on the year of \"ARIRANG.\" Its title track \"SWIM\" and the album topped the Billboard 200 and the Hot 100 at once, and the tour became the first Korean act's to finish No. 1 on both Billboard's and Pollstar's year-end rankings. It resumes Feb 10 in Melbourne. Of 97 shows in 35 cities, 20 are still to come, all in 2027: Sydney, Hong Kong, Bulacan, Sapporo and seven nights at Tokyo's National Stadium through Apr 28. In Korean, a New Year's greeting is 새해 인사 (sae-hae in-sa).": "1월 1일 0시 방탄소년단(BTS)이 공식 유튜브에 새해 인사 영상을 올렸습니다 — 일곱 멤버가 한 화면에 모여 '아리랑(ARIRANG)'의 한 해를 돌아봤습니다. 타이틀곡 'SWIM'과 앨범은 빌보드 200과 핫 100을 동시에 1위에 올렸고, 투어는 빌보드와 폴스타 연말 결산 모두에서 한국 가수 최초로 1위를 차지했습니다. 투어는 2월 10일 멜버른에서 재개됩니다. 35개 도시 97회 중 20회가 2027년에 남아 있습니다 — 시드니, 홍콩, 불라칸, 삿포로, 그리고 4월 28일까지 도쿄 국립경기장 7회 공연. 한국어로 새해를 맞아 나누는 인사를 새해 인사(sae-hae in-sa)라 부릅니다.",
      "At midnight on Jan 1 BTS posted a New Year video to its YouTube channel — all seven in one frame — and looked back on the year of \"ARIRANG.\" Its title track \"SWIM\" and the album topped the B…": "1월 1일 0시 방탄소년단(BTS)이 공식 유튜브에 새해 인사 영상을 올렸습니다 — 일곱 멤버가 한 화면에 모여 '아리랑(ARIRANG)'의 한 해를 돌아봤습니다. 타이틀곡 'SWIM'과 앨범은 빌보드 200과 핫 1…",
      "20": "20",
      "Shows still to come on the ARIRANG world tour — 97 shows in 35 cities, every remaining date in 2027": "아리랑 월드투어에 남은 공연 — 35개 도시 97회 중 남은 일정은 모두 2027년",
      "40 wks": "40주",
      "Weeks \"ARIRANG\" has spent on the Billboard 200 — No. 82 on the chart dated Jan 2, 2027": "\"아리랑\"이 빌보드 200에 머문 주 수 — 2027년 1월 2일 자 차트 82위",
      "Feb 10": "2월 10일",
      "Where the tour resumes: Marvel Stadium, Melbourne (Feb 10, 12, 13), then Sydney on Feb 20–21": "투어가 재개되는 곳: 멜버른 마블 스타디움(2/10·12·13), 이어 시드니(2/20~21)",
      "1 January 2027": "2027년 1월 1일",
      "Three Years Running, and One K-Pop Act on the Bill": "3년 연속, 그리고 무대 위 유일한 K-팝",
      "The Sweep, and the Thirty Years": "석권, 그리고 30년",
      "COVER STORY · THE FIRST DOME": "커버 스토리 · 새해 첫 돔",
      "The First Dome of the Year": "올해의 첫 돔",
      "Stray Kids opened 2027 at Gocheok Sky Dome on Jan 1 — 31 songs in a little over three hours, two live debuts and a double encore — and close the two-night stand tonight at 5 p.m. KST, streamed live on Coupang Play in Korea and on Mnet Plus abroad. The same day, \"STEP OUT 2027\" promised three albums this year: Lee Know's solo \"KNOW\" on Jan 19, a unit album and a full-group album. In Korean, an encore is 앙코르 (ang-ko-reu).": "스트레이 키즈가 1월 1일 고척스카이돔에서 2027년을 열었습니다 — 세 시간이 조금 넘는 무대에 31곡, 두 곡의 첫 라이브와 더블 앙코르 — 그리고 오늘 밤 5시(KST) 이틀 공연의 마지막 무대를 남겨 두고 있습니다. 국내는 쿠팡플레이, 해외는 엠넷플러스 생중계입니다. 같은 날 \"STEP OUT 2027\"은 올해 음반 세 장을 예고했습니다: 리노의 첫 솔로 \"KNOW\"(1월 19일), 유닛 앨범, 완전체 앨범. 한국어로 앙코르는 앙코르(ang-ko-reu)라고 부릅니다.",
      "Stray Kids opened 2027 at Gocheok Sky Dome on Jan 1 — 31 songs in a little over three hours, two live debuts and a double encore — and close the two-night stand tonight at 5 p.m. KST, stream…": "스트레이 키즈가 1월 1일 고척스카이돔에서 2027년을 열었습니다 — 세 시간이 조금 넘는 무대에 31곡, 두 곡의 첫 라이브와 더블 앙코르 — 그리고 오늘 밤 5시(KST) 이틀 공연의 마지막 무대를 남겨 두고 있…",
      "31": "31",
      "Songs on night 1 at Gocheok Sky Dome — 23 in the main set and 8 across two encores, 18:00–21:04 KST": "고척스카이돔 1회차 무대 곡 수 — 본편 23곡 + 앙코르 2회 8곡, 18:00~21:04 KST",
      "5 PM": "오후 5시",
      "Tonight's second and final Seoul show — 17:00 KST, live on Coupang Play in Korea and Mnet Plus abroad": "오늘 밤 서울 마지막 공연 — 17:00 KST, 국내 쿠팡플레이·해외 엠넷플러스 생중계",
      "3 albums": "3장",
      "Promised for 2027 in \"STEP OUT 2027\" — Lee Know's \"KNOW\" (Jan 19), a unit album and a full-group album": "\"STEP OUT 2027\"이 예고한 2027년 음반 — 리노 \"KNOW\"(1월 19일), 유닛 앨범, 완전체 앨범",
      "2 January 2027": "2027년 1월 2일",
      "4.83 Million Seats, 466 Million Posts": "483만 석, 4억6,600만 게시물",
      "The Rulebook Is Ready for Monday": "월요일을 앞둔 규정집",
      "COVER STORY · THE CONTRACT": "커버 스토리 · 계약",
      "Twelve Became Six": "12명이 6명이 되기까지",
      "On Wednesday SM Entertainment said its exclusive contracts with Chen, Baekhyun and Xiumin — and the agreement of June 18, 2023 — expire on Jan 7, 2027. From Jan 8 the three are no longer EXO members, and the licence to the name EXO and the unit EXO-CBX ends with them. The group that debuted with twelve in 2012 starts the new year with six: Suho, Chanyeol, D.O., Kai, Sehun and Lay. In Korean, a member leaving the group is 탈퇴 (tal-toe) — an exit.": "SM엔터테인먼트가 첸·백현·시우민과의 전속계약 및 2023년 6월 18일자 합의가 2027년 1월 7일 만료된다고 밝혔습니다. 1월 8일부터 세 사람은 엑소 멤버가 아니며, 엑소와 유닛 엑소-첸백시의 이름을 쓸 권리도 계약과 함께 끝납니다. 2012년 12인으로 데뷔한 그룹은 수호·찬열·디오·카이·세훈·레이 6인으로 새해를 시작합니다. 한국어로 멤버가 그룹을 떠나는 것을 탈퇴(tal-toe)라 부릅니다 — an exit.",
      "On Wednesday SM Entertainment said its exclusive contracts with Chen, Baekhyun and Xiumin — and the agreement of June 18, 2023 — expire on Jan 7, 2027. From Jan 8 the three are no longer EXO…": "SM엔터테인먼트가 첸·백현·시우민과의 전속계약 및 2023년 6월 18일자 합의가 2027년 1월 7일 만료된다고 밝혔습니다. 1월 8일부터 세 사람은 엑소 멤버가 아니…",
      "12 → 6": "12 → 6",
      "EXO's members at its April 2012 debut, and the six who remain from Jan 8, 2027": "2012년 4월 데뷔 당시 12명, 2027년 1월 8일부터 남는 6명",
      "Jan 7": "1월 7일",
      "The date the three exclusive contracts and the June 18, 2023 agreement expire": "세 사람의 전속계약과 2023년 6월 18일자 합의가 만료되는 날",
      "Since the June 2023 contract dispute — settled, then litigated, and never rejoined": "2023년 6월 분쟁이 시작된 뒤 — 합의, 소송, 그리고 끝내 재합류 없이",
      "31 December 2026": "2026년 12월 31일",
      "Four Channels, One Midnight": "네 채널, 하나의 자정",
      "The 22nd, and the 2nd": "22번째, 그리고 두 번째",
      "THE BOOK": "책",
      "2027 UPDATED EDITION · 148 PAGES": "2027 개정판 · 148쪽",
      "SOFT POWER CASE STUDY": "소프트파워 사례 연구",
      "From BoA's 2001 Oricon debut and Psy's viral tipping point to BTS & BLACKPINK's stadium diplomacy and the 2026 export machine — how a small nation turned pop music into diplomatic and economic gravity. By Levenspiel ESP.": "보아의 2001년 오리콘 데뷔와 싸이의 바이럴 기점부터 방탄소년단·블랙핑크의 스타디움 외교와 2026년 수출 기계까지 — 작은 나라가 팝 음악을 외교적·경제적 중력으로 바꾼 방법. 르벤슈필 ESP 지음.",
      "Pages": "쪽",
      "Where it starts": "시작점",
      "Where it lands": "도착점",
      "Read on Amazon Kindle": "아마존 킨들에서 읽기",
      "Free 4-Page Brief (PDF) ↓": "무료 4쪽 요약본(PDF) ↓",
      "loops to issue #01": "1호로 이어집니다",
      "Also in this feed": "이 피드의 다른 글",
      "Each calendar entry links to the announcement it came from.": "캘린더의 모든 일정에는 발표 원문 링크가 붙어 있습니다.",
      "Free web edition": "무료 웹 에디션",
      "Free brief · 4-page PDF": "무료 요약본 · 4쪽 PDF",
      "Follow": "팔로우",
      "Every issue,": "모든 호,",
      "in full": "빠짐없이",
      "Twenty-two daily editions. Open any issue to read the cover story in the drawer, or jump into the full editorial layout — dispatches, Korean briefs, the events radar and the PDF edition — below.": "매일 발행한 22개 호. 아무 호나 열어 커버 스토리를 드로어에서 읽거나, 아래의 전체 에디토리얼 레이아웃 — 디스패치, 한국어 요약, 이벤트 레이더, PDF판 — 으로 바로 이동하세요.",
      "Built daily in Seoul from public charts, filings, and announcements — not recycled rumors.": "서울에서 매일 공개 차트·공시·발표 자료로 직접 만듭니다 — 재활용된 소문이 아닙니다.",
      "Free PDF": "무료 PDF",
      "Download the 4-page brief": "4쪽 요약본 내려받기",
      "— the ten numbers behind the book, with their sources, in one read.": "— 책의 바탕이 된 숫자 열 가지와 출처를 한 번에 읽습니다.",
      "Download ↓": "내려받기 ↓",
      "Free newsletter": "무료 뉴스레터",
      "K-POP INC. DAILY in your inbox": "K-POP INC. DAILY를 메일함으로",
      "— subscribe free; a new issue lands every morning at 8:30 AM KST.": "— 무료 구독, 매일 아침 8:30 KST에 새 호가 도착합니다.",
      "Subscribe ↗": "구독 ↗",
      "Get K-POP INC. DAILY in your inbox every morning at 8:30 AM KST — free.": "매일 아침 8:30 KST, K-POP INC. DAILY를 메일함에서 무료로 받아보세요.",
      "Includes insights from": "다음 책의 인사이트 포함:",
      "Enter your email to subscribe — Manage / unsubscribe anytime. Every email includes an unsubscribe link.": "이메일을 입력해 구독하세요 — 수신 관리·해지는 언제든 가능하며, 모든 메일에 해지 링크가 있습니다.",
      "Or subscribe on Substack ↗": "또는 Substack에서 구독 ↗",
      "Read story": "기사 읽기",
      "All Dispatches": "전체 디스패치",
      "Culture & Policy": "문화 & 정책",
      "Charts & Industry": "차트 & 산업",
      "Events & Culture": "이벤트 & 문화",
      "SEOUL · GLOBAL EDITION": "서울 · 글로벌 에디션",
      "2027 Updated Edition": "2027 개정판",
      ", 148 pages on how Korea turned pop into diplomatic and economic gravity, from BoA's 2001 Oricon debut to the 2026 stadium economy. Kindle $4.99 · Paperback $9.99 · ★ 5.0.": ", 148쪽 — 보아의 2001년 오리콘 데뷔부터 2026년 스타디움 경제까지, 한국이 팝을 외교적·경제적 중력으로 바꾼 이야기. Kindle $4.99 · 페이퍼백 $9.99 · ★ 5.0.",
      "Read on Amazon Kindle ↗": "아마존 킨들에서 읽기 ↗",
      "Read on Kindle ↗": "킨들에서 읽기 ↗",
      "NEXT DISPATCH: TOMORROW 8:30 AM KST": "다음 호: 내일 오전 8:30 KST",
      "FOLLOW": "팔로우",
      "KINDLE BOOK: SOFT POWER CASE STUDY : K-POP INC. ↗": "킨들 도서: SOFT POWER CASE STUDY : K-POP INC. ↗",
      "Featured Book · Amazon Kindle & Paperback · 2027 Updated Edition · ★ 5.0": "추천 도서 · 아마존 킨들 & 페이퍼백 · 2027 개정판 · ★ 5.0",
      "Featured Book · 2027 Updated Edition · ★ 5.0": "추천 도서 · 2027 개정판 · ★ 5.0",
      "Also on the Wire": "와이어의 다른 소식",
      "EVENTS & CULTURE RADAR · DOMESTIC & GLOBAL": "이벤트 & 컬처 레이더 · 국내·해외",
      "Also on kpop-inc-daily.vercel.app:": "kpop-inc-daily.vercel.app의 다른 코너:",
      "Global Calendar · Dec 2026 – Jun 2027": "글로벌 캘린더 · 2026년 12월 – 2027년 6월",
      "The whole calendar,": "전체 캘린더를,",
      "one screen": "한 화면에",
      "K-pop comebacks, world tours, fan meetings, festivals, awards and K-culture expos across": "K-POP 컴백, 월드투어, 팬미팅, 페스티벌, 시상식, K-컬처 박람회를",
      "Korea, Japan, Asia-Pacific, the Americas and Europe": "한국·일본·아시아·태평양·미주·유럽",
      "dated entries, each with a source. Pick a day in the Calendar view — or flip to the List view for big dates, big titles and a mini calendar that jumps to the day.": "개의 날짜별 일정으로, 모든 항목에 출처가 있습니다. 캘린더 보기에서 날짜를 고르거나, 리스트 보기로 전환해 큰 날짜·큰 제목과 날짜로 바로 이동하는 미니 캘린더를 보세요.",
      "Region": "지역",
      "All Regions": "전체 지역",
      "Korea": "한국",
      "North America": "북미",
      "Europe": "유럽",
      "Japan / Asia": "일본 / 아시아",
      "Global / Online": "글로벌 / 온라인",
      "Category": "분류",
      "All Kinds": "전체 분류",
      "Tour / Concert": "투어 / 콘서트",
      "Comeback / Release": "컴백 / 발매",
      "K-Culture / Expo": "K-컬처 / 박람회",
      "Awards / Festival": "시상식 / 페스티벌",
      "List": "리스트",
      "Sun": "일",
      "Mon": "월",
      "Tue": "화",
      "Wed": "수",
      "Thu": "목",
      "Fri": "금",
      "Sat": "토",
      "Comeback": "컴백",
      "K-Culture": "K-컬처",
      "Americas": "미주",
      "North America = 미주(중남미 포함) · Japan / Asia = 아시아·오세아니아": "북미 = 미주(중남미 포함) · 일본 / 아시아 = 아시아·오세아니아",
      "Selected day": "선택한 날짜",
      "Mini calendar": "미니 캘린더",
      "Sources.": "출처.",
      "Dates and venues were checked against each event's announcement as compiled by": "날짜와 장소는 각 행사의 발표를 정리한",
      "(kpopcal.com, month pages for Dec 2026 – Mar 2027),": "(kpopcal.com, 2026년 12월–2027년 3월 월별 페이지),",
      "Weverse notices": "위버스 공지",
      "Golden Disc Awards coverage": "골든디스크어워즈 보도",
      "Korea Expo": "코리아 엑스포",
      "K-Culture Insider's 2027 tour desk": "K-Culture Insider 2027 투어 데스크",
      "and the primary sources linked inside Issue #22. Schedules change: re-check the artist or promoter before booking travel. Times are local to each city unless marked KST.": "그리고 제22호에 링크된 1차 출처입니다. 일정은 바뀔 수 있으니 예약 전에 아티스트나 주최 측에서 다시 확인하세요. 시간은 KST로 표시된 경우를 제외하면 각 도시 현지 시간입니다.",
      "Scan · Read on your phone": "스캔해서 폰에서 읽기",
      "Date": "날짜",
      "Where": "장소"
    },
    "ja": {
      "Live Visual Edition": "ライブ・ビジュアル版",
      "Open Live Visual Magazine": "ライブ版マガジンを開く",
      "Live Edition": "ライブ版",
      "Feed": "フィード",
      "Share": "シェア",
      "· Copy link": "・リンクをコピー",
      "For You": "おすすめ",
      "(Feed)": "（フィード）",
      "Issues": "バックナンバー",
      "(Archive)": "（アーカイブ）",
      "Releases": "リリース",
      "Charts": "チャート",
      "Ledger": "台帳",
      "Calendar": "カレンダー",
      "Subscribe free ↗": "無料購読 ↗",
      "The Book ↗": "書籍 ↗",
      "Read Full Story": "全文を読む",
      "In this issue": "この号の内容",
      "From the book · Kindle": "書籍 · Kindle",
      "Like": "いいね",
      "Liked": "いいね済み",
      "Save": "保存",
      "Saved": "保存済み",
      "Book": "書籍",
      "COVER STORY · THE YEAR-END STAGE": "カバーストーリー・年末の舞台",
      "The Newest Faces on Japan's Oldest Stage": "日本最古の舞台に立つ、最も新しい顔たち",
      "Tonight TBS airs the 68th Japan Record Awards — launched in 1959, four and a half hours live from Tokyo. The winners were named in November, and three K-pop acts are already on the list: ILLIT, the first K-pop group to win three years running; &TEAM, in its second straight year; and CORTIS, the fastest Special International Music Award winner the category has had. Only the grand prize and Best New Artist are still open on the night. In Korean, a night like this is a 시상식 (si-sang-sik) — an awards ceremony.": "今夜、TBSが第68回日本レコード大賞を生中継します — 1959年に始まり、東京から4時間半の生放送。受賞者は11月に発表され、すでにK-POPの3組が名を連ねています。3年連続受賞でK-POPグループ初のILLIT、2年連続の&TEAM、そして同部門史上最速で特別国際音楽賞に選ばれたCORTIS。大賞と最優秀新人賞だけが今夜決まります。韓国語でこうした夜を「시상식（si-sang-sik）」— 授賞式と呼びます。",
      "Tonight TBS airs the 68th Japan Record Awards — launched in 1959, four and a half hours live from Tokyo. The winners were named in November, and three K-pop acts are already on the list: ILL…": "今夜、TBSが第68回日本レコード大賞を生中継します — 1959年に始まり、東京から4時間半の生放送。受賞者は11月に発表され、すでにK-POPの3組が名を連ねています：ILL…",
      "68th": "第68回",
      "3 yrs": "3年",
      "1y 3m": "1年3か月",
      "Japan Record Awards — TBS live tonight, 17:30–22:00 JST, from the New National Theatre, Tokyo": "日本レコード大賞 — 今夜TBSが生中継、17:30–22:00 JST、東京・新国立劇場",
      "ILLIT at the awards: Best New Artist 2024, Excellent Work 2025 and 2026 — a first for a K-pop group": "ILLITの受賞歴：2024年最優秀新人賞、2025・2026年優秀作品賞 — K-POPグループ初",
      "CORTIS from debut to the Special International Music Award — the category's fastest winner": "CORTIS、デビューから特別国際音楽賞まで — 同部門史上最速",
      "30 December 2026": "2026年12月30日",
      "Sixty Thousand, and a Birthday Crown": "6万人と、誕生日の王冠",
      "Seventy-Seven Days, and a Grand Prize": "77日と、大賞",
      "December 2026 – July 2027 K-Pop & Korean Culture Calendar": "2026年12月 – 2027年7月 K-POP・韓国文化カレンダー",
      "COVER STORY · THE FIRST MORNING": "カバーストーリー・新年の朝",
      "Twenty Shows Left": "残り20公演",
      "At midnight on Jan 1 BTS posted a New Year video to its YouTube channel — all seven in one frame — and looked back on the year of \"ARIRANG.\" Its title track \"SWIM\" and the album topped the Billboard 200 and the Hot 100 at once, and the tour became the first Korean act's to finish No. 1 on both Billboard's and Pollstar's year-end rankings. It resumes Feb 10 in Melbourne. Of 97 shows in 35 cities, 20 are still to come, all in 2027: Sydney, Hong Kong, Bulacan, Sapporo and seven nights at Tokyo's National Stadium through Apr 28. In Korean, a New Year's greeting is 새해 인사 (sae-hae in-sa).": "1月1日0時、BTSが公式YouTubeに新年の挨拶映像を公開しました — 7人がひとつの画面に並び、「ARIRANG」の一年を振り返りました。タイトル曲「SWIM」とアルバムはビルボード200とHot 100を同時に制し、ツアーはビルボードとポールスターの年末ランキングで韓国アーティスト初の1位に。ツアーは2月10日のメルボルンから再開します。35都市97公演のうち20公演が2027年に残っています — シドニー、香港、ブラカン、札幌、そして4月28日までの東京・国立競技場7公演。韓国語で新年の挨拶は「새해 인사（sae-hae in-sa）」と言います。",
      "At midnight on Jan 1 BTS posted a New Year video to its YouTube channel — all seven in one frame — and looked back on the year of \"ARIRANG.\" Its title track \"SWIM\" and the album topped the B…": "1月1日0時、BTSが公式YouTubeに新年の挨拶映像を公開しました — 7人がひとつの画面に並び、「ARIRANG」の一年を振り返りました。タイトル曲「SWIM」とアルバムはビルボ…",
      "20": "20",
      "Shows still to come on the ARIRANG world tour — 97 shows in 35 cities, every remaining date in 2027": "ARIRANGワールドツアーに残る公演 — 35都市97公演のうち残りはすべて2027年",
      "40 wks": "40週",
      "Weeks \"ARIRANG\" has spent on the Billboard 200 — No. 82 on the chart dated Jan 2, 2027": "\"ARIRANG\"がビルボード200に載った週数 — 2027年1月2日付チャートで82位",
      "Feb 10": "2月10日",
      "Where the tour resumes: Marvel Stadium, Melbourne (Feb 10, 12, 13), then Sydney on Feb 20–21": "ツアー再開地：メルボルン・マーブル・スタジアム（2/10・12・13）、続いてシドニー（2/20〜21）",
      "1 January 2027": "2027年1月1日",
      "Three Years Running, and One K-Pop Act on the Bill": "3年連続、そして出演者で唯一のK-POP",
      "The Sweep, and the Thirty Years": "独占、そして30年",
      "COVER STORY · THE FIRST DOME": "カバーストーリー・新年最初のドーム",
      "The First Dome of the Year": "今年最初のドーム",
      "Stray Kids opened 2027 at Gocheok Sky Dome on Jan 1 — 31 songs in a little over three hours, two live debuts and a double encore — and close the two-night stand tonight at 5 p.m. KST, streamed live on Coupang Play in Korea and on Mnet Plus abroad. The same day, \"STEP OUT 2027\" promised three albums this year: Lee Know's solo \"KNOW\" on Jan 19, a unit album and a full-group album. In Korean, an encore is 앙코르 (ang-ko-reu).": "Stray Kidsが1月1日、高尺スカイドームで2027年を開けました — 3時間余りのステージに31曲、2曲の初披露とダブルアンコール — そして今夜5時（KST）に2日間公演の最終公演を残しています。韓国はCoupang Play、海外はMnet Plusで生配信。同じ日、「STEP OUT 2027」は今年のアルバム3作を予告しました。リノの初ソロ「KNOW」（1月19日）、ユニット盤、グループ盤です。韓国語でアンコールは「앙코르（ang-ko-reu）」と言います。",
      "Stray Kids opened 2027 at Gocheok Sky Dome on Jan 1 — 31 songs in a little over three hours, two live debuts and a double encore — and close the two-night stand tonight at 5 p.m. KST, stream…": "Stray Kidsが1月1日、高尺スカイドームで2027年を開けました — 3時間余りのステージに31曲、2曲の初披露とダブルアンコール — そして今夜5時（KST）に2日間公演の最終公演を残しています。韓国はCoupang Play、海…",
      "31": "31",
      "Songs on night 1 at Gocheok Sky Dome — 23 in the main set and 8 across two encores, 18:00–21:04 KST": "高尺スカイドーム初日の曲数 — 本編23曲＋アンコール2回8曲、18:00〜21:04 KST",
      "5 PM": "午後5時",
      "Tonight's second and final Seoul show — 17:00 KST, live on Coupang Play in Korea and Mnet Plus abroad": "今夜のソウル最終公演 — 17:00 KST、韓国はCoupang Play、海外はMnet Plusで生配信",
      "3 albums": "3作",
      "Promised for 2027 in \"STEP OUT 2027\" — Lee Know's \"KNOW\" (Jan 19), a unit album and a full-group album": "\"STEP OUT 2027\"が予告した2027年の作品 — リノ\"KNOW\"（1月19日）、ユニット盤、グループ盤",
      "2 January 2027": "2027年1月2日",
      "4.83 Million Seats, 466 Million Posts": "483万席、4億6,600万投稿",
      "The Rulebook Is Ready for Monday": "月曜日に間に合ったルールブック",
      "COVER STORY · THE CONTRACT": "カバーストーリー・契約",
      "Twelve Became Six": "12人から6人へ",
      "On Wednesday SM Entertainment said its exclusive contracts with Chen, Baekhyun and Xiumin — and the agreement of June 18, 2023 — expire on Jan 7, 2027. From Jan 8 the three are no longer EXO members, and the licence to the name EXO and the unit EXO-CBX ends with them. The group that debuted with twelve in 2012 starts the new year with six: Suho, Chanyeol, D.O., Kai, Sehun and Lay. In Korean, a member leaving the group is 탈퇴 (tal-toe) — an exit.": "SMエンターテインメントは、チェン・ベクヒョン・シウミンとの専属契約および2023年6月18日付の合意が2027年1月7日に満了すると発表しました。1月8日から3人はEXOのメンバーではなくなり、EXOとユニットEXO-CBXの名前を使う権利も契約とともに終わります。2012年に12人でデビューしたグループは、スホ・チャンヨル・D.O.・カイ・セフン・レイの6人で新年を迎えます。韓国語でメンバーがグループを離れることを탈퇴（tal-toe）— exitと呼びます。",
      "On Wednesday SM Entertainment said its exclusive contracts with Chen, Baekhyun and Xiumin — and the agreement of June 18, 2023 — expire on Jan 7, 2027. From Jan 8 the three are no longer EXO…": "SMエンターテインメントは、チェン・ベクヒョン・シウミンとの専属契約および2023年6月18日付の合意が2027年1月7日に満了すると発表しました。1月8日から3人はEXOのメンバーではなく…",
      "12 → 6": "12 → 6",
      "EXO's members at its April 2012 debut, and the six who remain from Jan 8, 2027": "2012年4月のデビュー当時は12人、2027年1月8日から残るのは6人",
      "Jan 7": "1月7日",
      "The date the three exclusive contracts and the June 18, 2023 agreement expire": "3人の専属契約と2023年6月18日付の合意が満了する日",
      "Since the June 2023 contract dispute — settled, then litigated, and never rejoined": "2023年6月の契約紛争から — 合意、訴訟、そして結局復帰はなく",
      "31 December 2026": "2026年12月31日",
      "Four Channels, One Midnight": "4つのチャンネル、ひとつの真夜中",
      "The 22nd, and the 2nd": "22回目と、2回目",
      "THE BOOK": "書籍",
      "2027 UPDATED EDITION · 148 PAGES": "2027年改訂版・148ページ",
      "SOFT POWER CASE STUDY": "ソフトパワー・ケーススタディ",
      "From BoA's 2001 Oricon debut and Psy's viral tipping point to BTS & BLACKPINK's stadium diplomacy and the 2026 export machine — how a small nation turned pop music into diplomatic and economic gravity. By Levenspiel ESP.": "BoAの2001年オリコンデビューとPSYのバイラルな転換点から、BTS・BLACKPINKのスタジアム外交、2026年の輸出マシンまで — 小さな国がポップ音楽を外交的・経済的な重力に変えた方法。Levenspiel ESP著。",
      "Pages": "ページ",
      "Where it starts": "始まり",
      "Where it lands": "到達点",
      "Read on Amazon Kindle": "Amazon Kindleで読む",
      "Free 4-Page Brief (PDF) ↓": "無料4ページ要約（PDF）↓",
      "loops to issue #01": "第1号にループ",
      "Also in this feed": "このフィードの他の記事",
      "Each calendar entry links to the announcement it came from.": "カレンダーの各予定には発表元へのリンクがあります。",
      "Free web edition": "無料ウェブ版",
      "Free brief · 4-page PDF": "無料要約・4ページPDF",
      "Follow": "フォロー",
      "Every issue,": "すべての号を、",
      "in full": "完全収録",
      "Twenty-two daily editions. Open any issue to read the cover story in the drawer, or jump into the full editorial layout — dispatches, Korean briefs, the events radar and the PDF edition — below.": "毎日発行した22号。どの号でも開いてカバーストーリーをドロワーで読むか、下の完全なエディトリアルレイアウト — ディスパッチ、韓国語の要点、イベントレーダー、PDF版 — へすぐ移動できます。",
      "Built daily in Seoul from public charts, filings, and announcements — not recycled rumors.": "ソウルで毎日、公開チャート・開示・発表をもとに作成 — 使い回しのうわさ話ではありません。",
      "Free PDF": "無料PDF",
      "Download the 4-page brief": "4ページ要約をダウンロード",
      "— the ten numbers behind the book, with their sources, in one read.": "— 書籍の背景にある10の数字と出典を一度に読めます。",
      "Download ↓": "ダウンロード ↓",
      "Free newsletter": "無料ニュースレター",
      "K-POP INC. DAILY in your inbox": "K-POP INC. DAILYをメールボックスに",
      "— subscribe free; a new issue lands every morning at 8:30 AM KST.": "— 無料購読。毎朝8:30 KSTに新しい号が届きます。",
      "Subscribe ↗": "購読 ↗",
      "Get K-POP INC. DAILY in your inbox every morning at 8:30 AM KST — free.": "毎朝8:30 KST、K-POP INC. DAILYをメールで無料購読。",
      "Includes insights from": "次の書籍のインサイトを含む：",
      "Enter your email to subscribe — Manage / unsubscribe anytime. Every email includes an unsubscribe link.": "メールアドレスを入力して購読 — 配信管理・解除はいつでも可能で、すべてのメールに解除リンクがあります。",
      "Or subscribe on Substack ↗": "またはSubstackで購読 ↗",
      "Read story": "記事を読む",
      "All Dispatches": "すべてのディスパッチ",
      "Culture & Policy": "文化・政策",
      "Charts & Industry": "チャート・産業",
      "Events & Culture": "イベント・文化",
      "SEOUL · GLOBAL EDITION": "ソウル・グローバル版",
      "2027 Updated Edition": "2027年改訂版",
      ", 148 pages on how Korea turned pop into diplomatic and economic gravity, from BoA's 2001 Oricon debut to the 2026 stadium economy. Kindle $4.99 · Paperback $9.99 · ★ 5.0.": "、148ページ — BoAの2001年オリコンデビューから2026年のスタジアム経済まで、韓国がポップを外交的・経済的な重力に変えた物語。Kindle $4.99・ペーパーバック $9.99・★ 5.0。",
      "Read on Amazon Kindle ↗": "Amazon Kindleで読む ↗",
      "Read on Kindle ↗": "Kindleで読む ↗",
      "NEXT DISPATCH: TOMORROW 8:30 AM KST": "次の配信：明日 8:30 KST",
      "FOLLOW": "フォロー",
      "KINDLE BOOK: SOFT POWER CASE STUDY : K-POP INC. ↗": "Kindle書籍：SOFT POWER CASE STUDY : K-POP INC. ↗",
      "Featured Book · Amazon Kindle & Paperback · 2027 Updated Edition · ★ 5.0": "注目の書籍・Amazon Kindle＆ペーパーバック・2027年改訂版・★ 5.0",
      "Featured Book · 2027 Updated Edition · ★ 5.0": "注目の書籍・2027年改訂版・★ 5.0",
      "Also on the Wire": "ワイヤーの他のニュース",
      "EVENTS & CULTURE RADAR · DOMESTIC & GLOBAL": "イベント＆カルチャーレーダー・国内・海外",
      "Also on kpop-inc-daily.vercel.app:": "kpop-inc-daily.vercel.appの他のコーナー：",
      "Amazon Kindle에서 보기 ↗": "Amazon Kindleで見る ↗",
      "Global Calendar · Dec 2026 – Jun 2027": "グローバルカレンダー・2026年12月 – 2027年6月",
      "The whole calendar,": "カレンダー全体を、",
      "one screen": "一枚の画面に",
      "K-pop comebacks, world tours, fan meetings, festivals, awards and K-culture expos across": "K-POPのカムバック、ワールドツアー、ファンミーティング、フェスティバル、授賞式、Kカルチャー博覧会を",
      "Korea, Japan, Asia-Pacific, the Americas and Europe": "韓国・日本・アジア太平洋・南北アメリカ・ヨーロッパ",
      "dated entries, each with a source. Pick a day in the Calendar view — or flip to the List view for big dates, big titles and a mini calendar that jumps to the day.": "件の日付付き予定として、すべて出典付きで収録しています。カレンダー表示で日付を選ぶか、リスト表示に切り替えて、大きな日付と見出し、日付へすぐ移動できるミニカレンダーをご覧ください。",
      "Region": "地域",
      "All Regions": "すべての地域",
      "Korea": "韓国",
      "North America": "北米",
      "Europe": "ヨーロッパ",
      "Japan / Asia": "日本 / アジア",
      "Global / Online": "グローバル / オンライン",
      "Category": "カテゴリー",
      "All Kinds": "すべて",
      "Tour / Concert": "ツアー / コンサート",
      "Comeback / Release": "カムバック / リリース",
      "K-Culture / Expo": "Kカルチャー / 博覧会",
      "Awards / Festival": "授賞式 / フェスティバル",
      "List": "リスト",
      "Sun": "日",
      "Mon": "月",
      "Tue": "火",
      "Wed": "水",
      "Thu": "木",
      "Fri": "金",
      "Sat": "土",
      "Comeback": "カムバック",
      "K-Culture": "Kカルチャー",
      "Americas": "アメリカ大陸",
      "North America = 미주(중남미 포함) · Japan / Asia = 아시아·오세아니아": "北米 = 米州（中南米含む）・日本 / アジア = アジア・オセアニア",
      "Selected day": "選択した日付",
      "날짜를 선택하면 그날의 일정이 나옵니다.": "日付を選ぶと、その日の予定が表示されます。",
      "Mini calendar": "ミニカレンダー",
      "날짜를 누르면 그날의 일정으로 목록이 이동합니다.": "日付を押すと、その日の予定へリストが移動します。",
      "Sources.": "出典。",
      "Dates and venues were checked against each event's announcement as compiled by": "日付と会場は、各イベントの発表をもとにまとめた",
      "(kpopcal.com, month pages for Dec 2026 – Mar 2027),": "（kpopcal.com、2026年12月〜2027年3月の月別ページ）、",
      "Weverse notices": "Weverseのお知らせ",
      "Golden Disc Awards coverage": "ゴールデンディスクアワード報道",
      "Korea Expo": "Korea Expo",
      "K-Culture Insider's 2027 tour desk": "K-Culture Insider 2027ツアーデスク",
      "and the primary sources linked inside Issue #22. Schedules change: re-check the artist or promoter before booking travel. Times are local to each city unless marked KST.": "および第22号内にリンクされた一次情報をもとに確認しています。日程は変更されることがあるため、予約前にアーティストまたは主催者の案内を再確認してください。時刻はKSTの記載がない限り各都市の現地時間です。",
      "Scan · Read on your phone": "スキャンしてスマホで読む",
      "휴대폰 카메라로 QR을 스캔하면 이 매거진이 그대로 열립니다 — 매일 08:30 KST 새 호.": "スマホのカメラでQRをスキャンすると、このマガジンがそのまま開きます — 毎日08:30 KSTに新しい号。",
      "Date": "日付",
      "Where": "場所",
      "전체 레이아웃에서 보기 →": "レイアウト全体で見る →",
      "PDF 다운로드 ↗": "PDFをダウンロード ↗",
      "닫기": "閉じる",
      "캘린더에 저장 (.ics)": "カレンダーに保存 (.ics)",
      "출처 열기 ↗": "出典を開く ↗",
      "이 날짜에는 걸린 일정이 없어요. 점이 찍힌 날짜를 눌러 보세요 — 컴백·투어·전시·시상식이 지역별로 표시됩니다.": "この日付に予定はありません。点の付いた日付を押してみてください — カムバック・ツアー・展示・授賞式が地域別に表示されます。",
      "조건에 맞는 일정이 없습니다. 필터를 바꿔 보세요.": "条件に合う予定がありません。フィルターを変えてみてください。",
      "클립보드에 복사되었어요!": "クリップボードにコピーしました！",
      "좋아요로 저장했어요": "いいねに保存しました",
      "좋아요를 취소했어요": "いいねを取り消しました",
      "이 이슈를 보관했어요": "この号を保存しました",
      "보관을 해제했어요": "保存を解除しました",
      "자동 스와이프를 다시 시작했어요": "自動スワイプを再開しました",
      "자동 스와이프를 멈췄어요": "自動スワイプを停止しました",
      "링크를 복사했어요 — 북마크해 두세요": "リンクをコピーしました — ブックマークしておいてください",
      "이 날짜에는 표시할 일정이 없어요": "この日付に表示する予定はありません",
      "캘린더 파일을 만들었어요": "カレンダーファイルを作成しました"
    }
  };

  var RULES = {
    ko: [
    [new RegExp("^\u00b7 (\\d+) events?$"), function(m){ return "· 일정 " + m[1] + "개"; }],
    [new RegExp("^(\\d+) events?$"), function(m){ return "일정 " + m[1] + "개"; }],
    [new RegExp("^\u00b7 \uc77c\uc815 \uc5c6\uc74c$"), function(m){ return "· 일정 없음"; }],
    [new RegExp("^(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday) \u00b7 (.+)$"), function(m){ return WDK[m[1]] + " · " + m[2]; }],
    [new RegExp("^(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC) (\\d{1,2}) \u2013 (JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC) (\\d{1,2}), (\\d{4})$"), function(m){ return m[5] + "년 " + SNUM[m[1]] + "월 " + Number(m[2]) + "일 – " + SNUM[m[3]] + "월 " + Number(m[4]) + "일"; }],
    [new RegExp("^(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC) (\\d{1,2})\u2013(\\d{1,2}), (\\d{4})$"), function(m){ return m[4] + "년 " + SNUM[m[1]] + "월 " + Number(m[2]) + "–" + Number(m[3]) + "일"; }],
    [new RegExp("^\u2013 (JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC) (\\d{1,2})$"), function(m){ return "– " + SNUM[m[1]] + "월 " + Number(m[2]) + "일"; }],
    [new RegExp("^(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)$"), function(m){ return SNUM[m[1]] + "월"; }],
    [new RegExp("^(January|February|March|April|May|June|July|August|September|October|November|December) (\\d{4})$"), function(m){ return m[2] + "년 " + MNUM[m[1]] + "월"; }],
    [new RegExp("^(January|February|March|April|May|June|July|August|September|October|November|December) (\\d{1,2}), (\\d{4})$"), function(m){ return m[3] + "년 " + MNUM[m[1]] + "월 " + Number(m[2]) + "일"; }],
    [new RegExp("^(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC) (\\d{1,2}), (\\d{4})$"), function(m){ return m[3] + "년 " + SNUM[m[1]] + "월 " + Number(m[2]) + "일"; }],
    [new RegExp("^ISSUE #(\\d+) \u00b7 (JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC) (\\d{1,2}), (\\d{4}) \u00b7 (.+)$"), function(m){ return "제" + m[1] + "호 · " + m[4] + "년 " + SNUM[m[2]] + "월 " + Number(m[3]) + "일 · " + m[5]; }],
    [new RegExp("^ISSUE #(\\d+) \u00b7 COVER STORY \u00b7 (.+)$"), function(m){ return "제" + m[1] + "호 · 커버 스토리 · " + m[2]; }],
    [new RegExp("^VOL\\. 01 \u00b7 ISSUE #(\\d+) \u00b7 (JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC) (\\d{1,2}), (\\d{4})$"), function(m){ return "VOL. 01 · 제" + m[1] + "호 · " + m[4] + "년 " + SNUM[m[2]] + "월 " + Number(m[3]) + "일"; }],
    [new RegExp("^\u00b7 ASIN ([A-Z0-9]+) \u00b7 K-POP INC\\. DAILY \u00b7 ISSUE #(\\d+)$"), function(m){ return "· ASIN " + m[1] + " · K-POP INC. DAILY · 제" + m[2] + "호"; }],
    [new RegExp("^DISPATCH #(\\d+) \u00b7 (.+)$"), function(m){ return "디스패치 #" + m[1] + " · " + m[2]; }],
    [new RegExp("^THE WIRE \u00b7 (JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC) (\\d{1,2}), (\\d{4})$"), function(m){ return "와이어 · " + m[3] + "년 " + SNUM[m[1]] + "월 " + Number(m[2]) + "일"; }],
    [new RegExp("^Inside the Book \u00b7 Daily Excerpt #(\\d+)$"), function(m){ return "책 속 한 대목 · 오늘의 발췌 #" + m[1]; }],
    [new RegExp("^PUBLISHED (JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC) (\\d{1,2}), (\\d{4})$"), function(m){ return "발행 " + m[3] + "년 " + SNUM[m[1]] + "월 " + Number(m[2]) + "일"; }],
    [new RegExp("^(\\d+) MIN READ$"), function(m){ return m[1] + "분 읽기"; }],
    [new RegExp("^swipe \u00b7 (\\d+)/(\\d+)$"), function(m){ return "스와이프 · " + m[1] + "/" + m[2]; }],
    [new RegExp("^Daily issues \u00b7 (.+)$"), function(m){ return "매일 발행 · " + m[1]; }],
    [new RegExp("^Every issue from #01 to #(\\d+) is kept in the archive, in its original full layout\\.$"), function(m){ return "1호부터 " + Number(m[1]) + "호까지 모든 호가 원래의 전체 레이아웃 그대로 아카이브에 보관됩니다."; }],
    [new RegExp("^The global calendar holds (\\d+) dated K-pop and K-culture events through June 2027\\.$"), function(m){ return "글로벌 캘린더에는 2027년 6월까지 " + m[1] + "개의 날짜별 K-POP·K-컬처 일정이 있습니다."; }],
    [new RegExp("^Archive \u00b7 Issue #01 \u2013 #(\\d+) \u00b7 (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\\d+) \u2013 (\\d+), (\\d{4})$"), function(m){ return "아카이브 · 1호 – " + Number(m[1]) + "호 · " + m[5] + "년 " + MON3[m[2]] + "월 " + Number(m[3]) + "–" + Number(m[4]) + "일"; }],
    [new RegExp("^Archive \u00b7 Issue #01 \u2013 #(\\d+) \u00b7 (.+)$"), function(m){ return "아카이브 · 1호 – " + Number(m[1]) + "호 · " + m[2]; }],
    [new RegExp("^\ud83d\udcc4 Download PDF Edition \\((\\d{4}-\\d{2}-\\d{2})\\)$"), function(m){ return "📄 PDF판 내려받기 (" + m[1] + ")"; }],
    [new RegExp("^The story behind Issue #(\\d+):$"), function(m){ return "제" + m[1] + "호의 배경 이야기:"; }],
    [new RegExp("^(.+) \u00b7 (Korea|Japan / Asia|Americas|Europe|Global / Online)$"), function(m){ return m[1] + " · " + ({"Korea":"한국","Japan / Asia":"일본 / 아시아","Americas":"미주","Europe":"유럽","Global / Online":"글로벌 / 온라인"})[m[2]]; }]
    ],
    ja: [
    [new RegExp("^\u00b7 (\\d+) events?$"), function(m){ return "・" + m[1] + "件"; }],
    [new RegExp("^(\\d+) events?$"), function(m){ return m[1] + "件"; }],
    [new RegExp("^(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday) \u00b7 (\\d+)\uac1c \uc77c\uc815$"), function(m){ return WDJ[m[1]] + "・" + m[2] + "件"; }],
    [new RegExp("^(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday) \u00b7 \uc77c\uc815 \uc5c6\uc74c$"), function(m){ return WDJ[m[1]] + "・予定なし"; }],
    [new RegExp("^(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC) (\\d{1,2}) \u2013 (JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC) (\\d{1,2}), (\\d{4})$"), function(m){ return m[5] + "年" + SNUM[m[1]] + "月" + Number(m[2]) + "日 – " + SNUM[m[3]] + "月" + Number(m[4]) + "日"; }],
    [new RegExp("^(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC) (\\d{1,2})\u2013(\\d{1,2}), (\\d{4})$"), function(m){ return m[4] + "年" + SNUM[m[1]] + "月" + Number(m[2]) + "–" + Number(m[3]) + "日"; }],
    [new RegExp("^\u2013 (JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC) (\\d{1,2})$"), function(m){ return "– " + SNUM[m[1]] + "月" + Number(m[2]) + "日"; }],
    [new RegExp("^(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)$"), function(m){ return SNUM[m[1]] + "月"; }],
    [new RegExp("^(January|February|March|April|May|June|July|August|September|October|November|December) (\\d{4})$"), function(m){ return m[2] + "年" + MNUM[m[1]] + "月"; }],
    [new RegExp("^(January|February|March|April|May|June|July|August|September|October|November|December) (\\d{1,2}), (\\d{4})$"), function(m){ return m[3] + "年" + MNUM[m[1]] + "月" + Number(m[2]) + "日"; }],
    [new RegExp("^(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC) (\\d{1,2}), (\\d{4})$"), function(m){ return m[3] + "年" + SNUM[m[1]] + "月" + Number(m[2]) + "日"; }],
    [new RegExp("^ISSUE #(\\d+) \u00b7 (JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC) (\\d{1,2}), (\\d{4}) \u00b7 (.+)$"), function(m){ return "第" + m[1] + "号・" + m[4] + "年" + SNUM[m[2]] + "月" + Number(m[3]) + "日・" + m[5]; }],
    [new RegExp("^ISSUE #(\\d+) \u00b7 COVER STORY \u00b7 (.+)$"), function(m){ return "第" + m[1] + "号・カバーストーリー・" + m[2]; }],
    [new RegExp("^VOL\\. 01 \u00b7 ISSUE #(\\d+) \u00b7 (JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC) (\\d{1,2}), (\\d{4})$"), function(m){ return "VOL. 01・第" + m[1] + "号・" + m[4] + "年" + SNUM[m[2]] + "月" + Number(m[3]) + "日"; }],
    [new RegExp("^\u00b7 ASIN ([A-Z0-9]+) \u00b7 K-POP INC\\. DAILY \u00b7 ISSUE #(\\d+)$"), function(m){ return "・ASIN " + m[1] + "・K-POP INC. DAILY・第" + m[2] + "号"; }],
    [new RegExp("^DISPATCH #(\\d+) \u00b7 (.+)$"), function(m){ return "ディスパッチ #" + m[1] + "・" + m[2]; }],
    [new RegExp("^THE WIRE \u00b7 (JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC) (\\d{1,2}), (\\d{4})$"), function(m){ return "ワイヤー・" + m[3] + "年" + SNUM[m[1]] + "月" + Number(m[2]) + "日"; }],
    [new RegExp("^Inside the Book \u00b7 Daily Excerpt #(\\d+)$"), function(m){ return "書籍の一節・今日の抜粋 #" + m[1]; }],
    [new RegExp("^PUBLISHED (JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC) (\\d{1,2}), (\\d{4})$"), function(m){ return "公開 " + m[3] + "年" + SNUM[m[1]] + "月" + Number(m[2]) + "日"; }],
    [new RegExp("^(\\d+) MIN READ$"), function(m){ return m[1] + "分で読了"; }],
    [new RegExp("^swipe \u00b7 (\\d+)/(\\d+)$"), function(m){ return "スワイプ · " + m[1] + "/" + m[2]; }],
    [new RegExp("^Daily issues \u00b7 (.+)$"), function(m){ return "毎日発行・" + m[1]; }],
    [new RegExp("^Every issue from #01 to #(\\d+) is kept in the archive, in its original full layout\\.$"), function(m){ return "第1号から第" + Number(m[1]) + "号まで、すべての号が元のレイアウトのままアーカイブに保存されています。"; }],
    [new RegExp("^The global calendar holds (\\d+) dated K-pop and K-culture events through June 2027\\.$"), function(m){ return "グローバルカレンダーには2027年6月まで" + m[1] + "件の日付付きK-POP・Kカルチャー予定があります。"; }],
    [new RegExp("^Archive \u00b7 Issue #01 \u2013 #(\\d+) \u00b7 (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\\d+) \u2013 (\\d+), (\\d{4})$"), function(m){ return "アーカイブ・第1号 – 第" + Number(m[1]) + "号・" + m[5] + "年" + MON3[m[2]] + "月" + Number(m[3]) + "–" + Number(m[4]) + "日"; }],
    [new RegExp("^Archive \u00b7 Issue #01 \u2013 #(\\d+) \u00b7 (.+)$"), function(m){ return "アーカイブ・第1号 – 第" + Number(m[1]) + "号・" + m[2]; }],
    [new RegExp("^\ud83d\udcc4 Download PDF Edition \\((\\d{4}-\\d{2}-\\d{2})\\)$"), function(m){ return "📄 PDF版をダウンロード（" + m[1] + "）"; }],
    [new RegExp("^The story behind Issue #(\\d+):$"), function(m){ return "第" + m[1] + "号の背景ストーリー："; }],
    [new RegExp("^(.+) \u00b7 (Korea|Japan / Asia|Americas|Europe|Global / Online)$"), function(m){ return m[1] + "・" + ({"Korea":"韓国","Japan / Asia":"日本 / アジア","Americas":"アメリカ大陸","Europe":"ヨーロッパ","Global / Online":"グローバル / オンライン"})[m[2]]; }]
    ]
  };

  var NOTE = {
    ko: '※ 메뉴와 핵심 요약만 한국어로 제공합니다. 기사 본문은 영어입니다.',
    ja: '※ メニューと要点のみ日本語です。記事本文は英語です。'
  };

  var CSS = ''
    /* Language utility row — its own thin strip at the top of the fixed header
       (first child of .v2head: directly under the FREE NOW banner, above the Live
       Edition ribbon), right-aligned. It no longer sits inside the .v2nav row, so
       the 6-tab pill keeps the full width beside the brand and nothing overlaps. */
    + '.kp-langbar{display:flex;align-items:center;justify-content:flex-end;gap:10px;box-sizing:border-box;'
    + 'height:32px;padding:0 14px;background:rgba(8,8,11,.94);border-bottom:1px solid rgba(246,242,234,.08);'
    + 'font-family:var(--s-sans,"Pretendard Variable","Pretendard","Inter",-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif);}'
    + '.kp-langbar-k{margin-right:auto;font-family:var(--s-mono,"JetBrains Mono",ui-monospace,SFMono-Regular,Menlo,monospace);'
    + 'font-size:9.5px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:rgba(246,242,234,.42);white-space:nowrap;line-height:1;}'
    + '.kp-lang{flex:0 0 auto;display:inline-flex;align-items:center;white-space:nowrap;margin-left:0;padding:2px;'
    + 'border:1px solid rgba(246,242,234,.16);border-radius:999px;background:rgba(246,242,234,.05);'
    + 'font-family:var(--s-sans,"Pretendard Variable","Pretendard","Inter",-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif);line-height:1;}'
    + '.kp-lang button{appearance:none;-webkit-appearance:none;border:0;background:transparent;color:rgba(246,242,234,.6);font:inherit;'
    + 'font-size:11.5px;font-weight:600;letter-spacing:0;padding:6px 11px;border-radius:999px;cursor:pointer;white-space:nowrap;line-height:1.15;'
    + 'transition:color .16s ease,background .16s ease;}'
    + '.kp-lang button:hover{color:#fff;}'
    + '.kp-lang button + button{position:relative;}'
    + '.kp-lang button + button::before{content:"";position:absolute;left:0;top:50%;width:1px;height:10px;margin-top:-5px;background:rgba(246,242,234,.2);}'
    + '.kp-lang button.on{background:var(--s-accent,#ff3b7f);color:#14040a;font-weight:700;}'
    + '.kp-lang button.on::before,.kp-lang button.on + button::before{display:none;}'
    + '.kp-lang button:focus-visible{outline:2px solid #ffd36e;outline-offset:1px;}'
    + '.kp-lang-note{display:block;margin:0;padding:6px 14px;background:#1b130d;border-top:1px solid rgba(230,189,106,.42);border-bottom:1px solid rgba(230,189,106,.42);'
    + 'color:#f3d9a4;font-family:var(--s-sans,"Pretendard Variable","Pretendard","Inter",-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif);'
    + 'font-size:12px;font-weight:600;line-height:1.45;letter-spacing:-.005em;text-align:center;}'
    + '.kp-lang-note[hidden]{display:none !important;}'
    /* the fixed header grows by the language row in every state (--kplangbar-h),
       and by the KO/JA notice band (--kplang-h) only while that band is shown */
    + 'html.kp-has-langbar{--kplangbar-h:32px;--head-h:calc(var(--nav-h,58px) + var(--ribbon-h,38px) + var(--promo-h,0px) + var(--kplangbar-h,0px));}'
    + 'html.kp-has-langbar.kp-lang-note-on{--head-h:calc(var(--nav-h,58px) + var(--ribbon-h,38px) + var(--promo-h,0px) + var(--kplangbar-h,0px) + var(--kplang-h,0px));}'
    + '@media (max-width:719px){html.kp-has-langbar{--kplangbar-h:34px;}'
    + '.kp-langbar{height:34px;padding:0 10px;gap:8px;}'
    + '.kp-langbar-k{font-size:9px;letter-spacing:.12em;}'
    + '.kp-lang button{font-size:12px;padding:6px 11px;}'
    + '.kp-lang-note{font-size:11px;padding:5px 10px;line-height:1.42;}}'
    + '@media (max-width:359px){.kp-langbar-k{display:none;}}'
    + '@media (prefers-color-scheme: light){'
    + 'body[data-view="issues"] .kp-langbar{background:rgba(250,247,242,.97);border-bottom-color:rgba(18,18,21,.08);}'
    + 'body[data-view="issues"] .kp-langbar-k{color:rgba(18,18,21,.5);}'
    + 'body[data-view="issues"] .kp-lang{background:rgba(18,18,21,.04);border-color:rgba(18,18,21,.14);}'
    + 'body[data-view="issues"] .kp-lang button{color:rgba(18,18,21,.62);}'
    + 'body[data-view="issues"] .kp-lang button:hover{color:#121215;}'
    + 'body[data-view="issues"] .kp-lang button.on{background:#d91e5b;color:#fff;}'
    + 'body[data-view="issues"] .kp-lang button + button::before{background:rgba(18,18,21,.2);}'
    + '}'
    /* 6 tabs are wider than the row between 720 and 1180: let the tab pill scroll sideways like on phones */
    + '@media (min-width: 720px) and (max-width: 1179px){.v2nav-tabs{overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none;}}'
    + '@media (min-width: 720px) and (max-width: 1179px){.v2nav-tabs::-webkit-scrollbar{display:none;}}'
    /* Korean reads better when words wrap at spaces, not mid-syllable (ko mode only) */
    + 'html[lang="ko"] .v2view,html[lang="ko"] .v2head,html[lang="ko"] .drawer,html[lang="ko"] .evm,html[lang="ko"] .kp-card{word-break:keep-all;overflow-wrap:break-word;}'
    + 'html[lang="ja"] .s-head,html[lang="ja"] .c-title,html[lang="ja"] .iss-title,html[lang="ja"] .nl-box-title,html[lang="ja"] .kp-title{word-break:auto-phrase;}'
    /* Japanese fallback stack (only when lang = ja) */
    + 'html[lang="ja"]{'
    + '--s-serif:"Inter","Pretendard Variable","Pretendard","Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic UI","Yu Gothic","Meiryo","Noto Sans JP","Noto Sans CJK JP",-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;'
    + '--s-sans:"Pretendard Variable","Pretendard","Inter","Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic UI","Yu Gothic","Meiryo","Noto Sans JP","Noto Sans CJK JP",-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;'
    + '--font-display:"Inter","Pretendard Variable","Pretendard","Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic","Meiryo","Noto Sans JP","Noto Sans CJK JP",-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;'
    + '--font-body:"Pretendard Variable","Pretendard","Inter","Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic","Meiryo","Noto Sans JP","Noto Sans CJK JP",-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;'
    + '}';

  var cur = 'en';
  var recs = new WeakMap();   /* text node -> { src: English source, out: what we wrote } */
  var observer = null;
  var SKIP = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1, CODE: 1, PRE: 1 };

  function norm(s) { return String(s).replace(/\s+/g, ' ').trim(); }

  function translateText(key) {
    if (cur === 'en' || !key) return null;
    var d = DICT[cur];
    if (d && Object.prototype.hasOwnProperty.call(d, key)) return d[key];
    var rules = RULES[cur];
    if (rules) {
      for (var i = 0; i < rules.length; i++) {
        var m = rules[i][0].exec(key);
        if (m) {
          try { return rules[i][1](m); } catch (e) { return null; }
        }
      }
    }
    return null;
  }

  function processText(node) {
    var raw = node.nodeValue;
    if (raw == null) return;
    var key = norm(raw);
    if (!key) return;
    var rec = recs.get(node);
    var src;
    if (rec) {
      if (key === rec.out || key === rec.src) src = rec.src;
      else src = key;                       /* the app rewrote this node → new source */
    } else {
      src = key;
    }
    var out = src;
    if (cur !== 'en') {
      var t = translateText(src);
      if (t != null) out = t;
    }
    if (out === key) {
      if (cur === 'en' && rec) recs.delete(node);
      return;
    }
    var lead = raw.match(/^\s*/)[0];
    var trail = raw.match(/\s*$/)[0];
    node.nodeValue = lead + out + trail;
    if (out !== src) recs.set(node, { src: src, out: out });
    else recs.delete(node);
  }

  /* Skip selector: the language toggle/notice and the Kindle free-event promo popup
     (#kpBanner, #kpModal from promo-popup.js) are never translated — the popup is
     English-only on the ?lang=ko / ?lang=ja page too. */
  var SKIP_ID = { kpLang: 1, kpLangNote: 1, kpModal: 1, kpBanner: 1 };

  function skipParent(p) {
    while (p && p.nodeType === 1) {
      if (SKIP[p.nodeName]) return true;
      if (SKIP_ID[p.id]) return true;
      if (p.getAttribute && p.getAttribute('data-kp-i18n-skip') != null) return true;
      p = p.parentNode;
    }
    return false;
  }

  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { if (!skipParent(root.parentNode)) processText(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
    if (root.nodeType === 1 && skipParent(root)) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        if (skipParent(n.parentNode)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var n;
    while ((n = w.nextNode())) processText(n);
  }

  function observe() {
    if (!observer) observer = new MutationObserver(onMutations);
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function onMutations(records) {
    if (cur === 'en') return;
    var list = [];
    for (var i = 0; i < records.length; i++) {
      var r = records[i];
      if (r.type === 'characterData') list.push(r.target);
      else if (r.type === 'childList') {
        for (var j = 0; j < r.addedNodes.length; j++) {
          var an = r.addedNodes[j];
          if (an.nodeType === 3 || an.nodeType === 1) list.push(an);
        }
      }
    }
    if (!list.length) return;
    observer.disconnect();
    for (var k = 0; k < list.length; k++) {
      var node = list[k];
      if (node.nodeType === 3) { if (node.parentNode && !skipParent(node.parentNode)) processText(node); }
      else if (node.nodeType === 1 && node.isConnected) walk(node);
    }
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function readStored() {
    try {
      var v = window.localStorage.getItem(LS_KEY);
      return LANGS.indexOf(v) >= 0 ? v : null;
    } catch (e) { return null; }
  }
  function writeStored(lang) {
    try { window.localStorage.setItem(LS_KEY, lang); } catch (e) {}
  }
  function readQueryLang() {
    try {
      var sp = new URLSearchParams(location.search);
      var v = (sp.get('lang') || '').toLowerCase();
      if (v === 'kr' || v === 'k') v = 'ko';
      if (v === 'jp' || v === 'j') v = 'ja';
      return LANGS.indexOf(v) >= 0 ? v : null;
    } catch (e) { return null; }
  }
  function syncUrl(lang) {
    try {
      if (!window.history || !history.replaceState) return;
      var u = new URL(location.href);
      if (lang === 'en') u.searchParams.delete('lang');
      else u.searchParams.set('lang', lang);
      history.replaceState(history.state, '', u.pathname + u.search + u.hash);
    } catch (e) {}
  }

  function syncNoticeHeight() {
    var p = document.getElementById('kpLangNote');
    var root = document.documentElement;
    if (!root) return;
    if (!p || p.hidden) { root.style.setProperty('--kplang-h', '0px'); return; }
    var h = Math.ceil(p.getBoundingClientRect().height);
    root.style.setProperty('--kplang-h', h + 'px');
  }

  function updateNotice() {
    var p = document.getElementById('kpLangNote');
    if (!p) return;
    var root = document.documentElement;
    if (cur === 'ko' || cur === 'ja') {
      p.textContent = NOTE[cur];
      p.hidden = false;
      root.classList.add('kp-lang-note-on');
    } else {
      p.textContent = '';
      p.hidden = true;
      root.classList.remove('kp-lang-note-on');
    }
    syncNoticeHeight();
  }

  function setLang(lang, opts) {
    if (LANGS.indexOf(lang) < 0) lang = 'en';
    cur = lang;
    var root = document.documentElement;
    if (root) root.setAttribute('lang', lang);
    if (opts && opts.user) { writeStored(lang); syncUrl(lang); }
    var box = document.getElementById('kpLang');
    if (box) {
      var bs = box.querySelectorAll('[data-kp-lang]');
      for (var i = 0; i < bs.length; i++) {
        var on = bs[i].getAttribute('data-kp-lang') === lang;
        bs[i].setAttribute('aria-pressed', on ? 'true' : 'false');
        bs[i].className = on ? 'on' : '';
      }
    }
    updateNotice();
    if (observer) observer.disconnect();
    walk(document.body);
    observe();
  }

  function injectCSS() {
    if (document.getElementById('kpLangCSS')) return;
    var st = document.createElement('style');
    st.id = 'kpLangCSS';
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  function injectToggle() {
    if (document.getElementById('kpLang')) return;
    var head = document.querySelector('.v2head');
    var nav = document.querySelector('.v2nav');
    if (!head || !nav) return;
    /* Own utility row at the top of the fixed header (above the ribbon, right under
       the FREE NOW banner) so the switch never sits in the .v2nav menu row. */
    var bar = document.createElement('div');
    bar.id = 'kpLangBar';
    bar.className = 'kp-langbar';
    bar.setAttribute('data-kp-i18n-skip', '');
    var k = document.createElement('span');
    k.className = 'kp-langbar-k';
    k.setAttribute('aria-hidden', 'true');
    k.textContent = 'Language';
    bar.appendChild(k);
    var box = document.createElement('div');
    box.id = 'kpLang';
    box.className = 'kp-lang';
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', 'Language / 언어 / 言語');
    box.setAttribute('data-kp-i18n-skip', '');
    box.innerHTML =
      '<button type="button" data-kp-lang="en" lang="en" aria-pressed="false" title="English">EN</button>' +
      '<button type="button" data-kp-lang="ko" lang="ko" aria-pressed="false" title="한국어 — 메뉴·핵심 요약만 번역 (기사 본문은 영문)">한국어</button>' +
      '<button type="button" data-kp-lang="ja" lang="ja" aria-pressed="false" title="日本語 — メニュー・要点のみ翻訳（記事本文は英語）">日本語</button>';
    box.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('[data-kp-lang]') : null;
      if (!b) return;
      setLang(b.getAttribute('data-kp-lang'), { user: true });
    });
    bar.appendChild(box);
    head.insertBefore(bar, head.firstChild);
    document.documentElement.classList.add('kp-has-langbar');
  }

  function injectNotice() {
    if (document.getElementById('kpLangNote')) return;
    var head = document.querySelector('.v2head') || document.body;
    if (!head) return;
    var p = document.createElement('p');
    p.id = 'kpLangNote';
    p.className = 'kp-lang-note';
    p.setAttribute('role', 'note');
    p.setAttribute('data-kp-i18n-skip', '');
    p.hidden = true;
    head.appendChild(p);
  }

  function init() {
    injectCSS();
    injectToggle();
    injectNotice();
    window.addEventListener('resize', function () { syncNoticeHeight(); });
    window.addEventListener('load', function () { syncNoticeHeight(); });
    var q = readQueryLang();
    var stored = readStored();
    var initial = q || stored || 'en';
    if (q) writeStored(q);
    cur = 'en';
    setLang(initial, { user: false });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
