document.addEventListener("DOMContentLoaded", function () {
  const shell = SiWargaShell.initShell({ activeNav: "kesehatan" });
  if (!shell) return;

  const params = new URLSearchParams(window.location.search);
  const nik = params.get("nik");
  let data = SiWarga.load();

  function render() {
    data = SiWarga.load();
    const warga = data.anggotaList.find((a) => a.nik === nik);
    if (!warga) {
      document.getElementById("notFoundBox").style.display = "block";
      document.getElementById("profileContent").style.display = "none";
      return;
    }

    document.getElementById("notFoundBox").style.display = "none";
    document.getElementById("profileContent").style.display = "block";

    const kk = data.kkList.find((k) => k.no_kk === warga.no_kk);
    const kat = SiWarga.getKategori(warga);
    const usia = SiWarga.hitungUsia(warga.tanggal_lahir, warga.status_hidup === "Meninggal" ? warga.tanggal_meninggal : null);
    const history = data.kesehatanList.filter((c) => c.nik === warga.nik).sort((a, b) => b.tanggal_cek.localeCompare(a.tanggal_cek));

    const backLink = document.getElementById("backKkLink");
    backLink.href = kk ? `detail-kk.html?no_kk=${kk.no_kk}` : "index.html";
    document.getElementById("backKkText").textContent = kk ? `Kembali ke KK ${kk.kepala_keluarga}` : "Kembali";

    const kkBtn = document.getElementById("kkLinkBtn");
    if (kk) {
      kkBtn.href = `detail-kk.html?no_kk=${kk.no_kk}`;
      kkBtn.textContent = `No. KK ${SiWarga.formatIdCode(kk.no_kk)}`;
      kkBtn.style.display = "inline-flex";
    } else {
      kkBtn.style.display = "none";
    }

    document.getElementById("wNama").textContent = warga.nama;
    const badgeLabel = kat === "Meninggal"
      ? `Meninggal (${SiWarga.formatTanggal(warga.tanggal_meninggal)})`
      : `${kat} • ${usia} tahun`;
    document.getElementById("wBadge").innerHTML = SiWarga.statusTagHtml(kat, badgeLabel);
    document.getElementById("wSub").textContent = `NIK ${SiWarga.formatIdCode(warga.nik)} • ${kk ? SiWarga.getWilayahLabel(data, kk.id_rt) : "-"}`;

    document.getElementById("wTtl").textContent = `${warga.tempat_lahir}, ${SiWarga.formatTanggal(warga.tanggal_lahir)}`;
    document.getElementById("wUsia").textContent = `${usia} tahun${warga.status_hidup === "Meninggal" ? " (saat wafat)" : ""}`;
    document.getElementById("wHub").textContent = `${warga.status_hubungan} • ${warga.pekerjaan}`;
    document.getElementById("wTotalCek").textContent = `${history.length} catatan`;

    const isDeceased = warga.status_hidup === "Meninggal";
    document.getElementById("deceasedNotice").style.display = isDeceased ? "block" : "none";
    document.getElementById("healthForm").style.display = isDeceased ? "none" : "block";
    document.getElementById("adultFields").style.display = kat === "Balita" ? "none" : "block";
    document.getElementById("balitaFields").style.display = kat === "Balita" ? "block" : "none";

    const listEl = document.getElementById("historyList");
    if (!history.length) {
      listEl.innerHTML = `<div class="empty-state">Belum ada catatan pemeriksaan kesehatan untuk warga ini</div>`;
      return;
    }

    listEl.innerHTML = history.map((item) => {
      const imt = SiWarga.hitungIMT(item.berat_badan, item.tinggi_badan);
      const cells = [
        { l: "BB / TB", v: `${SiWarga.formatDesimal(item.berat_badan)} kg / ${item.tinggi_badan} cm` }
      ];
      if (imt) cells.push({ l: "IMT", v: `${SiWarga.formatDesimal(imt.nilai)} (${imt.kategori})` });
      if (item.tekanan_darah) cells.push({ l: "Tekanan Darah", v: `${item.tekanan_darah} mmHg` });
      if (item.gula_darah != null) cells.push({ l: "Gula Darah", v: `${item.gula_darah} mg/dL` });
      if (item.kolesterol != null) cells.push({ l: "Kolesterol", v: `${item.kolesterol} mg/dL` });
      if (item.asam_urat != null) cells.push({ l: "Asam Urat", v: `${SiWarga.formatDesimal(item.asam_urat)} mg/dL` });
      if (item.lingkar_kepala != null) cells.push({ l: "Lingkar Kepala", v: `${SiWarga.formatDesimal(item.lingkar_kepala)} cm` });
      if (item.lingkar_lengan != null) cells.push({ l: "Lingkar Lengan", v: `${SiWarga.formatDesimal(item.lingkar_lengan)} cm` });

      return `
        <div class="history-item">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span class="mono" style="font-size:13px; font-weight:500; color:var(--accent);">${SiWarga.formatTanggal(item.tanggal_cek)}</span>
            <button class="btn btn-secondary btn-sm" data-del-cek="${item.id_cek}" style="color:var(--cat-danger);">Hapus</button>
          </div>
          <div class="metric-grid">
            ${cells.map((c) => `<div class="metric-cell"><div class="lbl">${c.l}</div><div class="val">${c.v}</div></div>`).join("")}
          </div>
          ${item.status_imunisasi ? `<div style="margin-top:10px; font-size:13px;"><span style="color:var(--text-muted);">Imunisasi: </span>${item.status_imunisasi}</div>` : ""}
          ${item.riwayat_penyakit ? `<div style="margin-top:6px; font-size:13px;"><span style="color:var(--text-muted);">Riwayat / Alergi: </span>${item.riwayat_penyakit}</div>` : ""}
          ${item.catatan ? `<p style="margin-top:6px; font-size:13px; color:var(--text-secondary);">${item.catatan}</p>` : ""}
        </div>
      `;
    }).join("");

    listEl.querySelectorAll("[data-del-cek]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-del-cek");
        data.kesehatanList = data.kesehatanList.filter((c) => c.id_cek !== id);
        SiWarga.save(data);
        SiWargaShell.showToast("Catatan pemeriksaan dihapus");
        render();
      });
    });
  }

  // Live IMT calculation
  const bbInput = document.getElementById("hBb");
  const tbInput = document.getElementById("hTb");
  const imtPreview = document.getElementById("hImtPreview");

  function updateImt() {
    const res = SiWarga.hitungIMT(bbInput.value, tbInput.value);
    imtPreview.textContent = res ? `${SiWarga.formatDesimal(res.nilai)} — ${res.kategori}` : "Otomatis dari BB & TB";
  }
  bbInput.addEventListener("input", updateImt);
  tbInput.addEventListener("input", updateImt);

  document.getElementById("healthForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const bb = parseFloat(bbInput.value);
    const tb = parseFloat(tbInput.value);
    if (!bb || !tb) {
      SiWargaShell.showToast("Berat badan dan tinggi badan wajib diisi");
      return;
    }

    const numOrNull = (id) => {
      const v = document.getElementById(id).value;
      return v ? parseFloat(v) : null;
    };

    const entry = {
      id_cek: "cek-" + Date.now(),
      nik,
      tanggal_cek: document.getElementById("hTanggal").value,
      berat_badan: bb,
      tinggi_badan: tb,
      tekanan_darah: document.getElementById("hTd").value.trim() || null,
      gula_darah: numOrNull("hGula"),
      kolesterol: numOrNull("hKol"),
      asam_urat: numOrNull("hAu"),
      lingkar_kepala: numOrNull("hLk"),
      lingkar_lengan: numOrNull("hLl"),
      status_imunisasi: document.getElementById("hImun").value.trim() || null,
      riwayat_penyakit: document.getElementById("hRiwayat").value.trim() || null,
      catatan: document.getElementById("hCatatan").value.trim() || null
    };

    data.kesehatanList.unshift(entry);
    SiWarga.save(data);
    document.getElementById("healthForm").reset();
    document.getElementById("hTanggal").value = "2026-12-24";
    updateImt();
    SiWargaShell.showToast("Catatan kesehatan berhasil disimpan");
    render();
  });

  render();
});
