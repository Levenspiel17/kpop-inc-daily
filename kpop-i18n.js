/* ==========================================================================
   K-POP INC. DAILY — EN | 한국어 | 日本語 language switch (kpop-i18n.js)
   Self-contained, no dependencies. Copied into the public repo by
   kpop-magazine-build/build_repo_page.py, which also appends
   <script src="kpop-i18n.js" defer></script> before </body>.

   · Toggle EN | 한국어 | 日本語 in the header (right side of the nav row)
   · ?lang=en | ko | ja  → switches immediately and is remembered in localStorage 'kpiLang'
   · default = EN (the page is unchanged when lang = en)
   · translates text nodes with an exact dictionary + regex rules, and keeps
     translating after the app re-renders (calendar, drawer, promo popup) via
     MutationObserver
   · article bodies stay in the original English; only UI chrome, the current
     cover's headline/summary, the calendar labels and the promo popup copy
     are translated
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
      "Where": "장소",
      "Details": "자세히",
      "FREE ON KINDLE": "킨들 무료",
      "Dec 31, 17:00 KST (00:00 PST) – Jan 1, 16:59 KST · 24H": "12월 31일 17:00 KST (00:00 PST) – 1월 1일 16:59 KST · 24시간",
      "Dec 31, 17:00 – Jan 1, 16:59 KST": "12월 31일 17:00 – 1월 1일 16:59 KST",
      "FREE AGAIN · JAN 3": "다시 무료 · 1월 3일",
      "Jan 3, 17:00 KST (00:00 PST) – Jan 4, 16:59 KST · 24H": "1월 3일 17:00 KST (00:00 PST) – 1월 4일 16:59 KST · 24시간",
      "Jan 3, 17:00 – Jan 4, 16:59 KST": "1월 3일 17:00 – 1월 4일 16:59 KST",
      "FREE NOW": "지금 무료",
      "$0.00 on Kindle · 24 hours only — ends Jan 1, 16:59 KST (Dec 31 PST)": "킨들 $0.00 · 24시간 한정 — 1월 1일 16:59 KST 종료 (12월 31일 PST)",
      "$0.00 on Kindle · 24H only": "킨들 $0.00 · 24시간 한정",
      "$0.00 on Kindle · 24 hours only — ends Jan 4, 16:59 KST (Jan 3 PST)": "킨들 $0.00 · 24시간 한정 — 1월 4일 16:59 KST 종료 (1월 3일 PST)",
      "Window 1": "1차",
      "Window 2": "2차",
      "Dec 31, 5:00 PM KST – Jan 1, 4:59 PM KST": "12월 31일 17:00 KST – 1월 1일 16:59 KST",
      "(Dec 31 PST)": "(12월 31일 PST)",
      "Jan 3, 5:00 PM KST – Jan 4, 4:59 PM KST": "1월 3일 17:00 KST – 1월 4일 16:59 KST",
      "(Jan 3 PST)": "(1월 3일 PST)",
      "148 pages · 7 parts · 23 chapters · 5 data tables": "148쪽 · 7부 · 23장 · 데이터 표 5개",
      "(2027 Updated Edition)": "(2027 개정판)",
      "Get Free on Amazon ↗": "아마존에서 무료로 받기 ↗",
      "Free Companion Pack · Optional ARC": "무료 부록 팩 · 선택 ARC",
      "Free Companion Pack — for every reader": "모든 독자를 위한 무료 부록 팩",
      "2027 K-POP Business Data Bonus Pack (PDF)": "2027 K-POP 비즈니스 데이터 부록 팩(PDF)",
      "— free to every reader. No purchase, review or rating is required.": "— 모든 독자에게 무료. 구매·리뷰·별점은 필요 없습니다.",
      "Email": "이메일",
      "to request it and the PDF will be sent back to you.": "로 요청하시면 PDF를 회신해 드립니다.",
      "Request the Free Pack ↗": "무료 팩 요청하기 ↗",
      "Request free pack via email —": "이메일로 요청하시면",
      "sent in all 3 editions": "영문 · 한국어(올리브영 브로셔 스타일) · 일본어(장인 메뉴판 스타일) 3개 버전 모두",
      ": English, Korean (Olive Young brochure style), and Japanese (artisan Oshinagaki menu style).": " 무료로 보내드립니다!",
      "Kindle FREE Dec 31 PST · Japanese edition planned Jan 3, 2027 · Korean edition in preparation": "영문판 12/31 무료 · 일본어판 1/3 출간 예정 · 한국어판 준비 중",
      "2027 K-POP Business Data Bonus Pack (PDF, 6 pages)": "2027 K-POP 비즈니스 데이터 부록 팩(PDF, 6쪽)",
      "Extra tables, charts & updated figures · free to every reader": "추가 표·차트·최신 수치 · 모든 독자 무료",
      "Optional Early Access (ARC)": "선택 사항: 얼리 액세스(ARC)",
      "Want to read the next book early? Sign up at": "다음 책을 먼저 읽고 싶다면",
      "or email": "에서 신청하거나",
      ". Open to any reader. Reviews are always welcome, never required.": "로 메일 주세요. 모든 독자에게 열려 있으며, 리뷰는 언제나 환영이지만 필수는 아닙니다.",
      "Free reader bonus. Please share the link, not the file. Not affiliated with Amazon.": "독자 무료 혜택입니다. 파일이 아닌 링크를 공유해 주세요. 아마존과 무관합니다.",
      "Don't show again today": "오늘 다시 보지 않기",
      "Close": "닫기",
      "FREE TODAY · 24 HOURS ONLY · $0.00 on Kindle": "오늘 무료 · 24시간 한정 · 킨들 $0.00",
      "KINDLE FREE EVENT · PREVIEW": "킨들 무료 이벤트 · 미리보기",
      "FREE FOR 24 HOURS — $0.00 on Kindle": "24시간 무료 — 킨들 $0.00",
      "UPCOMING 24H FREE EVENT": "다가오는 24시간 무료 이벤트",
      "ACTIVE": "진행 중",
      "ENDED": "종료"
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
      "캘린더 파일을 만들었어요": "カレンダーファイルを作成しました",
      "Details": "詳細",
      "FREE ON KINDLE": "Kindle無料",
      "Dec 31, 17:00 KST (00:00 PST) – Jan 1, 16:59 KST · 24H": "12月31日 17:00 KST（00:00 PST）– 1月1日 16:59 KST・24時間",
      "Dec 31, 17:00 – Jan 1, 16:59 KST": "12月31日 17:00 – 1月1日 16:59 KST",
      "FREE AGAIN · JAN 3": "再び無料・1月3日",
      "Jan 3, 17:00 KST (00:00 PST) – Jan 4, 16:59 KST · 24H": "1月3日 17:00 KST（00:00 PST）– 1月4日 16:59 KST・24時間",
      "Jan 3, 17:00 – Jan 4, 16:59 KST": "1月3日 17:00 – 1月4日 16:59 KST",
      "FREE NOW": "今だけ無料",
      "$0.00 on Kindle · 24 hours only — ends Jan 1, 16:59 KST (Dec 31 PST)": "Kindle $0.00・24時間限定 — 1月1日 16:59 KST終了（12月31日 PST）",
      "$0.00 on Kindle · 24H only": "Kindle $0.00・24時間限定",
      "$0.00 on Kindle · 24 hours only — ends Jan 4, 16:59 KST (Jan 3 PST)": "Kindle $0.00・24時間限定 — 1月4日 16:59 KST終了（1月3日 PST）",
      "Window 1": "第1弾",
      "Window 2": "第2弾",
      "Dec 31, 5:00 PM KST – Jan 1, 4:59 PM KST": "12月31日 17:00 KST – 1月1日 16:59 KST",
      "(Dec 31 PST)": "（12月31日 PST）",
      "Jan 3, 5:00 PM KST – Jan 4, 4:59 PM KST": "1月3日 17:00 KST – 1月4日 16:59 KST",
      "(Jan 3 PST)": "（1月3日 PST）",
      "148 pages · 7 parts · 23 chapters · 5 data tables": "148ページ・7部・23章・データ表5点",
      "(2027 Updated Edition)": "（2027年改訂版）",
      "Get Free on Amazon ↗": "Amazonで無料入手 ↗",
      "Free Companion Pack · Optional ARC": "無料コンパニオンパック・任意のARC",
      "Free Companion Pack — for every reader": "すべての読者に無料コンパニオンパック",
      "2027 K-POP Business Data Bonus Pack (PDF)": "2027 K-POPビジネスデータ ボーナスパック（PDF）",
      "— free to every reader. No purchase, review or rating is required.": "— すべての読者に無料。購入・レビュー・評価は不要です。",
      "Email": "メール",
      "to request it and the PDF will be sent back to you.": "までご連絡いただければPDFをお送りします。",
      "Request the Free Pack ↗": "無料パックを請求 ↗",
      "Request free pack via email —": "メールでご請求いただくと、",
      "sent in all 3 editions": "英語版・韓国語版（オリーブヤング風）・日本語版（老舗お品書き風）の3バージョンすべて",
      ": English, Korean (Olive Young brochure style), and Japanese (artisan Oshinagaki menu style).": "を無料でお送りします。",
      "Kindle FREE Dec 31 PST · Japanese edition planned Jan 3, 2027 · Korean edition in preparation": "英語版 12/31 無料 · 日本語版 1/3 刊行予定 · 韓国語版 準備中",
      "2027 K-POP Business Data Bonus Pack (PDF, 6 pages)": "2027 K-POPビジネスデータ ボーナスパック（PDF・6ページ）",
      "Extra tables, charts & updated figures · free to every reader": "追加の表・チャート・更新データ・すべての読者に無料",
      "Optional Early Access (ARC)": "任意：早期アクセス（ARC）",
      "Want to read the next book early? Sign up at": "次の書籍を早く読みたい方は",
      "or email": "で登録するか",
      ". Open to any reader. Reviews are always welcome, never required.": "までメールでどうぞ。どなたでも参加でき、レビューはいつでも歓迎ですが必須ではありません。",
      "Free reader bonus. Please share the link, not the file. Not affiliated with Amazon.": "読者向け無料特典。ファイルではなくリンクを共有してください。Amazonとは提携していません。",
      "Don't show again today": "今日はもう表示しない",
      "Close": "閉じる",
      "FREE TODAY · 24 HOURS ONLY · $0.00 on Kindle": "本日無料・24時間限定・Kindle $0.00",
      "KINDLE FREE EVENT · PREVIEW": "Kindle無料イベント・プレビュー",
      "FREE FOR 24 HOURS — $0.00 on Kindle": "24時間無料 — Kindle $0.00",
      "UPCOMING 24H FREE EVENT": "開催予定の24時間無料イベント",
      "ACTIVE": "開催中",
      "ENDED": "終了"
    }
  };

  var RULES = {
    ko: [
    [new RegExp("^Starts in (.+)$"), function(m){ return "오픈까지 " + m[1]; }],
    [new RegExp("^Ends in (.+)$"), function(m){ return "종료까지 " + m[1]; }],
    [new RegExp("^ACTIVE \u00b7 ENDS IN (.+)$"), function(m){ return "진행 중 · 종료까지 " + m[1]; }],
    [new RegExp("^NEXT \u00b7 OPENS IN (.+)$"), function(m){ return "다음 · 오픈까지 " + m[1]; }],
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
    [new RegExp("^Starts in (.+)$"), function(m){ return "開始まで " + m[1]; }],
    [new RegExp("^Ends in (.+)$"), function(m){ return "終了まで " + m[1]; }],
    [new RegExp("^ACTIVE \u00b7 ENDS IN (.+)$"), function(m){ return "開催中・終了まで " + m[1]; }],
    [new RegExp("^NEXT \u00b7 OPENS IN (.+)$"), function(m){ return "次回・開始まで " + m[1]; }],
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
    ko: '※ 국문·일문 완역 버전은 준비 중입니다 (현재 메뉴·팝업·핵심 요약만 번역 제공, 기사 본문은 영문 원문).',
    ja: '※ 韓国語・日本語の完全翻訳版は準備中です（現在はメニュー・ポップアップ・要点のみ翻訳、記事本文は英語原文）。'
  };

  var CSS = ''
    + '.kp-lang{flex:0 0 auto;display:inline-flex;align-items:center;white-space:nowrap;margin-left:2px;padding:2px;'
    + 'border:1px solid rgba(246,242,234,.16);border-radius:999px;background:rgba(246,242,234,.05);'
    + 'font-family:var(--s-sans,"Pretendard Variable","Pretendard","Inter",-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif);line-height:1;}'
    + '.kp-lang button{appearance:none;-webkit-appearance:none;border:0;background:transparent;color:rgba(246,242,234,.6);font:inherit;'
    + 'font-size:11px;font-weight:600;letter-spacing:0;padding:5px 7px;border-radius:999px;cursor:pointer;white-space:nowrap;line-height:1.15;'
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
    + 'html.kp-lang-note-on{--head-h:calc(var(--nav-h,58px) + var(--ribbon-h,38px) + var(--promo-h,0px) + var(--kplang-h,0px));}'
    + '@media (max-width:719px){.kp-lang-note{font-size:11px;padding:5px 10px;line-height:1.42;}}'
    + '@media (prefers-color-scheme: light){'
    + 'body[data-view="issues"] .kp-lang{background:rgba(18,18,21,.04);border-color:rgba(18,18,21,.14);}'
    + 'body[data-view="issues"] .kp-lang button{color:rgba(18,18,21,.62);}'
    + 'body[data-view="issues"] .kp-lang button:hover{color:#121215;}'
    + 'body[data-view="issues"] .kp-lang button.on{background:#d91e5b;color:#fff;}'
    + 'body[data-view="issues"] .kp-lang button + button::before{background:rgba(18,18,21,.2);}'
    + '}'
    + '@media (max-width: 1179px){.kp-lang button{font-size:10.5px;padding:4px 6px;}}'
    /* between 720 and 1180 the extra toggle leaves less room: let the tab pill scroll sideways like on phones */
    + '@media (min-width: 720px) and (max-width: 1179px){.v2nav-tabs{overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none;}}'
    + '@media (min-width: 720px) and (max-width: 1179px){.v2nav-tabs::-webkit-scrollbar{display:none;}}'
    + '@media (max-width: 719px){.kp-lang{margin-left:0;}.kp-lang button{font-size:10px;padding:4px 5px;}}'
    + '@media (max-width: 400px){.kp-lang button{font-size:9.5px;padding:4px 4px;}}'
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

  function skipParent(p) {
    while (p && p.nodeType === 1) {
      if (SKIP[p.nodeName]) return true;
      if (p.id === 'kpLang' || p.id === 'kpLangNote') return true;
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
    var nav = document.querySelector('.v2nav');
    if (!nav) return;
    var box = document.createElement('div');
    box.id = 'kpLang';
    box.className = 'kp-lang';
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', 'Language / 언어 / 言語');
    box.setAttribute('data-kp-i18n-skip', '');
    box.innerHTML =
      '<button type="button" data-kp-lang="en" lang="en" aria-pressed="false" title="English">EN</button>' +
      '<button type="button" data-kp-lang="ko" lang="ko" aria-pressed="false" title="한국어 — 완역 준비 중 (메뉴·팝업·핵심 요약만 번역)">한국어</button>' +
      '<button type="button" data-kp-lang="ja" lang="ja" aria-pressed="false" title="日本語 — 完全翻訳は準備中（メニュー・ポップアップ・要点のみ翻訳）">日本語</button>';
    box.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('[data-kp-lang]') : null;
      if (!b) return;
      setLang(b.getAttribute('data-kp-lang'), { user: true });
    });
    nav.appendChild(box);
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
