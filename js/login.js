document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("loginForm");
  const emailInput = document.getElementById("emailInput");
  const passInput = document.getElementById("passwordInput");
  const errBox = document.getElementById("loginError");

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    const email = emailInput.value.trim();
    const pass = passInput.value.trim();

    if (!email || !pass) {
      errBox.textContent = "Masukkan email dan kata sandi untuk melanjutkan";
      errBox.style.display = "block";
      return;
    }

    errBox.style.display = "none";
    SiWarga.login(email);
    window.location.href = "index.html";
  });
});
