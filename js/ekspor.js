document.addEventListener("DOMContentLoaded", function () {
  const shell = SiWargaShell.initShell({ activeNav: "ekspor" });
  if (!shell) return;

  function refreshLabels() {
    const data = SiWarga.load();
    const s = SiWarga.computeStats(data);
    document.getElementById("subKk").textContent = `Seluruh daftar Nomor KK, Kepala Keluarga, alamat, dan pemetaan RW/RT (${s.totalKk} KK)`;
    document.getElementById("subKesehatan").textContent = `Seluruh catatan BB, TB, IMT, tekanan darah, gula darah, dan imunisasi (${data.kesehatanList.length} catatan)`;
    document.getElementById("btnExportAll").textContent = `Semua (${data.anggotaList.length})`;
    document.getElementById("btnExportLansia").textContent = `Lansia (${s.lansiaAktif})`;
    document.getElementById("btnExportBalita").textContent = `Balita (${s.balitaAktif})`;
    document.getElementById("btnExportMeninggal").textContent = `Meninggal (${s.meninggal})`;
  }

  document.getElementById("btnExportKk").addEventListener("click", () => {
    const data = SiWarga.load();
    SiWarga.downloadCSV(
      "data-kartu-keluarga-rw.csv",
      ["Nomor KK", "Kepala Keluarga", "Wilayah", "Alamat", "Tanggal Terdata"],
      data.kkList.map((k) => [`'${k.no_kk}`, k.kepala_keluarga, SiWarga.getWilayahLabel(data, k.id_rt), k.alamat, k.created_at])
    );
    SiWargaShell.showToast("Berkas CSV Kartu Keluarga diunduh");
  });

  function exportWarga(filterKat) {
    const data = SiWarga.load();
    const list = filterKat ? data.anggotaList.filter((a) => SiWarga.getKategori(a) === filterKat) : data.anggotaList;
    SiWarga.downloadCSV(
      filterKat ? `data-warga-${filterKat.toLowerCase()}.csv` : "data-seluruh-penduduk-rw.csv",
      ["NIK", "No KK", "Nama", "Wilayah", "Jenis Kelamin", "Tempat Lahir", "Tanggal Lahir", "Usia", "Hubungan", "Pekerjaan", "Kategori", "Status Hidup", "Tanggal Meninggal"],
      list.map((a) => {
        const kk = data.kkList.find((k) => k.no_kk === a.no_kk);
        return [
          `'${a.nik}`, `'${a.no_kk}`, a.nama, kk ? SiWarga.getWilayahLabel(data, kk.id_rt) : "-",
          a.jenis_kelamin, a.tempat_lahir, a.tanggal_lahir,
          SiWarga.hitungUsia(a.tanggal_lahir, a.status_hidup === "Meninggal" ? a.tanggal_meninggal : null),
          a.status_hubungan, a.pekerjaan, SiWarga.getKategori(a), a.status_hidup, a.tanggal_meninggal || ""
        ];
      })
    );
    SiWargaShell.showToast("Berkas CSV data penduduk diunduh");
  }

  document.getElementById("btnExportAll").addEventListener("click", () => exportWarga(null));
  document.getElementById("btnExportLansia").addEventListener("click", () => exportWarga("Lansia"));
  document.getElementById("btnExportBalita").addEventListener("click", () => exportWarga("Balita"));
  document.getElementById("btnExportMeninggal").addEventListener("click", () => exportWarga("Meninggal"));

  document.getElementById("btnExportKesehatan").addEventListener("click", () => {
    const data = SiWarga.load();
    SiWarga.downloadCSV(
      "riwayat-kesehatan-warga-rw.csv",
      ["Tanggal Cek", "NIK", "Nama Warga", "Berat Badan (kg)", "Tinggi Badan (cm)", "IMT", "Tekanan Darah", "Gula Darah", "Kolesterol", "Asam Urat", "Status Imunisasi", "Riwayat Penyakit", "Catatan"],
      data.kesehatanList.map((c) => {
        const w = data.anggotaList.find((a) => a.nik === c.nik);
        const imt = SiWarga.hitungIMT(c.berat_badan, c.tinggi_badan);
        return [
          c.tanggal_cek, `'${c.nik}`, w ? w.nama : "-", c.berat_badan, c.tinggi_badan,
          imt ? `${imt.nilai} (${imt.kategori})` : "-", c.tekanan_darah || "", c.gula_darah || "",
          c.kolesterol || "", c.asam_urat || "", c.status_imunisasi || "", c.riwayat_penyakit || "", c.catatan || ""
        ];
      })
    );
    SiWargaShell.showToast("Berkas CSV riwayat kesehatan diunduh");
  });

  document.getElementById("btnResetDemo").addEventListener("click", () => {
    SiWarga.reset();
    SiWargaShell.refreshNavCounts();
    refreshLabels();
    SiWargaShell.showToast("Data demo dikembalikan ke kondisi awal");
  });

  refreshLabels();
});
