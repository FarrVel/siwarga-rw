document.addEventListener("DOMContentLoaded", function () {
  let selectedRwId = "all";
  let selectedRtId = "all";
  let statusFilter = "all";
  let searchQuery = "";

  const params = new URLSearchParams(window.location.search);
  if (params.get("q")) searchQuery = params.get("q");

  const shell = SiWargaShell.initShell({
    activeNav: "dashboard",
    onSearch: function (q) {
      searchQuery = q;
      renderTable();
    }
  });
  if (!shell) return;
  if (shell.searchInput && searchQuery) shell.searchInput.value = searchQuery;

  const data = SiWarga.load();

  function renderStats() {
    const s = SiWarga.computeStats(data);
    document.getElementById("metaWilayah").textContent = `${s.totalRw} RW · ${s.totalRt} RT`;
    document.getElementById("statAktif").textContent = SiWarga.formatAngka(s.pendudukAktif);
    document.getElementById("statAktifSub").textContent = `${s.totalKk} KK terdaftar • ${s.meninggal} arsip meninggal`;

    const pctL = s.pendudukAktif ? (s.lansiaAktif / s.pendudukAktif) * 100 : 0;
    const pctB = s.pendudukAktif ? (s.balitaAktif / s.pendudukAktif) * 100 : 0;

    document.getElementById("statLansia").textContent = SiWarga.formatAngka(s.lansiaAktif);
    document.getElementById("statLansiaSub").textContent = `Usia ≥ 60 tahun • ${SiWarga.formatDesimal(pctL)}% dari warga aktif`;

    document.getElementById("statBalita").textContent = SiWarga.formatAngka(s.balitaAktif);
    document.getElementById("statBalitaSub").textContent = `Usia < 5 tahun • ${SiWarga.formatDesimal(pctB)}% dari warga aktif`;

    document.getElementById("statMeninggal").textContent = SiWarga.formatAngka(s.meninggal);
  }

  function renderChart() {
    const svg = document.getElementById("demographyChart");
    const rwStats = data.rwList.map((rw) => {
      const rtIds = new Set(data.rtList.filter((r) => r.id_rw === rw.id_rw).map((r) => r.id_rt));
      const kks = data.kkList.filter((k) => rtIds.has(k.id_rt));
      const kkSet = new Set(kks.map((k) => k.no_kk));
      const members = data.anggotaList.filter((a) => kkSet.has(a.no_kk));

      let aktif = 0, lansia = 0, balita = 0;
      members.forEach((m) => {
        const kat = SiWarga.getKategori(m);
        if (kat !== "Meninggal") {
          aktif++;
          if (kat === "Lansia") lansia++;
          if (kat === "Balita") balita++;
        }
      });
      return { id_rw: rw.id_rw, nomor_rw: rw.nomor_rw, kk: kks.length, aktif, lansia, balita };
    });

    const maxAktif = Math.max(8, ...rwStats.map((d) => d.aktif));
    const step = maxAktif <= 12 ? 3 : maxAktif <= 40 ? 10 : Math.ceil(maxAktif / 4 / 10) * 10;
    const maxVal = Math.ceil(maxAktif / step) * step + step * 0.25;
    const ticks = [0, step, step * 2, step * 3, step * 4].filter((t) => t <= maxVal + 0.1);

    const plotTop = 20, plotBottom = 192, plotHeight = plotBottom - plotTop;
    const slotWidth = Math.floor(560 / Math.max(rwStats.length, 1));
    const startX = 56;

    let html = ticks.map((t) => {
      const y = plotBottom - (t / maxVal) * plotHeight;
      return `<line x1="40" y1="${y}" x2="624" y2="${y}" stroke="rgba(23,23,23,0.07)" stroke-width="1"/>
              <text x="32" y="${y + 4}" text-anchor="end" fill="#737373" class="mono" font-size="11">${t}</text>`;
    }).join("");

    html += rwStats.map((d, idx) => {
      const x0 = startX + idx * slotWidth + Math.max(0, (slotWidth - 84) / 2);
      const isSelected = selectedRwId === d.id_rw;
      const opacity = selectedRwId !== "all" && !isSelected ? 0.4 : 1;

      const hAktif = Math.max(4, (d.aktif / maxVal) * plotHeight);
      const hLansia = d.lansia > 0 ? Math.max(4, (d.lansia / maxVal) * plotHeight) : 0;
      const hBalita = d.balita > 0 ? Math.max(4, (d.balita / maxVal) * plotHeight) : 0;

      const yAktif = plotBottom - hAktif;
      const yLansia = plotBottom - hLansia;
      const yBalita = plotBottom - hBalita;

      return `
        <g class="chart-bar-group" data-rw="${d.id_rw}" opacity="${opacity}">
          <rect x="${x0}" y="${yAktif}" width="32" height="${hAktif}" rx="4" fill="${isSelected ? "#0f6b5e" : "#d4d4d8"}"/>
          ${hLansia ? `<rect x="${x0 + 38}" y="${yLansia}" width="20" height="${hLansia}" rx="4" fill="#b45309"/>` : ""}
          ${hBalita ? `<rect x="${x0 + 64}" y="${yBalita}" width="20" height="${hBalita}" rx="4" fill="#0369a1"/>` : ""}
          <text x="${x0 + 16}" y="${yAktif - 6}" text-anchor="middle" fill="${isSelected ? "#0f6b5e" : "#525252"}" class="mono" font-size="11">${d.aktif}</text>
          <text x="${x0 + 42}" y="${plotBottom + 18}" text-anchor="middle" fill="${isSelected ? "#171717" : "#525252"}" font-size="12" font-weight="${isSelected ? 500 : 400}">${d.nomor_rw}</text>
          <text x="${x0 + 42}" y="${plotBottom + 34}" text-anchor="middle" fill="#737373" class="mono" font-size="11">${d.kk} KK</text>
        </g>
      `;
    }).join("");

    svg.innerHTML = html;
    svg.querySelectorAll(".chart-bar-group").forEach((g) => {
      g.addEventListener("click", () => {
        const rw = g.getAttribute("data-rw");
        selectRw(selectedRwId === rw ? "all" : rw);
      });
    });
  }

  function renderRecentHealth() {
    const el = document.getElementById("recentHealthList");
    const items = [...data.kesehatanList]
      .sort((a, b) => b.tanggal_cek.localeCompare(a.tanggal_cek))
      .slice(0, 4);

    el.innerHTML = items.map((cek) => {
      const warga = data.anggotaList.find((a) => a.nik === cek.nik);
      if (!warga) return "";
      const kk = data.kkList.find((k) => k.no_kk === warga.no_kk);
      const kat = SiWarga.getKategori(warga);
      const imt = SiWarga.hitungIMT(cek.berat_badan, cek.tinggi_badan);
      const parts = [];
      if (cek.tekanan_darah) parts.push("TD " + cek.tekanan_darah);
      if (cek.gula_darah) parts.push("Gula " + cek.gula_darah);
      if (kat === "Balita") {
        parts.push("BB " + SiWarga.formatDesimal(cek.berat_badan) + " kg");
        parts.push("TB " + cek.tinggi_badan + " cm");
      } else if (imt) {
        parts.push("IMT " + SiWarga.formatDesimal(imt.nilai));
      }
      const dotClass = kat === "Lansia" ? "dot-lansia" : kat === "Balita" ? "dot-balita" : "dot-aktif";

      return `
        <a href="kesehatan-warga.html?nik=${warga.nik}" class="feed-row">
          <div class="feed-top">
            <span class="feed-name"><span class="dot ${dotClass}"></span>${warga.nama}</span>
            <span class="feed-date">${SiWarga.formatTanggal(cek.tanggal_cek).slice(0, 6)}</span>
          </div>
          <div class="feed-meta">${kk ? SiWarga.getWilayahLabel(data, kk.id_rt) : "-"} — ${parts.join(" • ")}</div>
        </a>
      `;
    }).join("");
  }

  function renderRegions() {
    const rwTabs = document.getElementById("rwTabs");
    rwTabs.innerHTML = `<button class="seg-btn ${selectedRwId === "all" ? "active" : ""}" data-rw="all">Semua RW</button>` +
      data.rwList.map((rw) => `<button class="seg-btn ${selectedRwId === rw.id_rw ? "active" : ""}" data-rw="${rw.id_rw}">${rw.nomor_rw}</button>`).join("");

    rwTabs.querySelectorAll(".seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => selectRw(btn.getAttribute("data-rw")));
    });

    const rts = selectedRwId === "all" ? data.rtList : data.rtList.filter((r) => r.id_rw === selectedRwId);
    const totalForRw = data.kkList.filter((k) => {
      if (selectedRwId === "all") return true;
      const rt = data.rtList.find((r) => r.id_rt === k.id_rt);
      return rt && rt.id_rw === selectedRwId;
    }).length;

    const rtStrip = document.getElementById("rtStrip");
    rtStrip.innerHTML = `<span class="rt-label">RT</span>
      <button class="rt-btn ${selectedRtId === "all" ? "active" : ""}" data-rt="all">
        <span>Semua RT</span><span class="mono" style="font-size:11px; opacity:0.8;">${totalForRw}</span>
      </button>` +
      rts.map((rt) => {
        const count = data.kkList.filter((k) => k.id_rt === rt.id_rt).length;
        if (selectedRwId === "all" && count === 0) return "";
        const label = selectedRwId === "all" ? SiWarga.getWilayahLabel(data, rt.id_rt) : rt.nomor_rt;
        return `<button class="rt-btn ${selectedRtId === rt.id_rt ? "active" : ""}" data-rt="${rt.id_rt}">
          <span>${label}</span><span class="mono" style="font-size:11px; opacity:0.8;">${count}</span>
        </button>`;
      }).join("");

    rtStrip.querySelectorAll(".rt-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedRtId = btn.getAttribute("data-rt");
        renderRegions();
        renderTable();
      });
    });
  }

  function selectRw(id_rw) {
    selectedRwId = id_rw;
    selectedRtId = "all";
    renderChart();
    renderRegions();
    renderTable();
  }

  function setStatus(st) {
    statusFilter = st;
    document.querySelectorAll("#statusTabs .seg-btn").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-filter") === st);
    });
    document.querySelectorAll(".stat-card").forEach((c) => {
      const s = c.getAttribute("data-status");
      c.classList.toggle("active-filter", s === st && st !== "all");
    });
    renderTable();
  }

  function renderTable() {
    const q = searchQuery.trim().toLowerCase();
    const filtered = data.kkList.filter((kk) => {
      const rt = data.rtList.find((r) => r.id_rt === kk.id_rt);
      if (selectedRwId !== "all" && (!rt || rt.id_rw !== selectedRwId)) return false;
      if (selectedRtId !== "all" && kk.id_rt !== selectedRtId) return false;

      const members = data.anggotaList.filter((a) => a.no_kk === kk.no_kk);
      if (statusFilter === "lansia" && !members.some((m) => SiWarga.getKategori(m) === "Lansia")) return false;
      if (statusFilter === "balita" && !members.some((m) => SiWarga.getKategori(m) === "Balita")) return false;
      if (statusFilter === "meninggal" && !members.some((m) => SiWarga.getKategori(m) === "Meninggal")) return false;

      if (q) {
        const mKk = kk.no_kk.toLowerCase().includes(q) || kk.kepala_keluarga.toLowerCase().includes(q) || kk.alamat.toLowerCase().includes(q);
        const mMem = members.some((m) => m.nama.toLowerCase().includes(q) || m.nik.toLowerCase().includes(q));
        if (!mKk && !mMem) return false;
      }
      return true;
    });

    let regionLabel = "Semua wilayah";
    if (selectedRtId !== "all") regionLabel = SiWarga.getWilayahLabel(data, selectedRtId);
    else if (selectedRwId !== "all") {
      const rw = data.rwList.find((r) => r.id_rw === selectedRwId);
      regionLabel = rw ? rw.nomor_rw : "Wilayah";
    }

    document.getElementById("tableTitle").textContent = `Daftar Kartu Keluarga — ${regionLabel}`;
    document.getElementById("tableSub").textContent = `Menampilkan ${filtered.length} dari ${data.kkList.length} Kartu Keluarga terdaftar`;

    const tbody = document.getElementById("kkTableBody");
    if (!filtered.length) {
      tbody.innerHTML = `<tr><td colspan="6" class="empty-state">Tidak ada Kartu Keluarga yang sesuai filter saat ini</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered.map((kk) => {
      const members = data.anggotaList.filter((a) => a.no_kk === kk.no_kk);
      const activeCount = members.filter((m) => m.status_hidup === "Aktif").length;
      const lansia = members.filter((m) => SiWarga.getKategori(m) === "Lansia").length;
      const balita = members.filter((m) => SiWarga.getKategori(m) === "Balita").length;
      const meninggal = members.filter((m) => SiWarga.getKategori(m) === "Meninggal").length;

      let tags = "";
      if (lansia) tags += SiWarga.statusTagHtml("Lansia", `Lansia ${lansia}`);
      if (balita) tags += SiWarga.statusTagHtml("Balita", `Balita ${balita}`);
      if (meninggal) tags += SiWarga.statusTagHtml("Meninggal", `Meninggal ${meninggal}`);
      if (!tags) tags = SiWarga.statusTagHtml("Aktif", "Aktif");

      return `
        <tr class="clickable" onclick="window.location.href='detail-kk.html?no_kk=${kk.no_kk}'">
          <td class="mono" style="font-size:13px; white-space:nowrap;">${SiWarga.formatIdCode(kk.no_kk)}</td>
          <td>
            <div class="kk-head">${kk.kepala_keluarga}</div>
            <div class="kk-addr">${kk.alamat}</div>
          </td>
          <td class="mono" style="font-size:12px; color:var(--text-secondary); white-space:nowrap;">${SiWarga.getWilayahLabel(data, kk.id_rt)}</td>
          <td class="mono" style="text-align:right; font-size:13px;">${activeCount}</td>
          <td><div class="status-list">${tags}</div></td>
          <td style="text-align:right;">
            <a href="detail-kk.html?no_kk=${kk.no_kk}" class="btn btn-secondary btn-sm" onclick="event.stopPropagation()">Lihat</a>
          </td>
        </tr>
      `;
    }).join("");
  }

  document.querySelectorAll("#statusTabs .seg-btn").forEach((b) => {
    b.addEventListener("click", () => setStatus(b.getAttribute("data-filter")));
  });

  document.querySelectorAll(".stat-card").forEach((c) => {
    c.addEventListener("click", () => {
      const s = c.getAttribute("data-status");
      setStatus(s === statusFilter ? "all" : s);
    });
  });

  renderStats();
  renderChart();
  renderRecentHealth();
  renderRegions();
  renderTable();
});
