document.addEventListener("DOMContentLoaded", function () {
  const shell = SiWargaShell.initShell({ activeNav: "dashboard" });
  if (!shell) return;

  const params = new URLSearchParams(window.location.search);
  const noKk = params.get("no_kk");

  let data = SiWarga.load();
  let editingNik = null;

  const kkNotFound = document.getElementById("kkNotFound");
  const kkContent = document.getElementById("kkContent");

  function getKK() {
    return data.kkList.find((k) => k.no_kk === noKk);
  }

  function render() {
    data = SiWarga.load();
    const kk = getKK();
    if (!kk) {
      kkNotFound.style.display = "block";
      kkContent.style.display = "none";
      return;
    }

    kkNotFound.style.display = "none";
    kkContent.style.display = "block";

    const members = data.anggotaList.filter((a) => a.no_kk === kk.no_kk);
    const activeCount = members.filter((m) => m.status_hidup === "Aktif").length;
    const deceasedCount = members.filter((m) => m.status_hidup === "Meninggal").length;

    document.getElementById("kkHeaderNo").textContent = `No. KK ${SiWarga.formatIdCode(kk.no_kk)} • ${SiWarga.getWilayahLabel(data, kk.id_rt)}`;
    document.getElementById("kkHeaderTitle").textContent = `Keluarga ${kk.kepala_keluarga}`;
    document.getElementById("kkHeaderAddr").textContent = kk.alamat;
    document.getElementById("metaTotal").textContent = `${members.length} orang`;
    document.getElementById("metaAktif").textContent = `${activeCount} jiwa`;
    document.getElementById("metaMeninggal").textContent = `${deceasedCount} jiwa`;
    document.getElementById("metaCreated").textContent = SiWarga.formatTanggal(kk.created_at);

    const listEl = document.getElementById("memberList");
    listEl.innerHTML = members.map((m) => {
      const kat = SiWarga.getKategori(m);
      const usia = SiWarga.hitungUsia(m.tanggal_lahir, m.status_hidup === "Meninggal" ? m.tanggal_meninggal : null);
      const logs = data.kesehatanList.filter((c) => c.nik === m.nik).sort((a, b) => b.tanggal_cek.localeCompare(a.tanggal_cek));
      const latest = logs[0];

      const badgeLabel = kat === "Meninggal"
        ? `Meninggal (${SiWarga.formatTanggal(m.tanggal_meninggal)})`
        : `${kat} • ${usia} th`;

      return `
        <div class="member-row ${m.status_hidup === "Meninggal" ? "deceased" : ""}">
          <div class="member-top">
            <div style="flex:1; min-width:240px;">
              <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
                <a href="kesehatan-warga.html?nik=${m.nik}" class="member-name">${m.nama}</a>
                ${SiWarga.statusTagHtml(kat, badgeLabel)}
              </div>
              <div class="mono" style="font-size:12px; color:var(--text-secondary); margin-top:4px;">
                NIK ${SiWarga.formatIdCode(m.nik)} • ${m.status_hubungan} • ${m.jenis_kelamin}
              </div>
              <div class="member-details">
                <div><span style="color:var(--text-muted);">TTL: </span>${m.tempat_lahir}, ${SiWarga.formatTanggal(m.tanggal_lahir)}</div>
                <div><span style="color:var(--text-muted);">Agama &amp; Status: </span>${m.agama} • ${m.status_perkawinan}</div>
                <div><span style="color:var(--text-muted);">Pendidikan &amp; Kerja: </span>${m.pendidikan} • ${m.pekerjaan}</div>
                <div><span style="color:var(--text-muted);">Orang tua: </span>${m.nama_ayah || "-"} &amp; ${m.nama_ibu || "-"}</div>
              </div>
              ${latest ? `<div class="member-health-chip">Cek terakhir ${SiWarga.formatTanggal(latest.tanggal_cek)}: BB ${latest.berat_badan} kg, TB ${latest.tinggi_badan} cm${latest.tekanan_darah ? `, TD ${latest.tekanan_darah}` : ""}</div>` : ""}
            </div>

            <div style="display:flex; gap:8px; flex-shrink:0;">
              <a href="kesehatan-warga.html?nik=${m.nik}" class="btn btn-secondary btn-sm">${m.status_hidup === "Meninggal" ? "Lihat Arsip" : "Kesehatan"}</a>
              <button class="btn btn-secondary btn-sm" data-edit="${m.nik}">Edit</button>
              <button class="btn btn-secondary btn-sm" data-del="${m.nik}" style="color:var(--cat-danger);">Hapus</button>
            </div>
          </div>
        </div>
      `;
    }).join("");

    listEl.querySelectorAll("[data-edit]").forEach((btn) => {
      btn.addEventListener("click", () => openMemberModal(btn.getAttribute("data-edit")));
    });

    listEl.querySelectorAll("[data-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nik = btn.getAttribute("data-del");
        if (!confirm(`Hapus anggota NIK ${nik}? Jika warga wafat, gunakan tombol Edit untuk mengubah status menjadi Meninggal agar arsip tetap tersimpan.`)) return;
        data.anggotaList = data.anggotaList.filter((a) => a.nik !== nik);
        data.kesehatanList = data.kesehatanList.filter((c) => c.nik !== nik);
        SiWarga.save(data);
        SiWargaShell.refreshNavCounts();
        SiWargaShell.showToast("Anggota keluarga dihapus");
        render();
      });
    });
  }

  // Modal Tambah/Edit Anggota
  const memberModal = document.getElementById("memberModal");
  const statusSelect = document.getElementById("mStatusHidup");
  const tglMeninggalWrap = document.getElementById("mTglMeninggalWrap");

  statusSelect.addEventListener("change", () => {
    tglMeninggalWrap.style.display = statusSelect.value === "Meninggal" ? "block" : "none";
  });

  function openMemberModal(nik) {
    const kk = getKK();
    if (!kk) return;
    editingNik = nik || null;
    document.getElementById("memberFormError").style.display = "none";
    document.getElementById("memberModalTitle").textContent = editingNik ? "Edit Data Anggota Keluarga" : "Tambah Anggota Keluarga";

    const m = editingNik ? data.anggotaList.find((a) => a.nik === editingNik) : null;
    const nikInput = document.getElementById("mNik");
    nikInput.value = m ? m.nik : "";
    nikInput.disabled = Boolean(editingNik);

    document.getElementById("mNama").value = m ? m.nama : "";
    document.getElementById("mJk").value = m ? m.jenis_kelamin : "Laki-laki";
    document.getElementById("mHub").value = m ? m.status_hubungan : "Anak";
    document.getElementById("mTempat").value = m ? m.tempat_lahir : "Bandung";
    document.getElementById("mTglLahir").value = m ? m.tanggal_lahir : "1995-01-01";
    document.getElementById("mAgama").value = m ? m.agama : "Islam";
    document.getElementById("mPendidikan").value = m ? m.pendidikan : "SMA";
    document.getElementById("mPekerjaan").value = m ? m.pekerjaan : "Karyawan Swasta";
    document.getElementById("mKawin").value = m ? m.status_perkawinan : "Belum Kawin";
    document.getElementById("mAyah").value = m ? m.nama_ayah : kk.kepala_keluarga;
    document.getElementById("mIbu").value = m ? m.nama_ibu : "";
    statusSelect.value = m ? m.status_hidup : "Aktif";
    document.getElementById("mTglMeninggal").value = (m && m.tanggal_meninggal) ? m.tanggal_meninggal : "2026-12-24";
    tglMeninggalWrap.style.display = statusSelect.value === "Meninggal" ? "block" : "none";

    memberModal.classList.add("open");
  }

  document.getElementById("openAddMemberBtn").addEventListener("click", () => openMemberModal(null));
  document.getElementById("closeMemberModal").addEventListener("click", () => memberModal.classList.remove("open"));
  document.getElementById("cancelMemberBtn").addEventListener("click", () => memberModal.classList.remove("open"));

  document.getElementById("memberForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const err = document.getElementById("memberFormError");
    const nik = document.getElementById("mNik").value.replace(/\D/g, "");
    const nama = document.getElementById("mNama").value.trim();
    const statusHidup = statusSelect.value;
    const tglMeninggal = statusHidup === "Meninggal" ? document.getElementById("mTglMeninggal").value : null;

    if (!SiWarga.validasi16Digit(nik)) {
      err.textContent = "NIK harus terdiri dari tepat 16 digit angka";
      err.style.display = "block";
      return;
    }
    if (!nama) {
      err.textContent = "Nama lengkap wajib diisi";
      err.style.display = "block";
      return;
    }
    if (statusHidup === "Meninggal" && !tglMeninggal) {
      err.textContent = "Tanggal meninggal wajib diisi untuk status Meninggal";
      err.style.display = "block";
      return;
    }

    const payload = {
      nik,
      no_kk: noKk,
      nama,
      jenis_kelamin: document.getElementById("mJk").value,
      status_hubungan: document.getElementById("mHub").value,
      tempat_lahir: document.getElementById("mTempat").value.trim(),
      tanggal_lahir: document.getElementById("mTglLahir").value,
      agama: document.getElementById("mAgama").value,
      pendidikan: document.getElementById("mPendidikan").value.trim(),
      pekerjaan: document.getElementById("mPekerjaan").value.trim(),
      status_perkawinan: document.getElementById("mKawin").value,
      kewarganegaraan: "WNI",
      nama_ayah: document.getElementById("mAyah").value.trim(),
      nama_ibu: document.getElementById("mIbu").value.trim(),
      status_hidup: statusHidup,
      tanggal_meninggal: tglMeninggal
    };

    if (editingNik) {
      data.anggotaList = data.anggotaList.map((a) => (a.nik === editingNik ? payload : a));
      SiWargaShell.showToast(`Data ${nama} diperbarui`);
    } else {
      data.anggotaList.push(payload);
      SiWargaShell.showToast(`${nama} ditambahkan ke KK`);
    }

    SiWarga.save(data);
    SiWargaShell.refreshNavCounts();
    memberModal.classList.remove("open");
    render();
  });

  // Modal Edit KK
  const editKkModal = document.getElementById("editKkModal");
  document.getElementById("openEditKkBtn").addEventListener("click", () => {
    const kk = getKK();
    if (!kk) return;
    document.getElementById("eKepala").value = kk.kepala_keluarga;
    document.getElementById("eAlamat").value = kk.alamat;
    const rtSel = document.getElementById("eRt");
    rtSel.innerHTML = data.rtList.map((rt) => `<option value="${rt.id_rt}">${SiWarga.getWilayahLabel(data, rt.id_rt)}</option>`).join("");
    rtSel.value = kk.id_rt;
    editKkModal.classList.add("open");
  });
  document.getElementById("closeEditKkModal").addEventListener("click", () => editKkModal.classList.remove("open"));
  document.getElementById("cancelEditKkBtn").addEventListener("click", () => editKkModal.classList.remove("open"));

  document.getElementById("editKkForm").addEventListener("submit", (e) => {
    e.preventDefault();
    data.kkList = data.kkList.map((k) =>
      k.no_kk === noKk
        ? {
            ...k,
            kepala_keluarga: document.getElementById("eKepala").value.trim(),
            id_rt: document.getElementById("eRt").value,
            alamat: document.getElementById("eAlamat").value.trim()
          }
        : k
    );
    SiWarga.save(data);
    editKkModal.classList.remove("open");
    SiWargaShell.showToast("Informasi Kartu Keluarga diperbarui");
    render();
  });

  document.getElementById("deleteKkBtn").addEventListener("click", () => {
    if (!confirm(`Hapus Kartu Keluarga ${noKk} beserta seluruh anggotanya?`)) return;
    const removedNiks = new Set(data.anggotaList.filter((a) => a.no_kk === noKk).map((a) => a.nik));
    data.kkList = data.kkList.filter((k) => k.no_kk !== noKk);
    data.anggotaList = data.anggotaList.filter((a) => a.no_kk !== noKk);
    data.kesehatanList = data.kesehatanList.filter((c) => !removedNiks.has(c.nik));
    SiWarga.save(data);
    window.location.href = "index.html";
  });

  render();
});
