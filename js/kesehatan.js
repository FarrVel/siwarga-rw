document.addEventListener("DOMContentLoaded", function () {
  let catFilter = "all";
  let searchQuery = "";

  const shell = SiWargaShell.initShell({
    activeNav: "kesehatan",
    onSearch: function (q) {
      searchQuery = q;
      render();
    }
  });
  if (!shell) return;

  const data = SiWarga.load();

  function render() {
    const q = searchQuery.trim().toLowerCase();
    const list = [...data.kesehatanList]
      .sort((a, b) => b.tanggal_cek.localeCompare(a.tanggal_cek))
      .map((cek) => {
        const warga = data.anggotaList.find((a) => a.nik === cek.nik);
        const kk = warga ? data.kkList.find((k) => k.no_kk === warga.no_kk) : null;
        return { cek, warga, kk };
      })
      .filter(({ cek, warga }) => {
        if (!warga) return false;
        const kat = SiWarga.getKategori(warga);
        if (catFilter !== "all" && kat !== catFilter) return false;
        if (q) {
          if (!warga.nama.toLowerCase().includes(q) && !warga.nik.toLowerCase().includes(q) && !(cek.catatan || "").toLowerCase().includes(q)) return false;
        }
        return true;
      });

    document.getElementById("healthCount").textContent = `${list.length} catatan`;
    const tbody = document.getElementById("healthTableBody");
    if (!list.length) {
      tbody.innerHTML = `<tr><td colspan="5" class="empty-state">Belum ada catatan pemeriksaan pada filter ini</td></tr>`;
      return;
    }

    tbody.innerHTML = list.map(({ cek, warga, kk }) => {
      const kat = SiWarga.getKategori(warga);
      const imt = SiWarga.hitungIMT(cek.berat_badan, cek.tinggi_badan);
      const ind = [];
      if (cek.tekanan_darah) ind.push("TD " + cek.tekanan_darah);
      if (cek.gula_darah) ind.push("Gula " + cek.gula_darah);
      if (cek.asam_urat) ind.push("AU " + SiWarga.formatDesimal(cek.asam_urat));
      if (cek.lingkar_kepala) ind.push("LK " + SiWarga.formatDesimal(cek.lingkar_kepala) + " cm");
      if (cek.status_imunisasi) ind.push(cek.status_imunisasi);

      return `
        <tr class="clickable" onclick="window.location.href='kesehatan-warga.html?nik=${warga.nik}'">
          <td class="mono" style="font-size:12px; color:var(--text-secondary); white-space:nowrap;">${SiWarga.formatTanggal(cek.tanggal_cek)}</td>
          <td>
            <div style="font-weight:500;">${warga.nama}</div>
            <div style="display:flex; align-items:center; gap:8px; margin-top:4px;">
              ${SiWarga.statusTagHtml(kat, kat)}
              <span class="mono" style="font-size:11px; color:var(--text-muted);">${kk ? SiWarga.getWilayahLabel(data, kk.id_rt) : "-"}</span>
            </div>
          </td>
          <td class="mono" style="font-size:12px; white-space:nowrap;">${SiWarga.formatDesimal(cek.berat_badan)} kg / ${cek.tinggi_badan} cm${imt ? " • IMT " + SiWarga.formatDesimal(imt.nilai) : ""}</td>
          <td class="mono" style="font-size:12px; color:var(--text-secondary);">${ind.join(" • ") || "-"}</td>
          <td style="font-size:13px; color:var(--text-secondary); max-width:280px;">${cek.catatan || cek.riwayat_penyakit || "-"}</td>
        </tr>
      `;
    }).join("");
  }

  document.querySelectorAll("#healthTabs .seg-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      catFilter = btn.getAttribute("data-cat");
      document.querySelectorAll("#healthTabs .seg-btn").forEach((b) => b.classList.toggle("active", b === btn));
      render();
    });
  });

  render();
});
