(function () {
  "use strict";

  // =========================================================================
  // 1. TIỆN ÍCH CHUẨN HÓA TIẾNG VIỆT & ESCAPE HTML
  // =========================================================================
  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function removeAccents(str) {
    return String(str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D")
      .toLowerCase();
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  // =========================================================================
  // 2. PHÂN LOẠI 8 BỘ CHUYÊN ĐỀ DỄ HỌC (PHỦ KÍN 100% — 0 CÂU BỊ SÓT)
  // =========================================================================
  function classifyQuestion(q) {
    const tags = [];
    const qLower = q.question.toLowerCase();
    const opts = Object.values(q.options || {}).filter(Boolean);
    const optsText = opts.join(" ").toLowerCase();
    const full = qLower + " " + optsText;
    const chap = (q.chapter || "").toLowerCase();

    // Bộ 1: Mốc thời gian, Năm & Giai đoạn
    const isDateAnswer =
      (opts.length >= 2 &&
        opts.every((o) =>
          /^(trước năm|từ năm|năm|thời kỳ|giai đoạn|đêm ngày|ngày|tháng|cuối thế kỷ|đầu thế kỷ|thế kỷ)?\s*(\d{1,2}\s*[-/\.]\s*\d{1,2}\s*[-/\.]\s*\d{4}|\d{1,2}\s*[-/\.]\s*\d{4}|tháng\s*\d{1,2}\s*(năm|[-/\.])\s*\d{4}|\d{4}(\s*[-–]\s*\d{4})?)/i.test(
            o.trim()
          )
        )) ||
      /(vào thời gian nào|vào năm nào|năm bao nhiêu|vào ngày tháng năm nào|vào ngày nào|ngày bao nhiêu|vào thời điểm nào|từ khi nào|từ năm nào|thuộc giai đoạn nào|là thời kỳ nào|là giai đoạn nào|xuất bản năm nào|ra đời năm nào|thành lập năm nào|diễn ra vào thời gian nào|ở thời kỳ nào|giai đoạn\s*\d{4}\s*[-–]\s*\d{4}|thời kỳ\s*\d{4}\s*[-–]\s*\d{4}|từ năm\s*\d{4}\s*đến)/i.test(
        qLower
      );
    if (isDateAnswer) tags.push("date_time");

    // Bộ 2: Con số & Định lượng (Mấy / Bao nhiêu)
    const isNumberAnswer =
      (opts.length >= 2 &&
        opts.every((o) =>
          /^(có\s*)?(\d+|một|hai|ba|bốn|năm|sáu|bảy|tám|chín|mười)(\s*(năm|tháng|ngày|phương pháp|nguyên tắc|chuẩn mực|giai đoạn|nội dung|đặc trưng|vấn đề|bước|yếu tố|nhiệm vụ|loại|cơ sở|điều kiện|cấp độ|chức năng|phần|điều|chương|đại biểu))?\.?$/i.test(
            o.trim()
          )
        )) ||
      /(mấy nội dung|mấy giai đoạn|mấy nguyên tắc|mấy chuẩn mực|mấy điều kiện|mấy phương pháp|mấy đặc trưng|mấy phương thức|mấy năm tù|mấy năm|mấy yếu tố|mấy cơ sở|mấy nhiệm vụ|mấy hình thức|mấy yêu cầu|mấy cấp độ|mấy chức năng|gồm mấy|có mấy|bao nhiêu năm|bao nhiêu nước|bao nhiêu nguyên tắc|bao nhiêu điều|đại hội lần thứ mấy)/i.test(
        qLower
      );
    if (isNumberAnswer && !tags.includes("date_time")) tags.push("number_count");

    // Bộ 3: Đại hội, Văn kiện, Hội nghị & Tổ chức
    const isCongressEvent =
      /(đại hội|văn kiện|cương lĩnh|hội nghị|quốc tế cộng sản|quốc hội|hiến pháp|sắc lệnh|unesco|mặt trận việt minh|mặt trận liên|mặt trận dân chủ|mặt trận nhân dân|mặt trận tổ quốc|hội việt nam cách mạng|hội việt nam thanh niên|tổ chức nào|phong trào nào|tuyên ngôn độc lập|yêu sách của nhân dân|véc-xây|vecsay|versailles|đông du|duy tân|cần vương|ba son|yên bái|cách mạng tháng)/i.test(
        full
      );
    if (isCongressEvent) tags.push("congress_event");

    // Bộ 4: Tác phẩm, Bài nói & Trích dẫn của Bác
    const isWorksQuotes =
      /(tác phẩm nào|bài viết nào|bài nói nào|bức thư nào|tác phẩm đầu tiên|văn bản nào|câu nói|luận điểm|trích trong|nhận định sau|điền vào chỗ trống|hoàn thành câu nói|hoàn thành luận điểm|là của ai)/i.test(
        qLower
      ) ||
      /[“"'].{12,}[”"']/.test(q.question) ||
      /(đường kách mệnh|đường cách mệnh|sửa đổi lối làm việc|thường thức chính trị|đạo đức cách mạng|di chúc|bản án chế độ|lời kêu gọi toàn quốc|con đường dẫn tôi|nhật ký trong tù|người cùng khổ|le paria|tuyên ngôn của đảng cộng sản|đề cương văn hóa|nâng cao đạo đức cách mạng)/i.test(
        full
      );
    if (isWorksQuotes) tags.push("hcm_works");

    // Bộ 5: Độc lập dân tộc & Chủ nghĩa xã hội
    const isGpdtCnxh =
      /(độc lập dân tộc|giải phóng dân tộc|thuộc địa|chính quốc|chủ nghĩa xã hội|xã hội chủ nghĩa|thời kỳ quá độ|quá độ lên|công nghiệp hóa|làm khoán|bạo lực cách mạng|kháng chiến|tư sản dân quyền|thổ địa cách mạng|kinh tế nhiều thành phần|sở hữu|phân phối theo lao động|động lực.*xã hội|cải tạo xã hội)/i.test(
        full
      ) ||
      (q.bank === "quan_trong" && chap === "chương 3") ||
      (q.bank === "on_them" && (chap === "chương 2" || chap === "chương 3"));
    if (isGpdtCnxh) tags.push("gpdt_cnxh");

    // Bộ 6: Đảng Cộng sản & Nhà nước của dân
    const isPartyState =
      /(đảng cộng sản|đảng lao động|đảng cầm quyền|xây dựng đảng|nguyên tắc tổ chức|tập trung dân chủ|tự phê bình|cán bộ|đảng viên|nhà nước của dân|nhà nước do dân|nhà nước vì dân|nhà nước pháp quyền|hợp hiến|hợp pháp|tổng tuyển cử|lập pháp|hành pháp|tư pháp|tham ô|lãng phí|quan liêu|hối lộ|giặc nội xâm|dân chủ)/i.test(
        full
      ) ||
      (q.bank === "quan_trong" && chap === "chương 4") ||
      (q.bank === "on_them" && (chap === "chương 4" || chap === "chương 6"));
    if (isPartyState) tags.push("party_state");

    // Bộ 7: Đại đoàn kết dân tộc & Đoàn kết quốc tế
    const isUnityIntl =
      /(đại đoàn kết|đoàn kết dân tộc|đoàn kết quốc tế|mặt trận dân tộc thống nhất|sức mạnh dân tộc|sức mạnh thời đại|tự lực cánh sinh|bạn bè quốc tế|ngoại giao|hòa bình trong công lý|hữu nghị|việt\s*[-–]\s*lào|việt\s*[-–]\s*trung|năm ngón tay|đoàn thể)/i.test(
        full
      ) ||
      (q.bank === "quan_trong" && chap === "chương 5") ||
      (q.bank === "on_them" && chap === "chương 5");
    if (isUnityIntl) tags.push("unity_intl");

    // Bộ 8: Văn hóa, Đạo đức, Con người & Khái niệm nền tảng
    const isCultureEthics =
      /(văn hóa|văn nghệ|đạo đức|cần, kiệm|cần kiệm|liêm, chính|liêm chính|chí công vô tư|trung với nước|hiếu với dân|chủ nghĩa cá nhân|trồng người|con người|giáo dục|học tập|nhân văn|nếp sống mới|thất học|dân tộc dốt|bản sắc dân tộc|tu dưỡng|nêu gương)/i.test(
        full
      ) ||
      (q.bank === "quan_trong" && chap === "chương 6") ||
      (q.bank === "on_them" && chap === "chương 7");
    if (isCultureEthics) tags.push("culture_ethics");

    // Bảo đảm phủ kín 100% — câu thuộc khái niệm / cơ sở hình thành chưa khớp bộ 1–8 đưa vào bộ phù hợp nhất
    if (tags.length === 0) {
      if (/(nguyễn ái quốc|nguyễn tất thành|nguyễn sinh cung|cứu nước|lênin|mác|pháp|chủ nghĩa yêu nước|truyền thống|nhân tố chủ quan|quá trình hình thành|phương pháp luận|đối tượng nghiên cứu|khái niệm)/i.test(full)) {
        tags.push("congress_event");
      } else {
        tags.push("culture_ethics");
      }
    }

    return tags;
  }

  // =========================================================================
  // 3. KHỞI TẠO DỮ LIỆU & CẤU HÌNH BỘ ĐỀ
  // =========================================================================
  const RAW_DATA = Array.isArray(window.TTHCM_DATA) ? window.TTHCM_DATA : [];
  const ALL_QUESTIONS = RAW_DATA.map((q) => ({
    ...q,
    tags: classifyQuestion(q),
    searchBlob: removeAccents(
      q.question +
        " " +
        Object.values(q.options || {}).join(" ") +
        " " +
        (q.chapter || "") +
        " " +
        (q.note || "")
    ),
  }));

  const QUESTIONS_BY_ID = Object.create(null);
  ALL_QUESTIONS.forEach((q) => {
    QUESTIONS_BY_ID[q.id] = q;
  });

  const CATEGORIES = [
    { id: "all", icon: "📚", name: "Toàn bộ câu trong kho", desc: "Ôn đầy đủ không bỏ sót câu nào" },
    { id: "date_time", icon: "📅", name: "Bộ 1: Mốc thời gian & Năm", desc: "Ngày tháng năm, thời kỳ, giai đoạn" },
    { id: "number_count", icon: "🔢", name: "Bộ 2: Con số & Định lượng", desc: "Mấy nguyên tắc, mấy chuẩn mực, bao nhiêu năm" },
    { id: "congress_event", icon: "🏛️", name: "Bộ 3: Đại hội, Văn kiện & Tổ chức", desc: "Đại hội Đảng, Cương lĩnh, Mặt trận, lịch sử" },
    { id: "hcm_works", icon: "📖", name: "Bộ 4: Tác phẩm & Trích dẫn Bác", desc: "Tác phẩm, bài nói, điền khuyết câu nói" },
    { id: "gpdt_cnxh", icon: "🚩", name: "Bộ 5: Độc lập dân tộc & CNXH", desc: "CMGPDT, thời kỳ quá độ, kinh tế & động lực" },
    { id: "party_state", icon: "⚖️", name: "Bộ 6: Đảng Cộng sản & Nhà nước", desc: "Xây dựng Đảng, Nhà nước pháp quyền, chống tham ô" },
    { id: "unity_intl", icon: "🤝", name: "Bộ 7: Đại đoàn kết & Quốc tế", desc: "Mặt trận, sức mạnh dân tộc & thời đại" },
    { id: "culture_ethics", icon: "💎", name: "Bộ 8: Văn hóa, Đạo đức & Con người", desc: "Cần-Kiệm-Liêm-Chính, văn nghệ, trồng người" },
    { id: "audited_only", icon: "🛠️", name: "Đã đính chính / bổ sung đáp án", desc: "Các câu đã sửa lỗi PDF hoặc điền dấu * thiếu" },
    { id: "wrong_only", icon: "❌", name: "Câu đang làm sai", desc: "Xem lại hoặc bấm Làm lại câu sai" },
    { id: "starred_only", icon: "⭐", name: "Câu đã đánh dấu sao", desc: "Các câu khó bạn bấm ngôi sao lưu lại" },
  ];

  const TAG_LABELS = {
    date_time: "📅 Mốc thời gian",
    number_count: "🔢 Con số",
    congress_event: "🏛️ Đại hội & Văn kiện",
    hcm_works: "📖 Tác phẩm & Trích dẫn",
    gpdt_cnxh: "🚩 ĐLDT & CNXH",
    party_state: "⚖️ Đảng & Nhà nước",
    unity_intl: "🤝 Đại đoàn kết",
    culture_ethics: "💎 Văn hóa & Đạo đức",
  };

  const BANK_LABELS = {
    quan_trong: "🔥 Quan trọng — Ôn trước",
    on_them: "📚 Ôn thêm (8 chương)",
    all: "🌟 Tổng hợp cả 2 file",
  };

  const CHAPTERS_BY_BANK = {
    quan_trong: [
      { id: "ALL", name: "Tất cả 6 chương" },
      { id: "Chương 1", name: "Chương 1: Khái niệm & PP nghiên cứu" },
      { id: "Chương 2", name: "Chương 2: Cơ sở & Quá trình hình thành" },
      { id: "Chương 3", name: "Chương 3: Độc lập dân tộc & CNXH" },
      { id: "Chương 4", name: "Chương 4: Đảng CSVN & Nhà nước" },
      { id: "Chương 5", name: "Chương 5: Đại đoàn kết & Quốc tế" },
      { id: "Chương 6", name: "Chương 6: Văn hóa, Đạo đức, Con người" },
    ],
    on_them: [
      { id: "ALL", name: "Tất cả 8 chương" },
      { id: "Chương Mở đầu", name: "Chương Mở đầu" },
      { id: "Chương 1", name: "Chương 1" },
      { id: "Chương 2", name: "Chương 2" },
      { id: "Chương 3", name: "Chương 3" },
      { id: "Chương 4", name: "Chương 4" },
      { id: "Chương 5", name: "Chương 5" },
      { id: "Chương 6", name: "Chương 6" },
      { id: "Chương 7", name: "Chương 7" },
    ],
    all: [
      { id: "ALL", name: "Tất cả các chương" },
      { id: "Chương Mở đầu", name: "Chương Mở đầu" },
      { id: "Chương 1", name: "Chương 1" },
      { id: "Chương 2", name: "Chương 2" },
      { id: "Chương 3", name: "Chương 3" },
      { id: "Chương 4", name: "Chương 4" },
      { id: "Chương 5", name: "Chương 5" },
      { id: "Chương 6", name: "Chương 6" },
      { id: "Chương 7", name: "Chương 7" },
    ],
  };

  // =========================================================================
  // 4. TRẠNG THÁI ỨNG DỤNG & LƯU TRỮ LOCALSTORAGE
  // =========================================================================
  const STORAGE_KEY = "tthcm_v2_state";

  function loadSavedState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return {};
  }

  const saved = loadSavedState();

  const state = {
    bank: saved.bank && BANK_LABELS[saved.bank] ? saved.bank : "quan_trong",
    mode: "practice", // practice | exam | flashcard | list | cheatsheet
    category: "all",
    chapter: "ALL",
    shuffleQuestions: false,
    shuffleOptions: Boolean(saved.shuffleOptions),
    autoNextOnCorrect: Boolean(saved.autoNextOnCorrect),
    theme: saved.theme === "light" ? "light" : "dark",
    answers: saved.answers && typeof saved.answers === "object" ? saved.answers : {},
    starred: saved.starred && typeof saved.starred === "object" ? saved.starred : {},
    examHistory: Array.isArray(saved.examHistory) ? saved.examHistory : [],
    filteredList: [],
    currentIndex: 0,
    optionOrderCache: Object.create(null),
    fcFlipped: false,
    autoNextTimer: null,
    // Mock exam runtime state
    exam: {
      status: "setup", // setup | running | result
      count: 40,
      mins: 30,
      shuffleOpts: true,
      questions: [],
      optOrders: {},
      userAnswers: {},
      currentIndex: 0,
      remainingSec: 1800,
      timerId: null,
      reviewFilter: "all", // all | wrong
    },
  };

  function saveState() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          bank: state.bank,
          shuffleOptions: state.shuffleOptions,
          autoNextOnCorrect: state.autoNextOnCorrect,
          theme: state.theme,
          answers: state.answers,
          starred: state.starred,
          examHistory: state.examHistory.slice(0, 12),
        })
      );
    } catch (_) {}
  }

  // =========================================================================
  // 5. DOM REFERENCES
  // =========================================================================
  const el = {
    sidebar: document.getElementById("sidebar"),
    sidebarBackdrop: document.getElementById("sidebarBackdrop"),
    btnToggleSidebar: document.getElementById("btnToggleSidebar"),
    btnCloseSidebar: document.getElementById("btnCloseSidebar"),
    brandSubtitle: document.getElementById("brandSubtitle"),
    bankCountQT: document.getElementById("bankCountQT"),
    bankCountOT: document.getElementById("bankCountOT"),
    bankCountAll: document.getElementById("bankCountAll"),
    bankBtns: Array.from(document.querySelectorAll(".bank-btn")),
    quickBankTabs: Array.from(document.querySelectorAll(".quick-bank-tab")),
    modeBtns: Array.from(document.querySelectorAll(".mode-btn")),
    categoryList: document.getElementById("categoryList"),
    chapterList: document.getElementById("chapterList"),
    btnRetryWrongSidebar: document.getElementById("btnRetryWrongSidebar"),
    btnRetryWrongTop: document.getElementById("btnRetryWrongTop"),
    btnShuffle: document.getElementById("btnShuffle"),
    btnShuffleOptions: document.getElementById("btnShuffleOptions"),
    btnAutoNextToggle: document.getElementById("btnAutoNextToggle"),
    btnAutoNextQuick: document.getElementById("btnAutoNextQuick"),
    btnResetProgress: document.getElementById("btnResetProgress"),
    btnThemeToggle: document.getElementById("btnThemeToggle"),
    metaThemeColor: document.getElementById("metaThemeColor"),
    currentSetBadge: document.getElementById("currentSetBadge"),
    progressCounter: document.getElementById("progressCounter"),
    statCorrect: document.getElementById("statCorrect"),
    statWrong: document.getElementById("statWrong"),
    statStarred: document.getElementById("statStarred"),
    statMastery: document.getElementById("statMastery"),
    progressBarFill: document.getElementById("progressBarFill"),
    // Views
    viewPractice: document.getElementById("viewPractice"),
    viewExam: document.getElementById("viewExam"),
    viewFlashcard: document.getElementById("viewFlashcard"),
    viewList: document.getElementById("viewList"),
    viewCheatsheet: document.getElementById("viewCheatsheet"),
    // Practice
    quizCard: document.getElementById("quizCard"),
    qBankBadge: document.getElementById("qBankBadge"),
    qChapter: document.getElementById("qChapter"),
    qTypeBadge: document.getElementById("qTypeBadge"),
    qAuditBadge: document.getElementById("qAuditBadge"),
    qIdLabel: document.getElementById("qIdLabel"),
    btnStarQuestion: document.getElementById("btnStarQuestion"),
    qText: document.getElementById("qText"),
    optionsContainer: document.getElementById("optionsContainer"),
    feedbackBanner: document.getElementById("feedbackBanner"),
    btnPrev: document.getElementById("btnPrev"),
    btnNext: document.getElementById("btnNext"),
    gridDoneCount: document.getElementById("gridDoneCount"),
    questionGrid: document.getElementById("questionGrid"),
    // Exam
    examSetup: document.getElementById("examSetup"),
    examRunning: document.getElementById("examRunning"),
    examResult: document.getElementById("examResult"),
    examSourceLabel: document.getElementById("examSourceLabel"),
    examCountGroup: document.getElementById("examCountGroup"),
    examTimeGroup: document.getElementById("examTimeGroup"),
    chkExamShuffleOpts: document.getElementById("chkExamShuffleOpts"),
    btnStartExam: document.getElementById("btnStartExam"),
    examHistoryBox: document.getElementById("examHistoryBox"),
    examHistoryList: document.getElementById("examHistoryList"),
    examTimerText: document.getElementById("examTimerText"),
    examAnsweredText: document.getElementById("examAnsweredText"),
    btnSubmitExam: document.getElementById("btnSubmitExam"),
    examQBadges: document.getElementById("examQBadges"),
    examQIndexLabel: document.getElementById("examQIndexLabel"),
    examQText: document.getElementById("examQText"),
    examOptionsContainer: document.getElementById("examOptionsContainer"),
    btnExamPrev: document.getElementById("btnExamPrev"),
    btnExamNext: document.getElementById("btnExamNext"),
    examQuestionGrid: document.getElementById("examQuestionGrid"),
    examScoreCircle: document.getElementById("examScoreCircle"),
    examScoreTitle: document.getElementById("examScoreTitle"),
    examScoreSummary: document.getElementById("examScoreSummary"),
    btnExamNew: document.getElementById("btnExamNew"),
    btnExamFilterWrong: document.getElementById("btnExamFilterWrong"),
    btnExamFilterAll: document.getElementById("btnExamFilterAll"),
    examReviewList: document.getElementById("examReviewList"),
    // Flashcard
    flashcardBox: document.getElementById("flashcardBox"),
    fcBadges: document.getElementById("fcBadges"),
    fcQuestion: document.getElementById("fcQuestion"),
    fcAnswerBox: document.getElementById("fcAnswerBox"),
    fcAnswerText: document.getElementById("fcAnswerText"),
    fcAuditNote: document.getElementById("fcAuditNote"),
    fcAllOptions: document.getElementById("fcAllOptions"),
    btnFcPrev: document.getElementById("btnFcPrev"),
    btnFcFlip: document.getElementById("btnFcFlip"),
    btnFcNext: document.getElementById("btnFcNext"),
    // List
    searchInput: document.getElementById("searchInput"),
    chkHideAnswersInList: document.getElementById("chkHideAnswersInList"),
    chkOnlyAuditedInList: document.getElementById("chkOnlyAuditedInList"),
    listCountInfo: document.getElementById("listCountInfo"),
    questionsListView: document.getElementById("questionsListView"),
    // Cheatsheet
    cheatsheetContainer: document.getElementById("cheatsheetContainer"),
  };

  // =========================================================================
  // 6. LỌC CÂU HỎI THEO KHO, CHƯƠNG & BỘ CHUYÊN ĐỀ
  // =========================================================================
  function getBankQuestions(bankKey) {
    const key = bankKey || state.bank;
    if (key === "all") return ALL_QUESTIONS;
    return ALL_QUESTIONS.filter((q) => q.bank === key);
  }

  function isAuditedQuestion(q) {
    return q.auditStatus === "corrected" || q.auditStatus === "filled" || q.auditStatus === "resolved_multi";
  }

  function matchesCategory(q, catId) {
    if (catId === "all") return true;
    if (catId === "audited_only") return isAuditedQuestion(q);
    if (catId === "wrong_only") {
      const a = state.answers[q.id];
      return Boolean(a && a !== q.answer);
    }
    if (catId === "starred_only") return Boolean(state.starred[q.id]);
    return q.tags.includes(catId);
  }

  function rebuildFilteredList(preserveCurrentId) {
    const prevId =
      preserveCurrentId && state.filteredList[state.currentIndex]
        ? state.filteredList[state.currentIndex].id
        : null;

    let list = getBankQuestions();
    if (state.chapter !== "ALL") {
      list = list.filter((q) => q.chapter === state.chapter);
    }
    list = list.filter((q) => matchesCategory(q, state.category));

    if (state.shuffleQuestions) {
      list = shuffleArray(list);
    }

    state.filteredList = list;
    if (prevId) {
      const idx = list.findIndex((q) => q.id === prevId);
      state.currentIndex = idx >= 0 ? idx : 0;
    } else {
      state.currentIndex = Math.min(state.currentIndex, Math.max(0, list.length - 1));
    }
  }

  function getOptionKeysForQuestion(q) {
    const keys = Object.keys(q.options || {}).filter((k) => q.options[k]);
    if (!state.shuffleOptions) return keys;
    if (!state.optionOrderCache[q.id]) {
      state.optionOrderCache[q.id] = shuffleArray(keys);
    }
    return state.optionOrderCache[q.id];
  }

  // =========================================================================
  // 7. THEME & SIDEBAR HELPERS
  // =========================================================================
  function applyTheme() {
    const isLight = state.theme === "light";
    document.body.classList.toggle("light-theme", isLight);
    if (el.btnThemeToggle) {
      el.btnThemeToggle.textContent = isLight ? "🌙" : "☀️";
      el.btnThemeToggle.title = isLight ? "Chuyển sang giao diện Tối" : "Chuyển sang giao diện Sáng";
    }
    if (el.metaThemeColor) {
      el.metaThemeColor.setAttribute("content", isLight ? "#f3f5fb" : "#0f111c");
    }
  }

  function updateAutoNextButtons() {
    const label = state.autoNextOnCorrect ? "Bật" : "Tắt";
    if (el.btnAutoNextToggle) {
      el.btnAutoNextToggle.textContent = `⚡ Tự chuyển câu khi đúng: ${label}`;
      el.btnAutoNextToggle.classList.toggle("active-toggle", state.autoNextOnCorrect);
    }
    if (el.btnAutoNextQuick) {
      el.btnAutoNextQuick.textContent = `⚡ Tự qua câu: ${label}`;
      el.btnAutoNextQuick.classList.toggle("active", state.autoNextOnCorrect);
    }
  }

  function openSidebar() {
    if (el.sidebar) el.sidebar.classList.add("open");
    if (el.sidebarBackdrop) el.sidebarBackdrop.classList.add("open");
  }

  function closeSidebar() {
    if (el.sidebar) el.sidebar.classList.remove("open");
    if (el.sidebarBackdrop) el.sidebarBackdrop.classList.remove("open");
  }

  // =========================================================================
  // 8. RENDER SIDEBAR, STATS & HEADER
  // =========================================================================
  function renderBankButtons() {
    const qtCount = getBankQuestions("quan_trong").length;
    const otCount = getBankQuestions("on_them").length;
    const allCount = ALL_QUESTIONS.length;
    if (el.bankCountQT) el.bankCountQT.textContent = `${qtCount} câu`;
    if (el.bankCountOT) el.bankCountOT.textContent = `${otCount} câu`;
    if (el.bankCountAll) el.bankCountAll.textContent = `${allCount} câu`;

    el.bankBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.bank === state.bank);
    });
    el.quickBankTabs.forEach((tab) => {
      tab.classList.toggle("active", tab.dataset.bank === state.bank);
      const b = tab.dataset.bank;
      if (b === "quan_trong") tab.textContent = `🔥 Quan trọng (${qtCount})`;
      else if (b === "on_them") tab.textContent = `📚 Ôn thêm (${otCount})`;
      else tab.textContent = `🌟 Tất cả (${allCount})`;
    });
    if (el.examSourceLabel) {
      el.examSourceLabel.textContent = `${BANK_LABELS[state.bank]} (${getBankQuestions().length} câu)`;
    }
  }

  function renderCategories() {
    const base = getBankQuestions().filter((q) => state.chapter === "ALL" || q.chapter === state.chapter);
    const html = CATEGORIES.map((cat) => {
      const count = base.filter((q) => matchesCategory(q, cat.id)).length;
      const active = state.category === cat.id ? "active" : "";
      return `
        <button class="cat-item ${active}" data-cat="${cat.id}">
          <span class="cat-item-left">
            <span>${cat.icon}</span>
            <span>
              <span>${escapeHtml(cat.name)}</span>
              <span class="cat-item-desc">${escapeHtml(cat.desc)}</span>
            </span>
          </span>
          <span class="cat-count">${count}</span>
        </button>
      `;
    }).join("");
    el.categoryList.innerHTML = html;
  }

  function renderChapters() {
    const bankQs = getBankQuestions();
    const list = CHAPTERS_BY_BANK[state.bank] || CHAPTERS_BY_BANK.all;
    const html = list
      .map((ch) => {
        const count = ch.id === "ALL" ? bankQs.length : bankQs.filter((q) => q.chapter === ch.id).length;
        const active = state.chapter === ch.id ? "active" : "";
        return `
          <button class="cat-item ${active}" data-chapter="${escapeHtml(ch.id)}">
            <span>${escapeHtml(ch.name)}</span>
            <span class="cat-count">${count}</span>
          </button>
        `;
      })
      .join("");
    el.chapterList.innerHTML = html;
  }

  function renderStats() {
    const bankQs = getBankQuestions();
    let correct = 0;
    let wrong = 0;
    let starred = 0;
    bankQs.forEach((q) => {
      const a = state.answers[q.id];
      if (a) {
        if (a === q.answer) correct++;
        else wrong++;
      }
      if (state.starred[q.id]) starred++;
    });

    const mastery = bankQs.length ? Math.round((correct / bankQs.length) * 100) : 0;
    el.statCorrect.textContent = String(correct);
    el.statWrong.textContent = String(wrong);
    el.statStarred.textContent = String(starred);
    if (el.statMastery) el.statMastery.textContent = `${mastery}%`;

    if (el.btnRetryWrongTop) {
      el.btnRetryWrongTop.classList.toggle("hidden", wrong === 0);
      el.btnRetryWrongTop.textContent = `🔁 Làm lại ${wrong} câu sai`;
    }
    if (el.btnRetryWrongSidebar) {
      el.btnRetryWrongSidebar.textContent = wrong > 0 ? `🔁 Làm lại ${wrong} câu sai` : "🔁 Làm lại các câu sai (0)";
    }

    const totalInSet = state.filteredList.length;
    const doneInSet = state.filteredList.filter((q) => Boolean(state.answers[q.id])).length;
    const pct = totalInSet ? Math.round((doneInSet / totalInSet) * 100) : 0;
    el.progressBarFill.style.width = `${pct}%`;

    const catObj = CATEGORIES.find((c) => c.id === state.category);
    const catName = catObj ? catObj.name : "Bộ đề";
    const chSuffix = state.chapter !== "ALL" ? ` • ${state.chapter}` : "";
    el.currentSetBadge.textContent = `${catName}${chSuffix}`;
    el.progressCounter.textContent =
      totalInSet > 0 ? `Câu ${state.currentIndex + 1}/${totalInSet}` : "0 câu";
  }

  // =========================================================================
  // 9. RENDER VIEW 1: LUYỆN TẬP (PRACTICE)
  // =========================================================================
  function getAuditBadgeText(q) {
    if (q.auditStatus === "corrected") {
      return `🛠️ Đã đính chính (PDF: ${q.pdfAnswer} → ${q.answer})`;
    }
    if (q.auditStatus === "filled") {
      return "✨ Bổ sung đáp án chuẩn (PDF thiếu *)";
    }
    if (q.auditStatus === "resolved_multi") {
      return `🛠️ Chốt đáp án chuẩn (PDF: ${q.pdfAnswer} → ${q.answer})`;
    }
    return "";
  }

  function renderPractice() {
    const list = state.filteredList;
    renderStats();

    if (list.length === 0) {
      el.qBankBadge.textContent = BANK_LABELS[state.bank];
      el.qChapter.textContent = state.chapter === "ALL" ? "Trống" : state.chapter;
      el.qTypeBadge.textContent = "Không có câu";
      el.qAuditBadge.classList.add("hidden");
      el.qIdLabel.textContent = "";
      el.qText.textContent =
        state.category === "wrong_only"
          ? "Tuyệt vời! Bạn hiện không có câu nào làm sai trong kho này."
          : state.category === "starred_only"
          ? "Bạn chưa đánh dấu sao câu nào trong bộ lọc hiện tại."
          : "Không có câu hỏi nào khớp với bộ lọc hiện tại. Hãy chọn bộ hoặc chương khác.";
      el.optionsContainer.innerHTML = "";
      el.feedbackBanner.classList.add("hidden");
      el.btnPrev.disabled = true;
      el.btnNext.disabled = true;
      el.gridDoneCount.textContent = "0/0";
      el.questionGrid.innerHTML = "";
      return;
    }

    if (state.currentIndex >= list.length) state.currentIndex = 0;
    const q = list[state.currentIndex];
    const userChoice = state.answers[q.id];
    const displayKeys = getOptionKeysForQuestion(q);
    const displayLabels = ["A", "B", "C", "D"];

    el.qBankBadge.textContent = q.bank === "quan_trong" ? "🔥 Quan trọng" : "📚 Ôn thêm";
    el.qBankBadge.classList.toggle("on-them", q.bank === "on_them");
    el.qChapter.textContent = q.chapter || "";
    const firstTag = q.tags[0];
    el.qTypeBadge.textContent = TAG_LABELS[firstTag] || "Chuyên đề";

    const auditText = getAuditBadgeText(q);
    if (auditText) {
      el.qAuditBadge.textContent = auditText;
      el.qAuditBadge.classList.remove("hidden");
    } else {
      el.qAuditBadge.classList.add("hidden");
    }

    el.qIdLabel.textContent = `Câu ${q.origNum} (${q.id})`;
    const isStarred = Boolean(state.starred[q.id]);
    el.btnStarQuestion.textContent = isStarred ? "★" : "☆";
    el.btnStarQuestion.classList.toggle("starred", isStarred);

    el.qText.textContent = q.question;

    const optsHtml = displayKeys
      .map((origKey, idx) => {
        const shownLetter = displayLabels[idx] || origKey;
        let cls = "option-btn";
        if (userChoice) {
          if (origKey === q.answer) cls += " correct";
          else if (origKey === userChoice) cls += " wrong";
        }
        return `
          <button class="${cls}" data-orig-key="${origKey}" ${userChoice ? "disabled" : ""}>
            <span class="option-key">${shownLetter}</span>
            <span class="option-text">${escapeHtml(q.options[origKey])}</span>
          </button>
        `;
      })
      .join("");
    el.optionsContainer.innerHTML = optsHtml;

    if (userChoice) {
      const isRight = userChoice === q.answer;
      const correctIdx = displayKeys.indexOf(q.answer);
      const shownCorrectLetter = displayLabels[correctIdx] || q.answer;
      el.feedbackBanner.className = `feedback-banner ${isRight ? "correct" : "wrong"}`;
      let fbHtml = isRight
        ? `<strong>✓ Chính xác!</strong> Đáp án đúng là <strong>${shownCorrectLetter}. ${escapeHtml(q.options[q.answer])}</strong>`
        : `<strong>✗ Chưa đúng.</strong> Đáp án chuẩn là <strong>${shownCorrectLetter}. ${escapeHtml(q.options[q.answer])}</strong>`;
      if (isAuditedQuestion(q) && q.note) {
        fbHtml += `<div class="feedback-audit-note"><strong>${escapeHtml(auditText)}:</strong> ${escapeHtml(q.note)}</div>`;
      }
      el.feedbackBanner.innerHTML = fbHtml;
    } else {
      el.feedbackBanner.classList.add("hidden");
      el.feedbackBanner.innerHTML = "";
    }

    el.btnPrev.disabled = state.currentIndex <= 0;
    el.btnNext.disabled = state.currentIndex >= list.length - 1;

    renderQuestionGrid();
  }

  function renderQuestionGrid() {
    const list = state.filteredList;
    const done = list.filter((q) => Boolean(state.answers[q.id])).length;
    el.gridDoneCount.textContent = `${done}/${list.length}`;

    const html = list
      .map((q, idx) => {
        const a = state.answers[q.id];
        const cls = ["grid-cell"];
        if (idx === state.currentIndex) cls.push("current");
        if (a) cls.push(a === q.answer ? "correct" : "wrong");
        if (state.starred[q.id]) cls.push("starred");
        return `<button class="${cls.join(" ")}" data-grid-idx="${idx}" title="Câu ${q.origNum}">${idx + 1}</button>`;
      })
      .join("");
    el.questionGrid.innerHTML = html;
  }

  function selectPracticeOption(origKey) {
    const q = state.filteredList[state.currentIndex];
    if (!q || state.answers[q.id]) return;

    state.answers[q.id] = origKey;
    saveState();
    renderPractice();
    renderCategories();

    if (state.autoNextOnCorrect && origKey === q.answer && state.currentIndex < state.filteredList.length - 1) {
      clearTimeout(state.autoNextTimer);
      state.autoNextTimer = setTimeout(() => {
        if (state.mode === "practice" && state.currentIndex < state.filteredList.length - 1) {
          state.currentIndex++;
          renderPractice();
        }
      }, 650);
    }
  }

  // =========================================================================
  // 10. RENDER VIEW 2: THI THỬ BẤM GIỜ (MOCK EXAM)
  // =========================================================================
  function stopExamTimer() {
    if (state.exam.timerId) {
      clearInterval(state.exam.timerId);
      state.exam.timerId = null;
    }
  }

  function formatMMSS(totalSec) {
    const s = Math.max(0, totalSec);
    const mm = String(Math.floor(s / 60)).padStart(2, "0");
    const ss = String(s % 60).padStart(2, "0");
    return `${mm}:${ss}`;
  }

  function renderExamHistory() {
    if (!state.examHistory.length) {
      el.examHistoryBox.classList.add("hidden");
      return;
    }
    el.examHistoryBox.classList.remove("hidden");
    el.examHistoryList.innerHTML = state.examHistory
      .slice(0, 6)
      .map(
        (h) => `
      <div class="exam-history-row">
        <span><strong>${escapeHtml(h.bankLabel)}</strong> • ${h.correct}/${h.total} câu</span>
        <span><strong>${h.score}/10</strong> (${escapeHtml(h.date)})</span>
      </div>`
      )
      .join("");
  }

  function renderExamView() {
    el.examSetup.classList.toggle("hidden", state.exam.status !== "setup");
    el.examRunning.classList.toggle("hidden", state.exam.status !== "running");
    el.examResult.classList.toggle("hidden", state.exam.status !== "result");

    if (state.exam.status === "setup") {
      renderExamHistory();
    } else if (state.exam.status === "running") {
      renderExamQuestion();
    } else if (state.exam.status === "result") {
      renderExamResult();
    }
  }

  function startMockExam() {
    const pool = getBankQuestions();
    if (!pool.length) return;
    const takeCount = Math.min(state.exam.count, pool.length);
    const picked = shuffleArray(pool).slice(0, takeCount);
    const shuffleOpts = Boolean(el.chkExamShuffleOpts && el.chkExamShuffleOpts.checked);

    const optOrders = {};
    picked.forEach((q) => {
      const ks = Object.keys(q.options || {}).filter((k) => q.options[k]);
      optOrders[q.id] = shuffleOpts ? shuffleArray(ks) : ks;
    });

    stopExamTimer();
    state.exam.status = "running";
    state.exam.questions = picked;
    state.exam.optOrders = optOrders;
    state.exam.userAnswers = {};
    state.exam.currentIndex = 0;
    state.exam.remainingSec = state.exam.mins * 60;
    state.exam.reviewFilter = "all";

    el.examTimerText.textContent = formatMMSS(state.exam.remainingSec);
    state.exam.timerId = setInterval(() => {
      state.exam.remainingSec--;
      el.examTimerText.textContent = formatMMSS(state.exam.remainingSec);
      const timerWrap = el.examTimerText.parentElement;
      if (timerWrap) timerWrap.classList.toggle("urgent", state.exam.remainingSec <= 180);
      if (state.exam.remainingSec <= 0) {
        submitMockExam(true);
      }
    }, 1000);

    renderExamView();
  }

  function renderExamQuestion() {
    const qs = state.exam.questions;
    const idx = state.exam.currentIndex;
    const q = qs[idx];
    if (!q) return;

    const answeredCount = Object.keys(state.exam.userAnswers).length;
    el.examAnsweredText.textContent = `Đã làm: ${answeredCount}/${qs.length}`;
    el.examQIndexLabel.textContent = `Câu ${idx + 1}/${qs.length}`;
    el.examQBadges.innerHTML = `
      <span class="bank-pill ${q.bank === "on_them" ? "on-them" : ""}">${q.bank === "quan_trong" ? "🔥 Quan trọng" : "📚 Ôn thêm"}</span>
      <span class="chapter-badge">${escapeHtml(q.chapter)}</span>
    `;
    el.examQText.textContent = q.question;

    const keys = state.exam.optOrders[q.id] || Object.keys(q.options);
    const labels = ["A", "B", "C", "D"];
    const picked = state.exam.userAnswers[q.id];

    el.examOptionsContainer.innerHTML = keys
      .map((origKey, i) => {
        const cls = origKey === picked ? "option-btn selected" : "option-btn";
        return `
          <button class="${cls}" data-exam-key="${origKey}">
            <span class="option-key">${labels[i] || origKey}</span>
            <span class="option-text">${escapeHtml(q.options[origKey])}</span>
          </button>
        `;
      })
      .join("");

    el.btnExamPrev.disabled = idx <= 0;
    el.btnExamNext.disabled = idx >= qs.length - 1;

    el.examQuestionGrid.innerHTML = qs
      .map((item, i) => {
        const cls = ["grid-cell"];
        if (i === idx) cls.push("current");
        if (state.exam.userAnswers[item.id]) cls.push("answered");
        return `<button class="${cls.join(" ")}" data-exam-grid="${i}">${i + 1}</button>`;
      })
      .join("");
  }

  function submitMockExam(autoFromTimeout) {
    const qs = state.exam.questions;
    const answeredCount = Object.keys(state.exam.userAnswers).length;
    if (!autoFromTimeout && answeredCount < qs.length) {
      const ok = window.confirm(
        `Bạn mới làm ${answeredCount}/${qs.length} câu. Bạn có chắc muốn nộp bài ngay không?`
      );
      if (!ok) return;
    }
    stopExamTimer();

    let correct = 0;
    qs.forEach((q) => {
      if (state.exam.userAnswers[q.id] === q.answer) correct++;
    });
    const score = ((correct / qs.length) * 10).toFixed(2);
    const now = new Date();
    const dateStr = `${String(now.getDate()).padStart(2, "0")}/${String(now.getMonth() + 1).padStart(2, "0")} ${String(
      now.getHours()
    ).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

    state.examHistory.unshift({
      bankLabel: BANK_LABELS[state.bank],
      correct,
      total: qs.length,
      score,
      date: dateStr,
    });
    state.examHistory = state.examHistory.slice(0, 12);
    saveState();

    state.exam.status = "result";
    renderExamView();
  }

  function renderExamResult() {
    const qs = state.exam.questions;
    let correct = 0;
    let unanswered = 0;
    qs.forEach((q) => {
      const ua = state.exam.userAnswers[q.id];
      if (!ua) unanswered++;
      else if (ua === q.answer) correct++;
    });
    const wrong = qs.length - correct;
    const scoreNum = (correct / qs.length) * 10;
    const scoreStr = scoreNum.toFixed(2);

    el.examScoreCircle.textContent = scoreStr;
    el.examScoreCircle.className = `exam-score-circle ${scoreNum >= 5 ? "pass" : "fail"}`;
    el.examScoreTitle.textContent =
      scoreNum >= 8.5
        ? "Xuất sắc! Bạn đã sẵn sàng đi thi!"
        : scoreNum >= 7
        ? "Khá tốt! Ôn lại các câu sai là chắc điểm cao."
        : scoreNum >= 5
        ? "Đạt yêu cầu — hãy xem kỹ các câu sai bên dưới."
        : "Cần ôn thêm! Hãy luyện lại các bộ chuyên đề nhé.";
    el.examScoreSummary.textContent = `Đúng ${correct}/${qs.length} câu • Sai ${wrong - unanswered} câu • Bỏ trống ${unanswered} câu.`;

    const items = qs
      .map((q, idx) => ({ q, idx, ua: state.exam.userAnswers[q.id] }))
      .filter((x) => state.exam.reviewFilter === "all" || x.ua !== x.q.answer);

    if (!items.length) {
      el.examReviewList.innerHTML = `<div class="empty-state">🎉 Bạn không sai câu nào trong bài thi này!</div>`;
      return;
    }

    el.examReviewList.innerHTML = items
      .map(({ q, idx, ua }) => {
        const keys = state.exam.optOrders[q.id] || Object.keys(q.options);
        const labels = ["A", "B", "C", "D"];
        const isRight = ua === q.answer;
        const statusBadge = isRight
          ? `<span class="stat-pill stat-correct">✓ Đúng</span>`
          : ua
          ? `<span class="stat-pill stat-wrong">✗ Sai</span>`
          : `<span class="stat-pill stat-wrong">○ Bỏ trống</span>`;
        const optsHtml = keys
          .map((k, i) => {
            let cls = "list-opt";
            if (k === q.answer) cls += " is-correct";
            else if (k === ua) cls += " is-user-wrong";
            return `<div class="${cls}"><strong>${labels[i] || k}.</strong> ${escapeHtml(q.options[k])}</div>`;
          })
          .join("");
        const auditBox =
          isAuditedQuestion(q) && q.note
            ? `<div class="list-audit-box"><strong>${escapeHtml(getAuditBadgeText(q))}:</strong> ${escapeHtml(q.note)}</div>`
            : "";
        return `
          <div class="list-card">
            <div class="list-card-head">
              <div class="badges-row">
                <span class="chapter-badge">Câu ${idx + 1} (Gốc #${q.origNum})</span>
                <span class="type-badge">${escapeHtml(q.chapter)}</span>
              </div>
              ${statusBadge}
            </div>
            <div class="list-card-q">${escapeHtml(q.question)}</div>
            <div class="list-opts">${optsHtml}</div>
            ${auditBox}
          </div>
        `;
      })
      .join("");
  }

  // =========================================================================
  // 11. RENDER VIEW 3: THẺ NHỚ (FLASHCARD)
  // =========================================================================
  function renderFlashcard() {
    const list = state.filteredList;
    renderStats();
    if (!list.length) {
      el.fcBadges.innerHTML = "";
      el.fcQuestion.textContent = "Không có thẻ nào trong bộ lọc hiện tại.";
      el.fcAnswerBox.classList.add("hidden");
      el.btnFcPrev.disabled = true;
      el.btnFcNext.disabled = true;
      return;
    }

    if (state.currentIndex >= list.length) state.currentIndex = 0;
    const q = list[state.currentIndex];
    const auditText = getAuditBadgeText(q);

    el.fcBadges.innerHTML = `
      <span class="bank-pill ${q.bank === "on_them" ? "on-them" : ""}">${q.bank === "quan_trong" ? "🔥 Quan trọng" : "📚 Ôn thêm"}</span>
      <span class="chapter-badge">${escapeHtml(q.chapter)}</span>
      <span class="type-badge">${escapeHtml(TAG_LABELS[q.tags[0]] || "Chuyên đề")}</span>
      <span class="q-id-label">Câu ${q.origNum}</span>
    `;
    el.fcQuestion.textContent = q.question;
    el.fcAnswerBox.classList.toggle("hidden", !state.fcFlipped);
    el.fcAnswerText.textContent = `${q.answer}. ${q.options[q.answer]}`;

    if (auditText && q.note) {
      el.fcAuditNote.textContent = `${auditText}: ${q.note}`;
      el.fcAuditNote.classList.remove("hidden");
    } else {
      el.fcAuditNote.classList.add("hidden");
    }

    const otherHtml = Object.keys(q.options)
      .filter((k) => k !== q.answer)
      .map((k) => `<div>• ${k}. ${escapeHtml(q.options[k])}</div>`)
      .join("");
    el.fcAllOptions.innerHTML = otherHtml;

    el.btnFcPrev.disabled = state.currentIndex <= 0;
    el.btnFcNext.disabled = state.currentIndex >= list.length - 1;
  }

  // =========================================================================
  // 12. RENDER VIEW 4: TRA CỨU & TÌM KIẾM KHÔNG DẤU
  // =========================================================================
  function renderListView() {
    const query = removeAccents((el.searchInput.value || "").trim());
    const hideAns = Boolean(el.chkHideAnswersInList && el.chkHideAnswersInList.checked);
    const onlyAudited = Boolean(el.chkOnlyAuditedInList && el.chkOnlyAuditedInList.checked);

    let list = state.filteredList;
    if (onlyAudited) list = list.filter(isAuditedQuestion);
    if (query) {
      const tokens = query.split(/\s+/).filter(Boolean);
      list = list.filter((q) => tokens.every((t) => q.searchBlob.includes(t)));
    }

    el.listCountInfo.textContent = `Hiển thị ${list.length} / ${state.filteredList.length} câu hỏi`;

    if (!list.length) {
      el.questionsListView.innerHTML = `<div class="empty-state">Không tìm thấy câu hỏi nào khớp với từ khóa "${escapeHtml(
        el.searchInput.value
      )}".</div>`;
      return;
    }

    const html = list
      .map((q) => {
        const auditText = getAuditBadgeText(q);
        const optsHtml = Object.keys(q.options)
          .map((k) => {
            const cls = !hideAns && k === q.answer ? "list-opt is-correct" : "list-opt";
            return `<div class="${cls}"><strong>${k}.</strong> ${escapeHtml(q.options[k])}</div>`;
          })
          .join("");
        const auditBox =
          !hideAns && auditText && q.note
            ? `<div class="list-audit-box"><strong>${escapeHtml(auditText)}:</strong> ${escapeHtml(q.note)}</div>`
            : "";
        return `
          <div class="list-card">
            <div class="list-card-head">
              <div class="badges-row">
                <span class="bank-pill ${q.bank === "on_them" ? "on-them" : ""}">${q.bank === "quan_trong" ? "🔥 Quan trọng" : "📚 Ôn thêm"}</span>
                <span class="chapter-badge">${escapeHtml(q.chapter)}</span>
                <span class="type-badge">Câu ${q.origNum} (${q.id})</span>
                ${auditText ? `<span class="audit-pill">${escapeHtml(auditText)}</span>` : ""}
              </div>
            </div>
            <div class="list-card-q">${escapeHtml(q.question)}</div>
            <div class="list-opts">${optsHtml}</div>
            ${auditBox}
          </div>
        `;
      })
      .join("");
    el.questionsListView.innerHTML = html;
  }

  // =========================================================================
  // 13. RENDER VIEW 5: MẸO NHỚ NHANH & BẢNG ĐÍNH CHÍNH ĐÁP ÁN PDF
  // =========================================================================
  function renderCheatsheet() {
    const bankQs = getBankQuestions();
    const correctedQs = bankQs.filter((q) => q.auditStatus === "corrected" || q.auditStatus === "resolved_multi");
    const filledCount = bankQs.filter((q) => q.auditStatus === "filled").length;

    let html = "";

    // Block 0: Bảng đính chính đáp án sai từ PDF
    html += `
      <div class="cs-block">
        <h3>
          <span>🛠️ Các câu đã ĐÍNH CHÍNH đáp án sai trong PDF (${BANK_LABELS[state.bank]})</span>
          <span class="cat-count">${correctedQs.length} câu sửa${filledCount ? ` + ${filledCount} câu điền dấu *` : ""}</span>
        </h3>
        ${
          correctedQs.length
            ? `<table class="cs-table">
                <thead><tr><th>Câu</th><th>Nội dung câu hỏi</th><th>Đáp án chuẩn (Đính chính)</th></tr></thead>
                <tbody>
                  ${correctedQs
                    .map(
                      (q) => `
                    <tr>
                      <td><strong>#${q.origNum}</strong><br/><small>${q.bank === "quan_trong" ? "QT" : "OT"}</small></td>
                      <td>${escapeHtml(q.question)}</td>
                      <td>
                        <div class="cs-pdf-old">PDF gốc: ${escapeHtml(q.pdfAnswer)}. ${escapeHtml(q.options[q.pdfAnswer] || "")}</div>
                        <div class="cs-ans-highlight">✓ Chuẩn: ${q.answer}. ${escapeHtml(q.options[q.answer])}</div>
                        <small style="color:var(--text-secondary)">${escapeHtml(q.note)}</small>
                      </td>
                    </tr>`
                    )
                    .join("")}
                </tbody>
              </table>`
            : `<p style="color:var(--text-secondary)">Không có câu sai trong kho này.</p>`
        }
      </div>
    `;

    // Thematic cheatsheet tables
    const csGroups = [
      { tag: "date_time", title: "📅 Bộ 1: Bảng Tổng Hợp Mốc Thời Gian, Năm & Giai Đoạn" },
      { tag: "number_count", title: "🔢 Bộ 2: Bảng Tổng Hợp Các Con Số Dễ Nhầm" },
      { tag: "congress_event", title: "🏛️ Bộ 3: Đại Hội, Văn Kiện, Cương Lĩnh & Sự Kiện Lịch Sử" },
      { tag: "hcm_works", title: "📖 Bộ 4: Tác Phẩm, Bài Nói & Trích Dẫn Kinh Điển Của Bác" },
    ];

    csGroups.forEach((g) => {
      const items = bankQs.filter((q) => q.tags.includes(g.tag));
      if (!items.length) return;
      html += `
        <div class="cs-block">
          <h3><span>${g.title}</span><span class="cat-count">${items.length} câu</span></h3>
          <table class="cs-table">
            <thead><tr><th>Câu</th><th>Câu hỏi</th><th>Đáp án đúng</th></tr></thead>
            <tbody>
              ${items
                .map(
                  (q) => `
                <tr>
                  <td><strong>#${q.origNum}</strong></td>
                  <td>${escapeHtml(q.question)}</td>
                  <td class="cs-ans-highlight">${q.answer}. ${escapeHtml(q.options[q.answer])}</td>
                </tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>
      `;
    });

    el.cheatsheetContainer.innerHTML = html;
  }

  // =========================================================================
  // 14. CHUYỂN CHẾ ĐỘ & CẬP NHẬT TOÀN BỘ GIAO DIỆN
  // =========================================================================
  function switchMode(newMode) {
    if (state.mode === "exam" && newMode !== "exam" && state.exam.status === "running") {
      const ok = window.confirm("Bạn đang làm bài thi thử. Rời khỏi chế độ này sẽ dừng đồng hồ. Tiếp tục?");
      if (!ok) return;
      stopExamTimer();
      state.exam.status = "setup";
    }
    state.mode = newMode;
    el.modeBtns.forEach((btn) => btn.classList.toggle("active", btn.dataset.mode === newMode));
    el.viewPractice.classList.toggle("hidden", newMode !== "practice");
    el.viewExam.classList.toggle("hidden", newMode !== "exam");
    el.viewFlashcard.classList.toggle("hidden", newMode !== "flashcard");
    el.viewList.classList.toggle("hidden", newMode !== "list");
    el.viewCheatsheet.classList.toggle("hidden", newMode !== "cheatsheet");

    renderCurrentView();
    closeSidebar();
  }

  function switchBank(newBank) {
    if (!BANK_LABELS[newBank]) return;
    if (state.mode === "exam" && state.exam.status === "running") {
      const ok = window.confirm("Đổi kho đề sẽ dừng bài thi thử hiện tại. Tiếp tục?");
      if (!ok) return;
      stopExamTimer();
      state.exam.status = "setup";
    }
    state.bank = newBank;
    state.chapter = "ALL";
    state.category = "all";
    state.currentIndex = 0;
    state.fcFlipped = false;
    saveState();

    rebuildFilteredList(false);
    renderBankButtons();
    renderChapters();
    renderCategories();
    renderCurrentView();
  }

  function renderCurrentView() {
    renderStats();
    if (state.mode === "practice") renderPractice();
    else if (state.mode === "exam") renderExamView();
    else if (state.mode === "flashcard") renderFlashcard();
    else if (state.mode === "list") renderListView();
    else if (state.mode === "cheatsheet") renderCheatsheet();
  }

  function retryWrongQuestions() {
    const bankQs = getBankQuestions();
    const wrongIds = bankQs.filter((q) => state.answers[q.id] && state.answers[q.id] !== q.answer).map((q) => q.id);
    if (!wrongIds.length) {
      window.alert("Bạn chưa có câu nào làm sai trong kho này!");
      return;
    }
    wrongIds.forEach((id) => {
      delete state.answers[id];
    });
    saveState();

    state.category = "all";
    state.chapter = "ALL";
    state.filteredList = wrongIds.map((id) => QUESTIONS_BY_ID[id]).filter(Boolean);
    state.currentIndex = 0;
    state.fcFlipped = false;
    renderCategories();
    renderChapters();
    switchMode("practice");
    el.currentSetBadge.textContent = `🔁 Làm lại ${wrongIds.length} câu sai`;
  }

  // =========================================================================
  // 15. GẮN SỰ KIỆN (CLICK, KEYBOARD, TOUCH SWIPE)
  // =========================================================================
  function bindEvents() {
    // Sidebar mobile
    if (el.btnToggleSidebar) el.btnToggleSidebar.addEventListener("click", openSidebar);
    if (el.btnCloseSidebar) el.btnCloseSidebar.addEventListener("click", closeSidebar);
    if (el.sidebarBackdrop) el.sidebarBackdrop.addEventListener("click", closeSidebar);

    // Bank switchers
    el.bankBtns.forEach((btn) => btn.addEventListener("click", () => switchBank(btn.dataset.bank)));
    el.quickBankTabs.forEach((tab) => tab.addEventListener("click", () => switchBank(tab.dataset.bank)));

    // Mode switchers
    el.modeBtns.forEach((btn) => btn.addEventListener("click", () => switchMode(btn.dataset.mode)));

    // Categories
    el.categoryList.addEventListener("click", (e) => {
      const btn = e.target.closest(".cat-item");
      if (!btn) return;
      state.category = btn.dataset.cat;
      state.currentIndex = 0;
      state.fcFlipped = false;
      rebuildFilteredList(false);
      renderCategories();
      if (state.mode === "exam" || state.mode === "cheatsheet") switchMode("practice");
      else renderCurrentView();
      closeSidebar();
    });

    // Chapters
    el.chapterList.addEventListener("click", (e) => {
      const btn = e.target.closest(".cat-item");
      if (!btn) return;
      state.chapter = btn.dataset.chapter;
      state.currentIndex = 0;
      state.fcFlipped = false;
      rebuildFilteredList(false);
      renderChapters();
      renderCategories();
      if (state.mode === "exam" || state.mode === "cheatsheet") switchMode("practice");
      else renderCurrentView();
      closeSidebar();
    });

    // Practice options
    el.optionsContainer.addEventListener("click", (e) => {
      const btn = e.target.closest(".option-btn");
      if (!btn || btn.disabled) return;
      selectPracticeOption(btn.dataset.origKey);
    });

    // Prev / Next
    el.btnPrev.addEventListener("click", () => {
      if (state.currentIndex > 0) {
        state.currentIndex--;
        renderPractice();
      }
    });
    el.btnNext.addEventListener("click", () => {
      if (state.currentIndex < state.filteredList.length - 1) {
        state.currentIndex++;
        renderPractice();
      }
    });

    // Star button
    el.btnStarQuestion.addEventListener("click", () => {
      const q = state.filteredList[state.currentIndex];
      if (!q) return;
      if (state.starred[q.id]) delete state.starred[q.id];
      else state.starred[q.id] = true;
      saveState();
      renderPractice();
      renderCategories();
    });

    // Question grid jump
    el.questionGrid.addEventListener("click", (e) => {
      const cell = e.target.closest(".grid-cell");
      if (!cell) return;
      state.currentIndex = Number(cell.dataset.gridIdx) || 0;
      renderPractice();
    });

    // Retry wrong
    el.btnRetryWrongSidebar.addEventListener("click", retryWrongQuestions);
    el.btnRetryWrongTop.addEventListener("click", retryWrongQuestions);

    // Shuffle questions
    el.btnShuffle.addEventListener("click", () => {
      state.shuffleQuestions = !state.shuffleQuestions;
      el.btnShuffle.classList.toggle("active-toggle", state.shuffleQuestions);
      el.btnShuffle.textContent = state.shuffleQuestions ? "🔀 Đảo thứ tự câu: Bật" : "🔀 Đảo thứ tự câu";
      state.currentIndex = 0;
      rebuildFilteredList(false);
      renderCurrentView();
    });

    // Shuffle options
    el.btnShuffleOptions.addEventListener("click", () => {
      state.shuffleOptions = !state.shuffleOptions;
      state.optionOrderCache = Object.create(null);
      el.btnShuffleOptions.classList.toggle("active-toggle", state.shuffleOptions);
      el.btnShuffleOptions.textContent = state.shuffleOptions ? "🔄 Đảo đáp án A/B/C/D: Bật" : "🔄 Đảo đáp án A/B/C/D";
      saveState();
      renderCurrentView();
    });

    // Auto next toggle (sidebar + quick button)
    const toggleAutoNext = () => {
      state.autoNextOnCorrect = !state.autoNextOnCorrect;
      saveState();
      updateAutoNextButtons();
    };
    el.btnAutoNextToggle.addEventListener("click", toggleAutoNext);
    el.btnAutoNextQuick.addEventListener("click", toggleAutoNext);

    // Theme toggle
    el.btnThemeToggle.addEventListener("click", () => {
      state.theme = state.theme === "dark" ? "light" : "dark";
      saveState();
      applyTheme();
    });

    // Reset progress
    el.btnResetProgress.addEventListener("click", () => {
      const ok = window.confirm(
        `Xóa toàn bộ lịch sử làm bài (đúng/sai) của kho "${BANK_LABELS[state.bank]}"? (Các câu đánh dấu sao vẫn giữ nguyên)`
      );
      if (!ok) return;
      getBankQuestions().forEach((q) => {
        delete state.answers[q.id];
      });
      saveState();
      rebuildFilteredList(false);
      renderCategories();
      renderCurrentView();
    });

    // Flashcard events
    const flipCard = () => {
      state.fcFlipped = !state.fcFlipped;
      renderFlashcard();
    };
    el.flashcardBox.addEventListener("click", flipCard);
    el.btnFcFlip.addEventListener("click", flipCard);
    el.btnFcPrev.addEventListener("click", () => {
      if (state.currentIndex > 0) {
        state.currentIndex--;
        state.fcFlipped = false;
        renderFlashcard();
      }
    });
    el.btnFcNext.addEventListener("click", () => {
      if (state.currentIndex < state.filteredList.length - 1) {
        state.currentIndex++;
        state.fcFlipped = false;
        renderFlashcard();
      }
    });

    // Search & list toggles
    el.searchInput.addEventListener("input", renderListView);
    el.chkHideAnswersInList.addEventListener("change", renderListView);
    el.chkOnlyAuditedInList.addEventListener("change", renderListView);

    // Mock exam config & actions
    el.examCountGroup.addEventListener("click", (e) => {
      const btn = e.target.closest(".exam-pill");
      if (!btn) return;
      state.exam.count = Number(btn.dataset.count) || 40;
      el.examCountGroup.querySelectorAll(".exam-pill").forEach((b) => b.classList.toggle("active", b === btn));
    });
    el.examTimeGroup.addEventListener("click", (e) => {
      const btn = e.target.closest(".exam-pill");
      if (!btn) return;
      state.exam.mins = Number(btn.dataset.mins) || 30;
      el.examTimeGroup.querySelectorAll(".exam-pill").forEach((b) => b.classList.toggle("active", b === btn));
    });
    el.btnStartExam.addEventListener("click", startMockExam);
    el.btnSubmitExam.addEventListener("click", () => submitMockExam(false));
    el.examOptionsContainer.addEventListener("click", (e) => {
      const btn = e.target.closest(".option-btn");
      if (!btn) return;
      const q = state.exam.questions[state.exam.currentIndex];
      if (!q) return;
      state.exam.userAnswers[q.id] = btn.dataset.examKey;
      renderExamQuestion();
    });
    el.btnExamPrev.addEventListener("click", () => {
      if (state.exam.currentIndex > 0) {
        state.exam.currentIndex--;
        renderExamQuestion();
      }
    });
    el.btnExamNext.addEventListener("click", () => {
      if (state.exam.currentIndex < state.exam.questions.length - 1) {
        state.exam.currentIndex++;
        renderExamQuestion();
      }
    });
    el.examQuestionGrid.addEventListener("click", (e) => {
      const cell = e.target.closest(".grid-cell");
      if (!cell) return;
      state.exam.currentIndex = Number(cell.dataset.examGrid) || 0;
      renderExamQuestion();
    });
    el.btnExamNew.addEventListener("click", () => {
      state.exam.status = "setup";
      renderExamView();
    });
    el.btnExamFilterWrong.addEventListener("click", () => {
      state.exam.reviewFilter = "wrong";
      renderExamResult();
    });
    el.btnExamFilterAll.addEventListener("click", () => {
      state.exam.reviewFilter = "all";
      renderExamResult();
    });

    // Touch swipe left / right on mobile (Practice & Flashcard)
    let touchStartX = 0;
    let touchStartY = 0;
    function attachSwipe(node, onSwipeLeft, onSwipeRight) {
      if (!node) return;
      node.addEventListener(
        "touchstart",
        (e) => {
          if (!e.changedTouches || !e.changedTouches[0]) return;
          touchStartX = e.changedTouches[0].clientX;
          touchStartY = e.changedTouches[0].clientY;
        },
        { passive: true }
      );
      node.addEventListener(
        "touchend",
        (e) => {
          if (!e.changedTouches || !e.changedTouches[0]) return;
          const dx = e.changedTouches[0].clientX - touchStartX;
          const dy = e.changedTouches[0].clientY - touchStartY;
          if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
            if (dx < 0) onSwipeLeft();
            else onSwipeRight();
          }
        },
        { passive: true }
      );
    }

    attachSwipe(
      el.quizCard,
      () => {
        if (state.currentIndex < state.filteredList.length - 1) {
          state.currentIndex++;
          renderPractice();
        }
      },
      () => {
        if (state.currentIndex > 0) {
          state.currentIndex--;
          renderPractice();
        }
      }
    );

    attachSwipe(
      el.flashcardBox,
      () => {
        if (state.currentIndex < state.filteredList.length - 1) {
          state.currentIndex++;
          state.fcFlipped = false;
          renderFlashcard();
        }
      },
      () => {
        if (state.currentIndex > 0) {
          state.currentIndex--;
          state.fcFlipped = false;
          renderFlashcard();
        }
      }
    );

    // Keyboard shortcuts
    document.addEventListener("keydown", (e) => {
      const tag = (e.target && e.target.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA") return;

      if (state.mode === "practice") {
        const q = state.filteredList[state.currentIndex];
        if (!q) return;
        const keyMap = { "1": 0, "2": 1, "3": 2, "4": 3, a: 0, b: 1, c: 2, d: 3 };
        const kLow = e.key.toLowerCase();
        if (kLow in keyMap) {
          const dispKeys = getOptionKeysForQuestion(q);
          const origKey = dispKeys[keyMap[kLow]];
          if (origKey) selectPracticeOption(origKey);
        } else if (e.key === "ArrowRight" || e.key === " ") {
          e.preventDefault();
          if (state.currentIndex < state.filteredList.length - 1) {
            state.currentIndex++;
            renderPractice();
          }
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          if (state.currentIndex > 0) {
            state.currentIndex--;
            renderPractice();
          }
        } else if (kLow === "s") {
          el.btnStarQuestion.click();
        }
      } else if (state.mode === "flashcard") {
        if (e.key === " ") {
          e.preventDefault();
          state.fcFlipped = !state.fcFlipped;
          renderFlashcard();
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          if (state.currentIndex < state.filteredList.length - 1) {
            state.currentIndex++;
            state.fcFlipped = false;
            renderFlashcard();
          }
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          if (state.currentIndex > 0) {
            state.currentIndex--;
            state.fcFlipped = false;
            renderFlashcard();
          }
        }
      }
    });
  }

  // =========================================================================
  // 16. KHỞI CHẠY LẦN ĐẦU
  // =========================================================================
  function init() {
    applyTheme();
    updateAutoNextButtons();
    if (state.shuffleOptions && el.btnShuffleOptions) {
      el.btnShuffleOptions.classList.add("active-toggle");
      el.btnShuffleOptions.textContent = "🔄 Đảo đáp án A/B/C/D: Bật";
    }
    if (el.brandSubtitle && window.TTHCM_META) {
      el.brandSubtitle.textContent = `${window.TTHCM_META.totalCount} câu đã kiểm duyệt 100%`;
    }
    rebuildFilteredList(false);
    renderBankButtons();
    renderChapters();
    renderCategories();
    bindEvents();
    renderCurrentView();
  }

  // Expose lightweight debug hook for automated verification
  window.__TTHCM_APP__ = {
    getStats: () => ({
      total: ALL_QUESTIONS.length,
      quanTrong: getBankQuestions("quan_trong").length,
      onThem: getBankQuestions("on_them").length,
      untagged: ALL_QUESTIONS.filter((q) => !q.tags || q.tags.length === 0).length,
      invalidAnswers: ALL_QUESTIONS.filter((q) => !q.options || !q.options[q.answer]).length,
      tagCounts: CATEGORIES.filter((c) => !["all", "wrong_only", "starred_only"].includes(c.id)).reduce((acc, c) => {
        acc[c.id] = ALL_QUESTIONS.filter((q) => matchesCategory(q, c.id)).length;
        return acc;
      }, {}),
    }),
  };

  init();
})();
