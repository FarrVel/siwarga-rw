document.addEventListener("DOMContentLoaded", function () {
  const shell = SiWargaShell.initShell({ activeNav: "scan" });
  if (!shell) return;

  const data = SiWarga.load();
  const params = new URLSearchParams(window.location.search);

  const SAMPLE_OCR = {
    no_kk: "3273011205140009",
    kepala_keluarga: "Hendra Wijaya",
    alamat: "Jl. Melati No. 18, Kel. Sukamaju",
    members: [
      { nik: "3273011408850001", nama: "Hendra Wijaya", jenis_kelamin: "Laki-laki", tempat_lahir: "Bandung", tanggal_lahir: "1985-08-14", agama: "Islam", pendidikan: "S1", pekerjaan: "Karyawan Swasta", status_perkawinan: "Kawin", status_hubungan: "Kepala Keluarga", nama_ayah: "Sudirman", nama_ibu: "Ratna" },
      { nik: "3273015203880004", nama: "Rina Kusuma", jenis_kelamin: "Perempuan", tempat_lahir: "Cimahi", tanggal_lahir: "1988-03-12", agama: "Islam", pendidikan: "S1", pekerjaan: "Wirausaha", status_perkawinan: "Kawin", status_hubungan: "Istri", nama_ayah: "Mulyono", nama_ibu: "Siti" },
      { nik: "3273010911230002", nama: "Rafif Wijaya", jenis_kelamin: "Laki-laki", tempat_lahir: "Bandung", tanggal_lahir: "2023-11-09", agama: "Islam", pendidikan: "Belum Sekolah", pekerjaan: "Belum/Tidak Bekerja", status_perkawinan: "Belum Kawin", status_hubungan: "Anak", nama_ayah: "Hendra Wijaya", nama_ibu: "Rina Kusuma" }
    ]
  };

  let mode = params.get("mode") === "manual" ? "manual" : "ocr";
  let step = "upload";
  let previewUrl = null;
  let fileName = "contoh-kk-hendra-wijaya.jpg";
  let draftMembers = [];

  const rwSel = document.getElementById("rwSelect");
  const rtSel = document.getElementById("rtSelect");
  const uploadBox = document.getElementById("ocrUploadBox");
  const scanBox = document.getElementById("ocrScanningBox");
  const verifyForm = document.getElementById("verifyForm");
  const previewCol = document.getElementById("ocrPreviewCol");
  const verifyGrid = document.getElementById("verifyGrid");

  function populateRegions() {
    rwSel.innerHTML = data.rwList.map((rw) => `<option value="${rw.id_rw}">${rw.nomor_rw}</option>`).join("");
    updateRtSelect();
  }

  function updateRtSelect() {
    const rts = data.rtList.filter((r) => r.id_rw === rwSel.value);
    rtSel.innerHTML = rts.map((r) => `<option value="${r.id_rt}">${r.nomor_rt} — ${r.nama_ketua_rt}</option>`).join("");
  }

  rwSel.addEventListener("change", updateRtSelect);

  function updateView() {
    document.querySelectorAll("#modeTabs .seg-btn").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-mode") === mode);
    });

    if (mode === "manual") {
      uploadBox.style.display = "none";
      scanBox.style.display = "none";
      verifyForm.style.display = "block";
      previewCol.style.display = "none";
      verifyGrid.className = "";
      document.getElementById("formHeading").textContent = "Formulir Kartu Keluarga Baru";
      if (!draftMembers.length) addEmptyRow("Kepala Keluarga");
      renderDraftMembers();
    } else {
      verifyGrid.className = "grid-5-7";
      previewCol.style.display = "block";
      document.getElementById("formHeading").textContent = "Hasil Ekstraksi OCR (Periksa & Koreksi)";
      uploadBox.style.display = step === "upload" ? "block" : "none";
      scanBox.style.display = step === "scanning" ? "block" : "none";
      verifyForm.style.display = step === "verify" ? "block" : "none";
    }
  }

  function addEmptyRow(hub) {
    draftMembers.push({
      nik: "",
      nama: "",
      jenis_kelamin: "Laki-laki",
      tempat_lahir: "Bandung",
      tanggal_lahir: "1990-01-01",
      agama: "Islam",
      pendidikan: "SMA",
      pekerjaan: "Karyawan Swasta",
      status_perkawinan: "Belum Kawin",
      status_hubungan: hub || "Anak",
      nama_ayah: document.getElementById("fKepala").value || "",
      nama_ibu: ""
    });
  }

  function renderPreviewDoc() {
    document.getElementById("ocrFileMeta").textContent = `${fileName} • Selesai 0,9 dtk`;
    const body = document.getElementById("ocrPreviewBody");
    if (previewUrl) {
      body.innerHTML = `<div style="border-radius:12px; overflow:hidden; border:1px solid var(--hairline-strong); background:var(--raised);"><img src="${previewUrl}" alt="Foto KK asli" style="width:100%; max-height:520px; object-fit:contain; display:block;" /></div>`;
      return;
    }
    body.innerHTML = `
      <div class="kk-paper">
        <div class="kk-paper-header">
          <div style="font-size:13px; font-weight:600; letter-spacing:0.04em;">KARTU KELUARGA</div>
          <div class="mono" style="font-size:12px; color:#334155; margin-top:4px;">No. ${SiWarga.formatIdCode(SAMPLE_OCR.no_kk)}</div>
        </div>
        <div class="kk-paper-meta">
          <span style="color:#475569;">Kepala Keluarga</span><strong style="text-transform:uppercase;">${SAMPLE_OCR.kepala_keluarga}</strong>
          <span style="color:#475569;">Alamat</span><span>${SAMPLE_OCR.alamat}</span>
          <span style="color:#475569;">RT / RW</span><span class="mono">002 / 001</span>
        </div>
        <table class="kk-paper-table">
          <thead><tr><th>No</th><th>Nama Lengkap</th><th>NIK</th></tr></thead>
          <tbody>
            ${SAMPLE_OCR.members.map((m, i) => `<tr><td>${i + 1}</td><td style="text-transform:uppercase;">${m.nama}</td><td class="mono">${m.nik}</td></tr>`).join("")}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderDraftMembers() {
    document.getElementById("draftMembersTitle").textContent = `Anggota Keluarga (${draftMembers.length})`;
    const wrap = document.getElementById("draftMembersWrap");

    wrap.innerHTML = draftMembers.map((m, idx) => {
      const kat = SiWarga.getKategori({ status_hidup: "Aktif", tanggal_lahir: m.tanggal_lahir });
      return `
        <div class="draft-member-card" data-idx="${idx}">
          <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:10px;">
            <div style="display:flex; align-items:center; gap:10px;">
              <span class="mono" style="font-size:12px; color:var(--text-muted);">#${idx + 1}</span>
              ${SiWarga.statusTagHtml(kat, kat)}
            </div>
            ${draftMembers.length > 1 ? `<button type="button" class="btn btn-secondary btn-sm" data-rm="${idx}" style="color:var(--cat-danger);">Hapus</button>` : ""}
          </div>
          <div class="grid-2">
            <div class="field"><label>NIK (16 digit)</label><input class="input mono" data-k="nik" maxlength="16" value="${m.nik}" /></div>
            <div class="field"><label>Nama Lengkap</label><input class="input" data-k="nama" value="${m.nama}" /></div>
            <div class="field"><label>Tanggal Lahir</label><input class="input" data-k="tanggal_lahir" type="date" value="${m.tanggal_lahir}" /></div>
            <div class="field"><label>Hubungan Keluarga</label>
              <select class="select" data-k="status_hubungan">
                ${["Kepala Keluarga", "Istri", "Suami", "Anak", "Orang Tua", "Famili Lain"].map((h) => `<option ${m.status_hubungan === h ? "selected" : ""}>${h}</option>`).join("")}
              </select>
            </div>
            <div class="field" style="margin-bottom:0;"><label>Jenis Kelamin</label>
              <select class="select" data-k="jenis_kelamin">
                <option ${m.jenis_kelamin === "Laki-laki" ? "selected" : ""}>Laki-laki</option>
                <option ${m.jenis_kelamin === "Perempuan" ? "selected" : ""}>Perempuan</option>
              </select>
            </div>
            <div class="field" style="margin-bottom:0;"><label>Pekerjaan</label><input class="input" data-k="pekerjaan" value="${m.pekerjaan}" /></div>
          </div>
        </div>
      `;
    }).join("");

    wrap.querySelectorAll(".draft-member-card").forEach((card) => {
      const idx = parseInt(card.getAttribute("data-idx"), 10);
      card.querySelectorAll("[data-k]").forEach((inp) => {
        inp.addEventListener("input", () => {
          const k = inp.getAttribute("data-k");
          let v = inp.value;
          if (k === "nik") {
            v = v.replace(/\D/g, "");
            inp.value = v;
          }
          draftMembers[idx][k] = v;
          if (k === "tanggal_lahir") renderDraftMembers();
        });
      });
    });

    wrap.querySelectorAll("[data-rm]").forEach((btn) => {
      btn.addEventListener("click", () => {
        draftMembers.splice(parseInt(btn.getAttribute("data-rm"), 10), 1);
        renderDraftMembers();
      });
    });
  }

  function runOcr(url, name) {
    previewUrl = url;
    fileName = name;
    step = "scanning";
    document.getElementById("scanningFileName").textContent = `Berkas: ${fileName}`;
    updateView();

    setTimeout(() => {
      document.getElementById("fNoKk").value = SAMPLE_OCR.no_kk;
      document.getElementById("fNoKkCount").textContent = `${SAMPLE_OCR.no_kk.length}/16 digit`;
      document.getElementById("fKepala").value = SAMPLE_OCR.kepala_keluarga;
      document.getElementById("fAlamat").value = SAMPLE_OCR.alamat;
      draftMembers = JSON.parse(JSON.stringify(SAMPLE_OCR.members));
      step = "verify";
      renderPreviewDoc();
      renderDraftMembers();
      updateView();
    }, 850);
  }

  document.getElementById("kkFileInput").addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const url = file.type.startsWith("image/") ? URL.createObjectURL(file) : null;
    runOcr(url, file.name);
  });

  document.getElementById("useSampleOcrBtn").addEventListener("click", () => {
    runOcr(null, "contoh-kk-hendra-wijaya.jpg");
  });

  document.getElementById("rescanBtn").addEventListener("click", () => {
    step = "upload";
    updateView();
  });

  document.getElementById("addRowBtn").addEventListener("click", () => {
    addEmptyRow("Anak");
    renderDraftMembers();
  });

  document.getElementById("fNoKk").addEventListener("input", (e) => {
    const v = e.target.value.replace(/\D/g, "");
    e.target.value = v;
    document.getElementById("fNoKkCount").textContent = `${v.length}/16 digit`;
  });

  document.querySelectorAll("#modeTabs .seg-btn").forEach((b) => {
    b.addEventListener("click", () => {
      mode = b.getAttribute("data-mode");
      updateView();
    });
  });

  verifyForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const err = document.getElementById("verifyError");
    const noKk = document.getElementById("fNoKk").value.replace(/\D/g, "");
    const kepala = document.getElementById("fKepala").value.trim();
    const alamat = document.getElementById("fAlamat").value.trim();

    if (!SiWarga.validasi16Digit(noKk)) {
      err.textContent = "Nomor KK harus terdiri dari tepat 16 digit angka";
      err.style.display = "block";
      return;
    }
    if (!kepala || !alamat) {
      err.textContent = "Kepala Keluarga dan Alamat wajib diisi";
      err.style.display = "block";
      return;
    }
    for (let i = 0; i < draftMembers.length; i++) {
      if (!SiWarga.validasi16Digit(draftMembers[i].nik)) {
        err.textContent = `NIK anggota #${i + 1} harus tepat 16 digit angka`;
        err.style.display = "block";
        return;
      }
      if (!draftMembers[i].nama.trim()) {
        err.textContent = `Nama lengkap anggota #${i + 1} wajib diisi`;
        err.style.display = "block";
        return;
      }
    }

    const store = SiWarga.load();
    const newKk = {
      no_kk: noKk,
      id_rt: rtSel.value,
      alamat,
      kepala_keluarga: kepala,
      file_scan_kk: mode === "ocr" ? fileName : null,
      created_at: "2026-12-24"
    };

    const newMembers = draftMembers.map((m) => ({
      ...m,
      no_kk: noKk,
      kewarganegaraan: "WNI",
      status_hidup: "Aktif",
      tanggal_meninggal: null
    }));

    store.kkList = [newKk, ...store.kkList.filter((k) => k.no_kk !== noKk)];
    store.anggotaList = [...newMembers, ...store.anggotaList.filter((a) => !newMembers.some((nm) => nm.nik === a.nik))];
    SiWarga.save(store);
    window.location.href = `detail-kk.html?no_kk=${noKk}`;
  });

  populateRegions();
  updateView();
});
