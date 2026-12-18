(() => {
  const POSTS_KEY = "community_board_posts_v1";
  const THEME_KEY = "community_board_theme_v1";
  const AUTHOR_KEY = "community_board_author_v1";

  function createSeedPosts() {
    const now = Date.now();
    return [
      {
        id: "seed-1",
        author: "민수",
        category: "정보공유",
        title: "HTML · CSS · JS만으로 커뮤니티 게시판 만들기 복습 팁!",
        content:
          "지난 시간에 만든 사이트처럼 이번에는 글을 쓰고 읽을 수 있는 게시판을 연습해 보고 있어요.\n\n1. index.html에는 시맨틱 태그와 모달 구조 잡기\n2. style.css에는 CSS 변수로 라이트/다크 모드 깔끔하게 분리하기\n3. main.js에는 textContent를 사용해 안전하게 렌더링하기\n\n다들 오늘 실습 화이팅입니다!",
        createdAt: now - 1000 * 60 * 42,
        views: 28,
        likes: 9,
        likedByMe: false,
        comments: [
          {
            id: "c-101",
            author: "지은",
            text: "정리 진짜 깔끔하네요! CSS 변수 쓰는 거 저도 복습해야겠어요.",
            createdAt: now - 1000 * 60 * 25,
          },
          {
            id: "c-102",
            author: "현우",
            text: "검색이랑 좋아요 기능까지 같이 테스트해 보니 재밌어요 👍",
            createdAt: now - 1000 * 60 * 12,
          },
        ],
      },
      {
        id: "seed-2",
        author: "서연",
        category: "질문",
        title: "다른 컴퓨터에서도 내가 쓴 글을 보려면 어떻게 해야 하나요?",
        content:
          "지금은 브라우저의 localStorage에 저장되는 구조인데, 실제로 친구 컴퓨터에서도 제가 올린 글을 보게 하려면 백엔드 서버나 DB가 필요한가요?\n\n입문자가 붙이기 쉬운 무료 DB 서비스 추천해 주실 분 계신가요?",
        createdAt: now - 1000 * 60 * 135,
        views: 41,
        likes: 6,
        likedByMe: false,
        comments: [
          {
            id: "c-201",
            author: "개발새발",
            text: "맞아요! Supabase나 Firebase Firestore를 연결하면 별도 백엔드 서버 없이도 바로 실시간 공유가 가능합니다.",
            createdAt: now - 1000 * 60 * 95,
          },
        ],
      },
      {
        id: "seed-3",
        author: "태양",
        category: "후기",
        title: "GitHub Pages로 정적 웹사이트 배포해 본 후기",
        content:
          "index.html, style.css, main.js 세 파일을 GitHub 저장소에 push하고 Settings -> Pages에서 main 브랜치를 선택했더니 몇 분 만에 바로 인터넷 주소가 생겼어요.\n\n직접 만든 사이트가 주소로 열리니까 뿌듯합니다!",
        createdAt: now - 1000 * 60 * 60 * 5,
        views: 64,
        likes: 14,
        likedByMe: true,
        comments: [],
      },
      {
        id: "seed-4",
        author: "하늘",
        category: "자유",
        title: "다크 모드 켜고 글 읽어보니까 눈이 훨씬 편하네요 🌙",
        content:
          "밤에 코딩할 때는 역시 다크 모드가 최고인 것 같아요. 여러분은 화이트 모드와 다크 모드 중에 어떤 걸 더 자주 쓰시나요?",
        createdAt: now - 1000 * 60 * 60 * 19,
        views: 53,
        likes: 11,
        likedByMe: false,
        comments: [
          {
            id: "c-401",
            author: "유진",
            text: "낮엔 화이트, 밤엔 다크 모드로 바꿔가며 씁니다!",
            createdAt: now - 1000 * 60 * 60 * 14,
          },
        ],
      },
    ];
  }

  const state = {
    posts: loadPosts(),
    category: "전체",
    search: "",
    sort: "latest",
    editingPostId: null,
    activeDetailId: null,
  };

  // DOM Elements
  const lightModeBtn = document.getElementById("lightModeBtn");
  const darkModeBtn = document.getElementById("darkModeBtn");
  const openWriteBtn = document.getElementById("openWriteBtn");
  const searchInput = document.getElementById("searchInput");
  const sortSelect = document.getElementById("sortSelect");
  const categoryTabs = document.getElementById("categoryTabs");
  const postCountText = document.getElementById("postCountText");
  const resetDemoBtn = document.getElementById("resetDemoBtn");
  const postFeed = document.getElementById("postFeed");

  // Write Modal
  const writeModal = document.getElementById("writeModal");
  const writeModalTitle = document.getElementById("writeModalTitle");
  const closeWriteBtn = document.getElementById("closeWriteBtn");
  const cancelWriteBtn = document.getElementById("cancelWriteBtn");
  const postForm = document.getElementById("postForm");
  const authorInput = document.getElementById("authorInput");
  const categoryInput = document.getElementById("categoryInput");
  const titleInput = document.getElementById("titleInput");
  const contentInput = document.getElementById("contentInput");
  const formError = document.getElementById("formError");
  const submitPostBtn = document.getElementById("submitPostBtn");

  // Detail Modal
  const detailModal = document.getElementById("detailModal");
  const closeDetailBtn = document.getElementById("closeDetailBtn");
  const detailCategory = document.getElementById("detailCategory");
  const detailTime = document.getElementById("detailTime");
  const detailTitle = document.getElementById("detailTitle");
  const detailAvatar = document.getElementById("detailAvatar");
  const detailAuthor = document.getElementById("detailAuthor");
  const detailViews = document.getElementById("detailViews");
  const detailBody = document.getElementById("detailBody");
  const detailLikeBtn = document.getElementById("detailLikeBtn");
  const editPostBtn = document.getElementById("editPostBtn");
  const deletePostBtn = document.getElementById("deletePostBtn");
  const commentCountBadge = document.getElementById("commentCountBadge");
  const commentForm = document.getElementById("commentForm");
  const commentAuthorInput = document.getElementById("commentAuthorInput");
  const commentTextInput = document.getElementById("commentTextInput");
  const commentList = document.getElementById("commentList");

  const toastEl = document.getElementById("toast");

  // --- Theme ---
  function applyTheme(theme, persist = true) {
    const isDark = theme === "dark";
    document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
    lightModeBtn.classList.toggle("active", !isDark);
    lightModeBtn.setAttribute("aria-pressed", String(!isDark));
    darkModeBtn.classList.toggle("active", isDark);
    darkModeBtn.setAttribute("aria-pressed", String(isDark));
    if (persist) {
      try {
        localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
      } catch {
        // ignore storage failure
      }
    }
  }

  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "dark" || saved === "light") {
      applyTheme(saved, false);
    } else {
      const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
      applyTheme(prefersDark ? "dark" : "light", false);
    }
  } catch {
    applyTheme("light", false);
  }

  // --- Storage ---
  function loadPosts() {
    try {
      const raw = localStorage.getItem(POSTS_KEY);
      if (!raw) {
        const seeded = createSeedPosts();
        localStorage.setItem(POSTS_KEY, JSON.stringify(seeded));
        return seeded;
      }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : createSeedPosts();
    } catch {
      return createSeedPosts();
    }
  }

  function savePosts() {
    try {
      localStorage.setItem(POSTS_KEY, JSON.stringify(state.posts));
    } catch {
      // ignore storage quota errors
    }
  }

  function loadSavedAuthor() {
    try {
      return localStorage.getItem(AUTHOR_KEY) || "";
    } catch {
      return "";
    }
  }

  function saveAuthor(name) {
    try {
      localStorage.setItem(AUTHOR_KEY, name);
    } catch {
      // ignore
    }
  }

  // --- Helpers ---
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2200);
  }

  function formatRelativeTime(ts) {
    const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
    if (diffSec < 60) return "방금 전";
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}분 전`;
    const diffHour = Math.floor(diffMin / 60);
    if (diffHour < 24) return `${diffHour}시간 전`;
    const diffDay = Math.floor(diffHour / 24);
    if (diffDay < 7) return `${diffDay}일 전`;
    const d = new Date(ts);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}.${mm}.${dd}`;
  }

  function getAvatarLetter(name) {
    const trimmed = (name || "?").trim();
    return trimmed ? trimmed.charAt(0).toUpperCase() : "?";
  }

  function getAvatarColor(name) {
    const gradients = [
      "linear-gradient(135deg, #2563eb, #6366f1)",
      "linear-gradient(135deg, #059669, #10b981)",
      "linear-gradient(135deg, #d97706, #f59e0b)",
      "linear-gradient(135deg, #db2777, #e11d48)",
      "linear-gradient(135deg, #7c3aed, #a855f7)",
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
    }
    return gradients[hash % gradients.length];
  }

  // --- Filtering & Sorting ---
  function getVisiblePosts() {
    const q = state.search.trim().toLowerCase();
    const filtered = state.posts.filter((post) => {
      if (state.category !== "전체" && post.category !== state.category) return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.content.toLowerCase().includes(q) ||
        post.author.toLowerCase().includes(q)
      );
    });

    return filtered.slice().sort((a, b) => {
      if (state.sort === "likes") return b.likes - a.likes || b.createdAt - a.createdAt;
      if (state.sort === "comments") return b.comments.length - a.comments.length || b.createdAt - a.createdAt;
      if (state.sort === "views") return b.views - a.views || b.createdAt - a.createdAt;
      return b.createdAt - a.createdAt;
    });
  }

  // --- Render Feed ---
  function renderFeed() {
    const posts = getVisiblePosts();
    postCountText.textContent = `총 ${posts.length}개의 글`;
    postFeed.innerHTML = "";

    if (posts.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      const h3 = document.createElement("h3");
      h3.textContent = "표시할 게시글이 없습니다";
      const p = document.createElement("p");
      p.textContent = "검색어를 바꾸거나 첫 번째 글을 직접 작성해 보세요!";
      empty.appendChild(h3);
      empty.appendChild(p);
      postFeed.appendChild(empty);
      return;
    }

    posts.forEach((post) => {
      const card = document.createElement("article");
      card.className = "card post-card";
      card.tabIndex = 0;
      card.setAttribute("role", "button");
      card.setAttribute("aria-label", `${post.title} 글 자세히 보기`);

      const top = document.createElement("div");
      top.className = "post-card-top";

      const badge = document.createElement("span");
      badge.className = "badge";
      badge.dataset.cat = post.category;
      badge.textContent = post.category;

      const time = document.createElement("span");
      time.className = "post-time";
      time.textContent = formatRelativeTime(post.createdAt);

      top.appendChild(badge);
      top.appendChild(time);

      const title = document.createElement("h2");
      title.className = "post-title";
      title.textContent = post.title;

      const excerpt = document.createElement("p");
      excerpt.className = "post-excerpt";
      excerpt.textContent = post.content;

      const footer = document.createElement("div");
      footer.className = "post-card-footer";

      const authorWrap = document.createElement("div");
      authorWrap.className = "author-info";

      const avatar = document.createElement("span");
      avatar.className = "avatar";
      avatar.style.background = getAvatarColor(post.author);
      avatar.textContent = getAvatarLetter(post.author);

      const authorName = document.createElement("span");
      authorName.className = "author-name";
      authorName.textContent = post.author;

      authorWrap.appendChild(avatar);
      authorWrap.appendChild(authorName);

      const stats = document.createElement("div");
      stats.className = "post-stats";

      const viewStat = document.createElement("span");
      viewStat.textContent = `👁️ ${post.views}`;
      const likeStat = document.createElement("span");
      likeStat.textContent = `${post.likedByMe ? "❤️" : "🤍"} ${post.likes}`;
      const commentStat = document.createElement("span");
      commentStat.textContent = `💬 ${post.comments.length}`;

      stats.appendChild(viewStat);
      stats.appendChild(likeStat);
      stats.appendChild(commentStat);

      footer.appendChild(authorWrap);
      footer.appendChild(stats);

      card.appendChild(top);
      card.appendChild(title);
      card.appendChild(excerpt);
      card.appendChild(footer);

      const open = () => openDetailModal(post.id);
      card.addEventListener("click", open);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      });

      postFeed.appendChild(card);
    });
  }

  // --- Write / Edit Modal ---
  function openWriteModal(editPost = null) {
    formError.classList.remove("show");
    formError.textContent = "";

    if (editPost) {
      state.editingPostId = editPost.id;
      writeModalTitle.textContent = "글 수정하기";
      submitPostBtn.textContent = "수정 저장";
      authorInput.value = editPost.author;
      categoryInput.value = editPost.category;
      titleInput.value = editPost.title;
      contentInput.value = editPost.content;
    } else {
      state.editingPostId = null;
      writeModalTitle.textContent = "새 글 작성하기";
      submitPostBtn.textContent = "글 올리기";
      postForm.reset();
      authorInput.value = loadSavedAuthor();
      categoryInput.value = state.category !== "전체" ? state.category : "자유";
    }

    writeModal.hidden = false;
    (editPost ? titleInput : authorInput.value ? titleInput : authorInput).focus();
  }

  function closeWriteModal() {
    writeModal.hidden = true;
    state.editingPostId = null;
  }

  function handlePostSubmit(e) {
    e.preventDefault();
    const author = authorInput.value.trim();
    const category = categoryInput.value;
    const title = titleInput.value.trim();
    const content = contentInput.value.trim();

    if (!author || !title || !content) {
      formError.textContent = "닉네임, 제목, 본문을 모두 입력해 주세요.";
      formError.classList.add("show");
      return;
    }

    saveAuthor(author);

    if (state.editingPostId) {
      const target = state.posts.find((p) => p.id === state.editingPostId);
      if (target) {
        target.author = author;
        target.category = category;
        target.title = title;
        target.content = content;
        savePosts();
        renderFeed();
        if (state.activeDetailId === target.id) {
          renderDetailContent(target);
        }
        showToast("게시글을 수정했습니다.");
      }
      closeWriteModal();
      return;
    }

    const newPost = {
      id: `post-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      author,
      category,
      title,
      content,
      createdAt: Date.now(),
      views: 1,
      likes: 0,
      likedByMe: false,
      comments: [],
    };

    state.posts.unshift(newPost);
    savePosts();
    closeWriteModal();
    renderFeed();
    showToast("새 글이 등록되었습니다!");
  }

  // --- Detail Modal & Comments ---
  function openDetailModal(postId) {
    const post = state.posts.find((p) => p.id === postId);
    if (!post) return;

    post.views += 1;
    savePosts();
    renderFeed();

    state.activeDetailId = post.id;
    renderDetailContent(post);
    commentAuthorInput.value = loadSavedAuthor();
    commentTextInput.value = "";
    detailModal.hidden = false;
  }

  function closeDetailModal() {
    detailModal.hidden = true;
    state.activeDetailId = null;
  }

  function renderDetailContent(post) {
    detailCategory.textContent = post.category;
    detailCategory.dataset.cat = post.category;
    detailTime.textContent = formatRelativeTime(post.createdAt);
    detailTitle.textContent = post.title;

    detailAvatar.style.background = getAvatarColor(post.author);
    detailAvatar.textContent = getAvatarLetter(post.author);
    detailAuthor.textContent = post.author;
    detailViews.textContent = `👁️ 조회 ${post.views}`;
    detailBody.textContent = post.content;

    detailLikeBtn.setAttribute("aria-pressed", String(Boolean(post.likedByMe)));
    detailLikeBtn.innerHTML = "";
    const heart = document.createTextNode(`${post.likedByMe ? "❤️" : "🤍"} 좋아요 `);
    const countSpan = document.createElement("span");
    countSpan.textContent = String(post.likes);
    detailLikeBtn.appendChild(heart);
    detailLikeBtn.appendChild(countSpan);

    renderComments(post);
  }

  function renderComments(post) {
    commentCountBadge.textContent = String(post.comments.length);
    commentList.innerHTML = "";

    if (post.comments.length === 0) {
      const empty = document.createElement("div");
      empty.className = "comment-empty";
      empty.textContent = "아직 댓글이 없습니다. 첫 번째 댓글을 남겨보세요!";
      commentList.appendChild(empty);
      return;
    }

    post.comments.forEach((comment) => {
      const item = document.createElement("div");
      item.className = "comment-item";

      const top = document.createElement("div");
      top.className = "comment-top";

      const meta = document.createElement("div");
      meta.className = "comment-meta";
      const strong = document.createElement("strong");
      strong.textContent = comment.author;
      const time = document.createElement("span");
      time.textContent = formatRelativeTime(comment.createdAt);
      meta.appendChild(strong);
      meta.appendChild(time);

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "text-btn";
      delBtn.textContent = "삭제";
      delBtn.addEventListener("click", () => {
        post.comments = post.comments.filter((c) => c.id !== comment.id);
        savePosts();
        renderComments(post);
        renderFeed();
        showToast("댓글을 삭제했습니다.");
      });

      top.appendChild(meta);
      top.appendChild(delBtn);

      const text = document.createElement("p");
      text.className = "comment-text";
      text.textContent = comment.text;

      item.appendChild(top);
      item.appendChild(text);
      commentList.appendChild(item);
    });
  }

  // --- Event Listeners ---
  lightModeBtn.addEventListener("click", () => {
    applyTheme("light");
    showToast("화이트 모드로 전환했습니다.");
  });

  darkModeBtn.addEventListener("click", () => {
    applyTheme("dark");
    showToast("다크 모드로 전환했습니다.");
  });

  openWriteBtn.addEventListener("click", () => openWriteModal(null));
  closeWriteBtn.addEventListener("click", closeWriteModal);
  cancelWriteBtn.addEventListener("click", closeWriteModal);
  postForm.addEventListener("submit", handlePostSubmit);

  writeModal.addEventListener("click", (e) => {
    if (e.target === writeModal) closeWriteModal();
  });

  closeDetailBtn.addEventListener("click", closeDetailModal);
  detailModal.addEventListener("click", (e) => {
    if (e.target === detailModal) closeDetailModal();
  });

  detailLikeBtn.addEventListener("click", () => {
    const post = state.posts.find((p) => p.id === state.activeDetailId);
    if (!post) return;
    post.likedByMe = !post.likedByMe;
    post.likes = Math.max(0, post.likes + (post.likedByMe ? 1 : -1));
    savePosts();
    renderDetailContent(post);
    renderFeed();
  });

  editPostBtn.addEventListener("click", () => {
    const post = state.posts.find((p) => p.id === state.activeDetailId);
    if (!post) return;
    openWriteModal(post);
  });

  deletePostBtn.addEventListener("click", () => {
    const post = state.posts.find((p) => p.id === state.activeDetailId);
    if (!post) return;
    if (!window.confirm("이 게시글을 정말 삭제할까요?")) return;
    state.posts = state.posts.filter((p) => p.id !== post.id);
    savePosts();
    closeDetailModal();
    renderFeed();
    showToast("게시글을 삭제했습니다.");
  });

  commentForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const post = state.posts.find((p) => p.id === state.activeDetailId);
    if (!post) return;

    const author = commentAuthorInput.value.trim();
    const text = commentTextInput.value.trim();
    if (!author || !text) {
      showToast("닉네임과 댓글 내용을 모두 입력해 주세요.");
      return;
    }

    saveAuthor(author);
    post.comments.push({
      id: `c-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      author,
      text,
      createdAt: Date.now(),
    });
    savePosts();
    commentTextInput.value = "";
    renderComments(post);
    renderFeed();
    showToast("댓글이 등록되었습니다!");
  });

  categoryTabs.addEventListener("click", (e) => {
    const btn = e.target.closest(".cat-tab");
    if (!btn) return;
    state.category = btn.dataset.category;
    categoryTabs.querySelectorAll(".cat-tab").forEach((el) => {
      el.classList.toggle("active", el === btn);
    });
    renderFeed();
  });

  searchInput.addEventListener("input", () => {
    state.search = searchInput.value;
    renderFeed();
  });

  sortSelect.addEventListener("change", () => {
    state.sort = sortSelect.value;
    renderFeed();
  });

  resetDemoBtn.addEventListener("click", () => {
    if (!window.confirm("현재 저장된 글을 초기 예시 글로 되돌릴까요?")) return;
    state.posts = createSeedPosts();
    savePosts();
    renderFeed();
    showToast("예시 글을 복원했습니다.");
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (!writeModal.hidden) {
      closeWriteModal();
    } else if (!detailModal.hidden) {
      closeDetailModal();
    }
  });

  // Init
  renderFeed();
})();
