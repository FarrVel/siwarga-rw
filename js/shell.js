(function (global) {
  let toastTimer = null;

  function showToast(msg) {
    let el = document.getElementById("siwarga-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "siwarga-toast";
      el.className = "toast";
      el.setAttribute("role", "status");
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  function initShell(options) {
    const opts = options || {};
    const user = SiWarga.getAuth();
    if (!user) {
      window.location.href = "login.html";
      return null;
    }

    const data = SiWarga.load();
    const stats = SiWarga.computeStats(data);
    const active = opts.activeNav || "dashboard";

    const sidebarHtml = `
      <div class="sidebar-backdrop" id="sidebarBackdrop"></div>
      <aside class="sidebar" id="sidebar">
        <div class="brand-row">
          <a href="index.html" class="brand">
            <span class="brand-mark" aria-hidden="true">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/></svg>
            </span>
            <span class="brand-name">SiWarga RW</span>
          </a>
          <button class="icon-btn" id="closeSidebarBtn" style="display:none;" aria-label="Tutup menu">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        <nav style="flex:1; overflow-y:auto;">
          <div class="nav-group">
            <div class="nav-label">Kependudukan</div>
            <a href="index.html" class="nav-item ${active === "dashboard" ? "active" : ""}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>
              <span>Ringkasan</span>
            </a>
            <a href="warga.html" class="nav-item ${active === "warga" ? "active" : ""}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
              <span>Seluruh Warga</span>
              <span class="nav-count" id="navCountAktif">${stats.pendudukAktif}</span>
            </a>
            <a href="warga.html?kategori=lansia" class="nav-item ${active === "lansia" ? "active" : ""}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
              <span>Lansia</span>
              <span class="nav-count" id="navCountLansia">${stats.lansiaAktif}</span>
            </a>
            <a href="warga.html?kategori=balita" class="nav-item ${active === "balita" ? "active" : ""}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="9"/><path d="M9 10h.01M15 10h.01"/><path d="M9.5 15a3.5 3.5 0 0 0 5 0"/></svg>
              <span>Balita</span>
              <span class="nav-count" id="navCountBalita">${stats.balitaAktif}</span>
            </a>
            <a href="warga.html?kategori=meninggal" class="nav-item ${active === "meninggal" ? "active" : ""}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M21 8v13H3V8"/><path d="M1 3h22v5H1z"/><path d="M10 12h4"/></svg>
              <span>Arsip Meninggal</span>
              <span class="nav-count" id="navCountMeninggal">${stats.meninggal}</span>
            </a>
          </div>

          <div class="nav-group">
            <div class="nav-label">Layanan &amp; Arsip</div>
            <a href="scan-kk.html" class="nav-item ${active === "scan" ? "active" : ""}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/><line x1="7" y1="12" x2="17" y2="12"/></svg>
              <span>Scan KK (OCR)</span>
            </a>
            <a href="kesehatan.html" class="nav-item ${active === "kesehatan" ? "active" : ""}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
              <span>Catatan Kesehatan</span>
            </a>
            <a href="ekspor.html" class="nav-item ${active === "ekspor" ? "active" : ""}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              <span>Backup &amp; Ekspor</span>
            </a>
          </div>
        </nav>

        <div class="sidebar-footer">
          <div class="avatar">${user.inisial}</div>
          <div class="user-info">
            <div class="user-name">${user.nama}</div>
            <div class="user-role">${user.peran}</div>
          </div>
          <button class="icon-btn" id="logoutBtn" title="Keluar" aria-label="Keluar">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
          </button>
        </div>
      </aside>
    `;

    const topbarHtml = `
      <header class="topbar">
        <div class="topbar-left">
          <button class="mobile-menu-btn" id="openSidebarBtn" aria-label="Buka menu">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
          </button>
          <form class="search-box" id="globalSearchForm">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input type="text" id="globalSearchInput" placeholder="Cari No. KK, NIK, atau nama" />
            <span class="keycap">/</span>
          </form>
        </div>
        <div class="topbar-actions">
          <a href="scan-kk.html?mode=manual" class="btn btn-secondary hide-mobile">Tambah Manual</a>
          <a href="scan-kk.html" class="btn btn-primary">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/><line x1="7" y1="12" x2="17" y2="12"/></svg>
            <span>Scan KK</span>
          </a>
        </div>
      </header>
    `;

    const mountSidebar = document.getElementById("shell-sidebar");
    const mountTopbar = document.getElementById("shell-topbar");
    if (mountSidebar) mountSidebar.innerHTML = sidebarHtml;
    if (mountTopbar) mountTopbar.innerHTML = topbarHtml;

    const sidebar = document.getElementById("sidebar");
    const backdrop = document.getElementById("sidebarBackdrop");
    const openBtn = document.getElementById("openSidebarBtn");

    function closeMenu() {
      sidebar && sidebar.classList.remove("open");
      backdrop && backdrop.classList.remove("open");
    }

    openBtn && openBtn.addEventListener("click", () => {
      sidebar && sidebar.classList.add("open");
      backdrop && backdrop.classList.add("open");
    });
    backdrop && backdrop.addEventListener("click", closeMenu);

    const logoutBtn = document.getElementById("logoutBtn");
    logoutBtn && logoutBtn.addEventListener("click", () => {
      SiWarga.logout();
      window.location.href = "login.html";
    });

    const searchInput = document.getElementById("globalSearchInput");
    const searchForm = document.getElementById("globalSearchForm");

    if (searchInput && opts.onSearch) {
      searchInput.addEventListener("input", () => opts.onSearch(searchInput.value));
    }
    if (searchForm) {
      searchForm.addEventListener("submit", (e) => {
        e.preventDefault();
        if (!opts.onSearch && searchInput && searchInput.value.trim()) {
          window.location.href = "index.html?q=" + encodeURIComponent(searchInput.value.trim());
        }
      });
    }

    document.addEventListener("keydown", (e) => {
      const tag = document.activeElement ? document.activeElement.tagName : "";
      if (e.key === "/" && tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT") {
        e.preventDefault();
        searchInput && searchInput.focus();
      }
    });

    return { searchInput };
  }

  function refreshNavCounts() {
    const stats = SiWarga.computeStats(SiWarga.load());
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set("navCountAktif", stats.pendudukAktif);
    set("navCountLansia", stats.lansiaAktif);
    set("navCountBalita", stats.balitaAktif);
    set("navCountMeninggal", stats.meninggal);
  }

  global.SiWargaShell = { initShell, showToast, refreshNavCounts };
})(window);
