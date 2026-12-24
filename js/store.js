(function (global) {
  const STORAGE_KEY = "siwarga_rw_html_v1";
  const AUTH_KEY = "siwarga_rw_html_auth";
  const REF_DATE = new Date("2026-12-24T00:00:00");

  const SEED_DATA = {
    rwList: [
      { id_rw: "rw-01", nomor_rw: "RW 01", nama_ketua_rw: "H. Ahmad Fauzi" },
      { id_rw: "rw-02", nomor_rw: "RW 02", nama_ketua_rw: "H. Ahmad Fauzi" },
      { id_rw: "rw-03", nomor_rw: "RW 03", nama_ketua_rw: "H. Ahmad Fauzi" },
      { id_rw: "rw-04", nomor_rw: "RW 04", nama_ketua_rw: "H. Ahmad Fauzi" }
    ],
    rtList: [
      { id_rt: "rt-01-01", id_rw: "rw-01", nomor_rt: "RT 01", nama_ketua_rt: "Suherman" },
      { id_rt: "rt-01-02", id_rw: "rw-01", nomor_rt: "RT 02", nama_ketua_rt: "Darmawan" },
      { id_rt: "rt-01-03", id_rw: "rw-01", nomor_rt: "RT 03", nama_ketua_rt: "Asep Saepudin" },
      { id_rt: "rt-01-04", id_rw: "rw-01", nomor_rt: "RT 04", nama_ketua_rt: "Herianto" },
      { id_rt: "rt-01-05", id_rw: "rw-01", nomor_rt: "RT 05", nama_ketua_rt: "Wawan Setiawan" },
      { id_rt: "rt-02-01", id_rw: "rw-02", nomor_rt: "RT 01", nama_ketua_rt: "Bambang Wijaya" },
      { id_rt: "rt-02-02", id_rw: "rw-02", nomor_rt: "RT 02", nama_ketua_rt: "Mulyadi" },
      { id_rt: "rt-02-03", id_rw: "rw-02", nomor_rt: "RT 03", nama_ketua_rt: "Ujang Suryana" },
      { id_rt: "rt-02-04", id_rw: "rw-02", nomor_rt: "RT 04", nama_ketua_rt: "Eko Prasetyo" },
      { id_rt: "rt-03-01", id_rw: "rw-03", nomor_rt: "RT 01", nama_ketua_rt: "Iwan Kurniawan" },
      { id_rt: "rt-03-02", id_rw: "rw-03", nomor_rt: "RT 02", nama_ketua_rt: "Yusuf Bahtiar" },
      { id_rt: "rt-03-03", id_rw: "rw-03", nomor_rt: "RT 03", nama_ketua_rt: "Taufik Hidayat" },
      { id_rt: "rt-04-01", id_rw: "rw-04", nomor_rt: "RT 01", nama_ketua_rt: "Fajar Nugroho" },
      { id_rt: "rt-04-02", id_rw: "rw-04", nomor_rt: "RT 02", nama_ketua_rt: "Samsudin" },
      { id_rt: "rt-04-03", id_rw: "rw-04", nomor_rt: "RT 03", nama_ketua_rt: "Ridwan Kamilin" },
      { id_rt: "rt-04-04", id_rw: "rw-04", nomor_rt: "RT 04", nama_ketua_rt: "Supriyanto" }
    ],
    kkList: [
      { no_kk: "3273011402080012", id_rt: "rt-01-01", alamat: "Jl. Kenanga No. 04, Kel. Sukamaju", kepala_keluarga: "Budi Santoso", created_at: "2026-10-12" },
      { no_kk: "3273012106050045", id_rt: "rt-01-02", alamat: "Jl. Kenanga No. 11, Kel. Sukamaju", kepala_keluarga: "Hj. Siti Aminah", created_at: "2026-10-15" },
      { no_kk: "3273010911120088", id_rt: "rt-01-03", alamat: "Jl. Dahlia Blok B-2, Kel. Sukamaju", kepala_keluarga: "Agus Setiawan", created_at: "2026-10-19" },
      { no_kk: "3273021807090031", id_rt: "rt-02-03", alamat: "Jl. Mawar No. 27, Kel. Sukamaju", kepala_keluarga: "Slamet Riyadi", created_at: "2026-11-02" },
      { no_kk: "3273020304160074", id_rt: "rt-02-01", alamat: "Jl. Mawar No. 09, Kel. Sukamaju", kepala_keluarga: "Dedi Kurniawan", created_at: "2026-11-05" },
      { no_kk: "3273031108070019", id_rt: "rt-03-02", alamat: "Jl. Anggrek No. 15, Kel. Sukamaju", kepala_keluarga: "Wahyu Hidayat", created_at: "2026-11-11" },
      { no_kk: "3273042501190052", id_rt: "rt-04-01", alamat: "Jl. Cempaka No. 08, Kel. Sukamaju", kepala_keluarga: "Rizky Ramadhan", created_at: "2026-11-20" },
      { no_kk: "3273040710060027", id_rt: "rt-04-04", alamat: "Jl. Cempaka No. 22, Kel. Sukamaju", kepala_keluarga: "Sutrisno", created_at: "2026-12-01" }
    ],
    anggotaList: [
      { nik: "3273011504820001", no_kk: "3273011402080012", nama: "Budi Santoso", tempat_lahir: "Bandung", tanggal_lahir: "1982-04-15", jenis_kelamin: "Laki-laki", agama: "Islam", pendidikan: "S1", pekerjaan: "Karyawan Swasta", status_perkawinan: "Kawin", status_hubungan: "Kepala Keluarga", kewarganegaraan: "WNI", nama_ayah: "H. Suparman", nama_ibu: "Marni", status_hidup: "Aktif", tanggal_meninggal: null },
      { nik: "3273015208850002", no_kk: "3273011402080012", nama: "Dewi Lestari", tempat_lahir: "Garut", tanggal_lahir: "1985-08-12", jenis_kelamin: "Perempuan", agama: "Islam", pendidikan: "D3", pekerjaan: "Mengurus Rumah Tangga", status_perkawinan: "Kawin", status_hubungan: "Istri", kewarganegaraan: "WNI", nama_ayah: "Endang", nama_ibu: "Tati", status_hidup: "Aktif", tanggal_meninggal: null },
      { nik: "3273010409240003", no_kk: "3273011402080012", nama: "Arka Pratama", tempat_lahir: "Bandung", tanggal_lahir: "2024-09-04", jenis_kelamin: "Laki-laki", agama: "Islam", pendidikan: "Belum Sekolah", pekerjaan: "Belum/Tidak Bekerja", status_perkawinan: "Belum Kawin", status_hubungan: "Anak", kewarganegaraan: "WNI", nama_ayah: "Budi Santoso", nama_ibu: "Dewi Lestari", status_hidup: "Aktif", tanggal_meninggal: null },

      { nik: "3273014803580001", no_kk: "3273012106050045", nama: "Hj. Siti Aminah", tempat_lahir: "Sumedang", tanggal_lahir: "1958-03-08", jenis_kelamin: "Perempuan", agama: "Islam", pendidikan: "SMA", pekerjaan: "Pensiunan", status_perkawinan: "Cerai Mati", status_hubungan: "Kepala Keluarga", kewarganegaraan: "WNI", nama_ayah: "H. Salim", nama_ibu: "Rohmah", status_hidup: "Aktif", tanggal_meninggal: null },
      { nik: "3273011205540001", no_kk: "3273012106050045", nama: "H. Abdullah", tempat_lahir: "Bandung", tanggal_lahir: "1954-05-12", jenis_kelamin: "Laki-laki", agama: "Islam", pendidikan: "S1", pekerjaan: "Pensiunan", status_perkawinan: "Kawin", status_hubungan: "Suami", kewarganegaraan: "WNI", nama_ayah: "K.H. Usman", nama_ibu: "Halimah", status_hidup: "Meninggal", tanggal_meninggal: "2024-08-14" },

      { nik: "3273010101790005", no_kk: "3273010911120088", nama: "Agus Setiawan", tempat_lahir: "Cimahi", tanggal_lahir: "1979-01-01", jenis_kelamin: "Laki-laki", agama: "Islam", pendidikan: "SMA", pekerjaan: "Wiraswasta", status_perkawinan: "Kawin", status_hubungan: "Kepala Keluarga", kewarganegaraan: "WNI", nama_ayah: "Udin", nama_ibu: "Sumiyati", status_hidup: "Aktif", tanggal_meninggal: null },
      { nik: "3273014407830002", no_kk: "3273010911120088", nama: "Sri Wahyuni", tempat_lahir: "Bandung", tanggal_lahir: "1983-07-04", jenis_kelamin: "Perempuan", agama: "Islam", pendidikan: "SMA", pekerjaan: "Pedagang", status_perkawinan: "Kawin", status_hubungan: "Istri", kewarganegaraan: "WNI", nama_ayah: "Suharto", nama_ibu: "Yayah", status_hidup: "Aktif", tanggal_meninggal: null },
      { nik: "3273015902610001", no_kk: "3273010911120088", nama: "Sumiyati", tempat_lahir: "Tasikmalaya", tanggal_lahir: "1961-02-19", jenis_kelamin: "Perempuan", agama: "Islam", pendidikan: "SMP", pekerjaan: "Mengurus Rumah Tangga", status_perkawinan: "Cerai Mati", status_hubungan: "Orang Tua", kewarganegaraan: "WNI", nama_ayah: "Karta", nama_ibu: "Enah", status_hidup: "Aktif", tanggal_meninggal: null },
      { nik: "3273012203230004", no_kk: "3273010911120088", nama: "Nayla Putri", tempat_lahir: "Bandung", tanggal_lahir: "2023-03-22", jenis_kelamin: "Perempuan", agama: "Islam", pendidikan: "Belum Sekolah", pekerjaan: "Belum/Tidak Bekerja", status_perkawinan: "Belum Kawin", status_hubungan: "Anak", kewarganegaraan: "WNI", nama_ayah: "Agus Setiawan", nama_ibu: "Sri Wahyuni", status_hidup: "Aktif", tanggal_meninggal: null },

      { nik: "3273021006540001", no_kk: "3273021807090031", nama: "Slamet Riyadi", tempat_lahir: "Solo", tanggal_lahir: "1954-06-10", jenis_kelamin: "Laki-laki", agama: "Islam", pendidikan: "SMA", pekerjaan: "Pensiunan PNS", status_perkawinan: "Kawin", status_hubungan: "Kepala Keluarga", kewarganegaraan: "WNI", nama_ayah: "Sastro", nama_ibu: "Waginah", status_hidup: "Aktif", tanggal_meninggal: null },
      { nik: "3273025511590002", no_kk: "3273021807090031", nama: "Kartini", tempat_lahir: "Yogyakarta", tanggal_lahir: "1959-11-15", jenis_kelamin: "Perempuan", agama: "Islam", pendidikan: "SMA", pekerjaan: "Mengurus Rumah Tangga", status_perkawinan: "Kawin", status_hubungan: "Istri", kewarganegaraan: "WNI", nama_ayah: "Pawiro", nama_ibu: "Siti", status_hidup: "Aktif", tanggal_meninggal: null },

      { nik: "3273022009880003", no_kk: "3273020304160074", nama: "Dedi Kurniawan", tempat_lahir: "Bandung", tanggal_lahir: "1988-09-20", jenis_kelamin: "Laki-laki", agama: "Islam", pendidikan: "S1", pekerjaan: "Pegawai BUMN", status_perkawinan: "Kawin", status_hubungan: "Kepala Keluarga", kewarganegaraan: "WNI", nama_ayah: "Tatang", nama_ibu: "Euis", status_hidup: "Aktif", tanggal_meninggal: null },
      { nik: "3273026102910001", no_kk: "3273020304160074", nama: "Fitri Handayani", tempat_lahir: "Bandung", tanggal_lahir: "1991-02-21", jenis_kelamin: "Perempuan", agama: "Islam", pendidikan: "S1", pekerjaan: "Guru", status_perkawinan: "Kawin", status_hubungan: "Istri", kewarganegaraan: "WNI", nama_ayah: "Rahmat", nama_ibu: "Lilis", status_hidup: "Aktif", tanggal_meninggal: null },
      { nik: "3273021705250002", no_kk: "3273020304160074", nama: "Kenza Alfarizi", tempat_lahir: "Bandung", tanggal_lahir: "2025-05-17", jenis_kelamin: "Laki-laki", agama: "Islam", pendidikan: "Belum Sekolah", pekerjaan: "Belum/Tidak Bekerja", status_perkawinan: "Belum Kawin", status_hubungan: "Anak", kewarganegaraan: "WNI", nama_ayah: "Dedi Kurniawan", nama_ibu: "Fitri Handayani", status_hidup: "Aktif", tanggal_meninggal: null },

      { nik: "3273030803760004", no_kk: "3273031108070019", nama: "Wahyu Hidayat", tempat_lahir: "Cirebon", tanggal_lahir: "1976-03-08", jenis_kelamin: "Laki-laki", agama: "Islam", pendidikan: "S1", pekerjaan: "ASN", status_perkawinan: "Kawin", status_hubungan: "Kepala Keluarga", kewarganegaraan: "WNI", nama_ayah: "H. Marjuki", nama_ibu: "Aminah", status_hidup: "Aktif", tanggal_meninggal: null },
      { nik: "3273034907800001", no_kk: "3273031108070019", nama: "Yulianti", tempat_lahir: "Bandung", tanggal_lahir: "1980-07-09", jenis_kelamin: "Perempuan", agama: "Islam", pendidikan: "D3", pekerjaan: "Perawat", status_perkawinan: "Kawin", status_hubungan: "Istri", kewarganegaraan: "WNI", nama_ayah: "Hasan", nama_ibu: "Nani", status_hidup: "Aktif", tanggal_meninggal: null },
      { nik: "3273031501480001", no_kk: "3273031108070019", nama: "H. Marjuki", tempat_lahir: "Cirebon", tanggal_lahir: "1948-01-15", jenis_kelamin: "Laki-laki", agama: "Islam", pendidikan: "SMA", pekerjaan: "Pensiunan", status_perkawinan: "Cerai Mati", status_hubungan: "Orang Tua", kewarganegaraan: "WNI", nama_ayah: "Sarkim", nama_ibu: "Sarinah", status_hidup: "Meninggal", tanggal_meninggal: "2025-02-03" },

      { nik: "3273041404920002", no_kk: "3273042501190052", nama: "Rizky Ramadhan", tempat_lahir: "Bandung", tanggal_lahir: "1992-04-14", jenis_kelamin: "Laki-laki", agama: "Islam", pendidikan: "S1", pekerjaan: "Desainer Grafis", status_perkawinan: "Kawin", status_hubungan: "Kepala Keluarga", kewarganegaraan: "WNI", nama_ayah: "Ahmad", nama_ibu: "Yeti", status_hidup: "Aktif", tanggal_meninggal: null },
      { nik: "3273045806940001", no_kk: "3273042501190052", nama: "Nadia Safitri", tempat_lahir: "Bogor", tanggal_lahir: "1994-06-18", jenis_kelamin: "Perempuan", agama: "Islam", pendidikan: "S1", pekerjaan: "Karyawan Swasta", status_perkawinan: "Kawin", status_hubungan: "Istri", kewarganegaraan: "WNI", nama_ayah: "Yanto", nama_ibu: "Susi", status_hidup: "Aktif", tanggal_meninggal: null },
      { nik: "3273046308220003", no_kk: "3273042501190052", nama: "Aisyah Humaira", tempat_lahir: "Bandung", tanggal_lahir: "2022-08-23", jenis_kelamin: "Perempuan", agama: "Islam", pendidikan: "PAUD", pekerjaan: "Pelajar", status_perkawinan: "Belum Kawin", status_hubungan: "Anak", kewarganegaraan: "WNI", nama_ayah: "Rizky Ramadhan", nama_ibu: "Nadia Safitri", status_hidup: "Aktif", tanggal_meninggal: null },

      { nik: "3273040509630001", no_kk: "3273040710060027", nama: "Sutrisno", tempat_lahir: "Semarang", tanggal_lahir: "1963-09-05", jenis_kelamin: "Laki-laki", agama: "Islam", pendidikan: "SMA", pekerjaan: "Wiraswasta", status_perkawinan: "Kawin", status_hubungan: "Kepala Keluarga", kewarganegaraan: "WNI", nama_ayah: "Pardi", nama_ibu: "Suti", status_hidup: "Aktif", tanggal_meninggal: null },
      { nik: "3273044204680002", no_kk: "3273040710060027", nama: "Endang Susilowati", tempat_lahir: "Bandung", tanggal_lahir: "1968-04-02", jenis_kelamin: "Perempuan", agama: "Islam", pendidikan: "SMA", pekerjaan: "Mengurus Rumah Tangga", status_perkawinan: "Kawin", status_hubungan: "Istri", kewarganegaraan: "WNI", nama_ayah: "Maman", nama_ibu: "Cicih", status_hidup: "Aktif", tanggal_meninggal: null }
    ],
    kesehatanList: [
      { id_cek: "cek-001", nik: "3273014803580001", tanggal_cek: "2026-12-22", berat_badan: 58, tinggi_badan: 157, tekanan_darah: "135/85", gula_darah: 118, kolesterol: 192, asam_urat: 5.4, riwayat_penyakit: "Hipertensi ringan", catatan: "Kondisi stabil, rutin konsumsi obat pagi hari" },
      { id_cek: "cek-002", nik: "3273014803580001", tanggal_cek: "2026-11-18", berat_badan: 58.5, tinggi_badan: 157, tekanan_darah: "140/88", gula_darah: 124, kolesterol: 198, asam_urat: 5.6, riwayat_penyakit: "Hipertensi ringan", catatan: "Dianjurkan kurangi asupan garam dan rutin jalan pagi" },
      { id_cek: "cek-003", nik: "3273010409240003", tanggal_cek: "2026-12-21", berat_badan: 12.4, tinggi_badan: 87, lingkar_kepala: 48.2, lingkar_lengan: 15.6, status_imunisasi: "Lengkap (DPT-HB-Hib lanjutan)", riwayat_penyakit: "Tidak ada", catatan: "Pertumbuhan sesuai kurva KMS, nafsu makan baik" },
      { id_cek: "cek-004", nik: "3273010409240003", tanggal_cek: "2026-11-15", berat_badan: 12.0, tinggi_badan: 86, lingkar_kepala: 48.0, lingkar_lengan: 15.4, status_imunisasi: "Lengkap", riwayat_penyakit: "Tidak ada", catatan: "Pemberian vitamin A dan PMT Posyandu" },
      { id_cek: "cek-005", nik: "3273021006540001", tanggal_cek: "2026-12-19", berat_badan: 66, tinggi_badan: 165, tekanan_darah: "140/90", gula_darah: 112, kolesterol: 204, asam_urat: 6.8, riwayat_penyakit: "Asam urat, hipertensi", catatan: "Keluhan nyeri sendi lutut ringan saat pagi" },
      { id_cek: "cek-006", nik: "3273021705250002", tanggal_cek: "2026-12-18", berat_badan: 9.8, tinggi_badan: 76, lingkar_kepala: 46.0, lingkar_lengan: 14.5, status_imunisasi: "Campak Rubella (MR)", riwayat_penyakit: "Tidak ada", catatan: "Perkembangan motorik baik" },
      { id_cek: "cek-007", nik: "3273015902610001", tanggal_cek: "2026-12-15", berat_badan: 60, tinggi_badan: 155, tekanan_darah: "138/88", gula_darah: 115, kolesterol: 205, asam_urat: 5.9, riwayat_penyakit: "Kolesterol sedang", catatan: "Pemeriksaan rutin Posbindu RW 01" },
      { id_cek: "cek-008", nik: "3273011205540001", tanggal_cek: "2024-07-10", berat_badan: 61, tinggi_badan: 166, tekanan_darah: "150/92", gula_darah: 142, riwayat_penyakit: "Riwayat jantung & hipertensi", catatan: "Arsip pemeriksaan terakhir sebelum wafat" }
    ]
  };

  function cloneSeed() {
    return JSON.parse(JSON.stringify(SEED_DATA));
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.kkList && parsed.anggotaList) return parsed;
      }
    } catch (e) {}
    return cloneSeed();
  }

  function save(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {}
  }

  function reset() {
    const fresh = cloneSeed();
    save(fresh);
    return fresh;
  }

  function getAuth() {
    try {
      const raw = localStorage.getItem(AUTH_KEY);
      if (raw === "logged_out") return null;
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return { nama: "H. Ahmad Fauzi", email: "kepalarw@siwarga.id", peran: "Kepala RW", inisial: "AF" };
  }

  function login(email) {
    const user = {
      nama: "H. Ahmad Fauzi",
      email: (email || "kepalarw@siwarga.id").trim(),
      peran: "Kepala RW",
      inisial: "AF"
    };
    try { localStorage.setItem(AUTH_KEY, JSON.stringify(user)); } catch (e) {}
    return user;
  }

  function logout() {
    try { localStorage.setItem(AUTH_KEY, "logged_out"); } catch (e) {}
  }

  function formatIdCode(code) {
    return String(code || "").replace(/\s+/g, "").replace(/(.{4})/g, "$1 ").trim();
  }

  function hitungUsia(tglLahir, sampai) {
    const birth = new Date(tglLahir);
    const end = sampai ? new Date(sampai) : REF_DATE;
    if (isNaN(birth.getTime()) || isNaN(end.getTime())) return 0;
    let age = end.getFullYear() - birth.getFullYear();
    const m = end.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && end.getDate() < birth.getDate())) age--;
    return Math.max(0, age);
  }

  function getKategori(warga) {
    if (warga.status_hidup === "Meninggal") return "Meninggal";
    const usia = hitungUsia(warga.tanggal_lahir);
    if (usia >= 60) return "Lansia";
    if (usia < 5) return "Balita";
    return "Aktif";
  }

  function hitungIMT(bb, tb) {
    const b = parseFloat(bb);
    const t = parseFloat(tb);
    if (!b || !t || b <= 0 || t <= 0) return null;
    const m = t / 100;
    const nilai = Math.round((b / (m * m)) * 10) / 10;
    let kategori = "Normal";
    if (nilai < 18.5) kategori = "Berat kurang";
    else if (nilai < 25) kategori = "Normal";
    else if (nilai < 30) kategori = "Berat berlebih";
    else kategori = "Obesitas";
    return { nilai, kategori };
  }

  function formatTanggal(iso) {
    if (!iso) return "-";
    const d = new Date(iso);
    if (isNaN(d.getTime())) return iso;
    return new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "short", year: "numeric" }).format(d);
  }

  function formatAngka(n) {
    return new Intl.NumberFormat("id-ID").format(n);
  }

  function formatDesimal(n) {
    return new Intl.NumberFormat("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(n);
  }

  function validasi16Digit(val) {
    return /^\d{16}$/.test(String(val || "").replace(/\s+/g, ""));
  }

  function getWilayahLabel(data, id_rt) {
    const rt = data.rtList.find((r) => r.id_rt === id_rt);
    if (!rt) return "-";
    const rw = data.rwList.find((w) => w.id_rw === rt.id_rw);
    return (rw ? rw.nomor_rw : "-") + " · " + rt.nomor_rt;
  }

  function computeStats(data) {
    let pendudukAktif = 0, lansiaAktif = 0, balitaAktif = 0, meninggal = 0;
    data.anggotaList.forEach((a) => {
      const k = getKategori(a);
      if (k === "Meninggal") meninggal++;
      else {
        pendudukAktif++;
        if (k === "Lansia") lansiaAktif++;
        if (k === "Balita") balitaAktif++;
      }
    });
    return {
      totalRw: data.rwList.length,
      totalRt: data.rtList.length,
      totalKk: data.kkList.length,
      pendudukAktif,
      lansiaAktif,
      balitaAktif,
      meninggal
    };
  }

  function statusTagHtml(kategori, label) {
    const map = {
      Lansia: "dot-lansia",
      Balita: "dot-balita",
      Meninggal: "dot-meninggal",
      Aktif: "dot-aktif"
    };
    return `<span class="status-tag"><span class="dot ${map[kategori] || "dot-aktif"}"></span><span>${label || kategori}</span></span>`;
  }

  function downloadCSV(filename, headers, rows) {
    const esc = (v) => {
      const s = v === null || v === undefined ? "" : String(v);
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const csv = "\uFEFF" + [headers.map(esc).join(","), ...rows.map((r) => r.map(esc).join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  global.SiWarga = {
    load,
    save,
    reset,
    getAuth,
    login,
    logout,
    formatIdCode,
    hitungUsia,
    getKategori,
    hitungIMT,
    formatTanggal,
    formatAngka,
    formatDesimal,
    validasi16Digit,
    getWilayahLabel,
    computeStats,
    statusTagHtml,
    downloadCSV
  };
})(window);
