document.addEventListener("DOMContentLoaded", function () {
  const params = new URLSearchParams(window.location.search);
  const katParam = (params.get("kategori") || "all").toLowerCase();
  const activeNav = katParam === "all" ? "warga" : katParam;

  let searchQuery = "";
  const shell = SiWargaShell.initShell({
    activeNav,
    onSearch: function (q) {
      searchQuery = q;
      render();
    }
  });
  if (!shell) return;

  const data = SiWarga.load();
  const rwFilter = document.getElementById("rwFilter");
  rwFilter.innerHTML = `<option value="all">Semua RW</option>` +
    data.rwList.map((rw) => `<option value="${rw.id_rw}">${rw.nomor_rw}</option>`).join("");

  const titles = {
    all: "Daftar Penduduk Aktif",
    lansia: "Data Warga Lansia (≥ 60 tahun)",
    balita: "Data Warga Balita (< 5 tahun)",
    meninggal: "Arsip Warga Meninggal"
  };
  document.getElementById("wargaTitle").textContent = titles[katParam] || "Daftar Warga";

  document.querySelectorAll("#katTabs .seg-btn").forEach((a) => {
    a.classList.toggle("active", a.getAttribute("data-kat") === katParam);
  });

  function render() {
    const rwId = rwFilter.value;
    const q = searchQuery.trim().toLowerCase();

    const list = data.anggotaList.filter((w) => {
      const kat = SiWarga.getKategori(w);
      if (katParam === "lansia" && kat !== "Lansia") return false;
      if (katParam === "balita" && kat !== "Balita") return false;
      if (katParam === "meninggal" && kat !== "Meninggal") return false;
      if (katParam === "all" && kat === "Meninggal") return false;

      const kk = data.kkList.find((k) => k.no_kk === w.no_kk);
      const rt = kk ? data.rtList.find((r) => r.id_rt === kk.id_rt) : null;
      if (rwId !== "all" && (!rt || rt.id_rw !== rwId)) return false;

      if (q) {
        if (!w.nama.toLowerCase().includes(q) && !w.nik.toLowerCase().includes(q) && !w.no_kk.toLowerCase().includes(q)) return false;
      }
      return true;
    });

    document.getElementById("wargaSub").textContent = `Menampilkan ${list.length} warga • klik baris untuk membuka profil dan catatan kesehatan`;

    const tbody = document.getElementById("wargaTableBody");
    if (!list.length) {
      tbody.innerHTML = `<tr><td colspan="6" class="empty-state">Tidak ada data warga pada kategori atau filter ini</td></tr>`;
      return;
    }

    tbody.innerHTML = list.map((w) => {
      const kk = data.kkList.find((k) => k.no_kk === w.no_kk);
      const kat = SiWarga.getKategori(w);
      const usia = SiWarga.hitungUsia(w.tanggal_lahir, w.status_hidup === "Meninggal" ? w.tanggal_meninggal : null);
      const checks = data.kesehatanList.filter((c) => c.nik === w.nik).length;
      const badgeLabel = kat === "Meninggal" ? `Meninggal (${SiWarga.formatTanggal(w.tanggal_meninggal)})` : kat;

      return `
        <tr class="clickable" onclick="window.location.href='kesehatan-warga.html?nik=${w.nik}'">
          <td class="mono" style="font-size:13px; white-space:nowrap;">${SiWarga.formatIdCode(w.nik)}</td>
          <td>
            <div style="font-weight:500;">${w.nama}</div>
            <div style="font-size:12px; color:var(--text-muted);">${w.jenis_kelamin} • ${w.status_hubungan}</div>
          </td>
          <td class="mono" style="font-size:12px; color:var(--text-secondary); white-space:nowrap;">${kk ? SiWarga.getWilayahLabel(data, kk.id_rt) : "-"}</td>
          <td class="mono" style="text-align:right; font-size:13px; white-space:nowrap;">${usia} th</td>
          <td>${SiWarga.statusTagHtml(kat, badgeLabel)}</td>
          <td style="text-align:right;">
            <a href="kesehatan-warga.html?nik=${w.nik}" class="btn btn-secondary btn-sm" onclick="event.stopPropagation()">${checks ? checks + " catatan" : "Buka profil"}</a>
          </td>
        </tr>
      `;
    }).join("");
  }

  rwFilter.addEventListener("change", render);
  render();
});
