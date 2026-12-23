/* =========================================================
   Perpustakaan Kampus UMRAH - JavaScript native
   Fitur: pencarian, filter, reset, empty state, validasi form,
   dialog detail, dan navigasi ponsel.
   ========================================================= */
document.addEventListener("DOMContentLoaded", () => {
  const searchForm = document.getElementById("catalog-search-form");
  const searchInput = document.getElementById("search-input");
  const filterButtons = [...document.querySelectorAll(".filter-btn")];
  const resetButton = document.getElementById("reset-filter-btn");
  const showAllButton = document.getElementById("show-all-btn");
  const cards = [...document.querySelectorAll(".catalog-card")];
  const cardsGrid = document.getElementById("cards-grid");
  const emptyState = document.getElementById("empty-state");
  let activeCategory = "Semua";

  function applyCatalogFilter() {
    const keyword = searchInput.value.trim().toLocaleLowerCase("id");
    let visibleCount = 0;

    cards.forEach((card) => {
      const category = card.dataset.category.toLocaleLowerCase("id");
      const searchableText = [
        card.dataset.title,
        card.dataset.desc,
        card.dataset.category
      ].join(" ").toLocaleLowerCase("id");

      const categoryMatches = activeCategory === "Semua" || category === activeCategory.toLocaleLowerCase("id");
      const textMatches = keyword === "" || searchableText.includes(keyword);
      const visible = categoryMatches && textMatches;

      card.hidden = !visible;
      if (visible) visibleCount += 1;
    });

    cardsGrid.hidden = visibleCount === 0;
    emptyState.hidden = visibleCount !== 0;
  }

  function setActiveCategory(category) {
    activeCategory = category;
    filterButtons.forEach((button) => {
      const selected = button.dataset.filter === category;
      button.classList.toggle("active", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    applyCatalogFilter();
  }

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => setActiveCategory(button.dataset.filter));
  });

  searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    applyCatalogFilter();
  });
  searchInput.addEventListener("input", applyCatalogFilter);

  function resetCatalog() {
    searchInput.value = "";
    setActiveCategory("Semua");
    searchInput.focus();
  }
  resetButton.addEventListener("click", resetCatalog);
  showAllButton.addEventListener("click", resetCatalog);

  // Dialog detail untuk setiap kartu informasi.
  const detailContent = {
    peminjaman: {
      title: "Peminjaman Buku",
      category: "Layanan",
      description: "Informasi panduan peminjaman dan pengembalian koleksi perpustakaan. Periksa jadwal layanan sebelum datang dan siapkan identitas mahasiswa saat membutuhkan layanan."
    },
    teknologi: {
      title: "Buku Teknologi Web",
      category: "Koleksi",
      description: "Koleksi referensi pembelajaran HTML, CSS, JavaScript, dan perancangan web yang dapat mendukung kegiatan praktikum serta pengembangan proyek perkuliahan."
    },
    digital: {
      title: "Referensi Digital",
      category: "Digital",
      description: "Informasi akses sumber digital seperti e-book dan jurnal untuk mendukung pencarian literatur, penyusunan tugas, dan kegiatan akademik."
    }
  };
  const detailDialog = document.getElementById("detail-dialog");
  const dialogTitle = document.getElementById("dialog-title");
  const dialogCategory = document.getElementById("dialog-category");
  const dialogDescription = document.getElementById("dialog-description");

  document.querySelectorAll("[data-detail]").forEach((button) => {
    button.addEventListener("click", () => {
      const detail = detailContent[button.dataset.detail];
      if (!detail) return;
      dialogTitle.textContent = detail.title;
      dialogCategory.textContent = detail.category;
      dialogDescription.textContent = detail.description;
      if (typeof detailDialog.showModal === "function") detailDialog.showModal();
      else detailDialog.setAttribute("open", "");
    });
  });
  const closeDialog = () => {
    if (typeof detailDialog.close === "function") detailDialog.close();
    else detailDialog.removeAttribute("open");
  };
  document.getElementById("dialog-close").addEventListener("click", closeDialog);
  document.getElementById("dialog-ok").addEventListener("click", closeDialog);
  detailDialog.addEventListener("click", (event) => {
    if (event.target === detailDialog) closeDialog();
  });

  // Validasi sisi klien. Formulir tidak mengirim data ke server.
  const interestForm = document.getElementById("interest-form");
  const successMessage = document.getElementById("form-success");
  const fields = {
    nama: document.getElementById("form-nama"),
    email: document.getElementById("form-email"),
    topik: document.getElementById("form-topik"),
    pesan: document.getElementById("form-pesan")
  };
  const errors = {
    nama: document.getElementById("error-nama"),
    email: document.getElementById("error-email"),
    topik: document.getElementById("error-topik"),
    pesan: document.getElementById("error-pesan")
  };

  function showFieldError(name, message) {
    errors[name].textContent = message;
    fields[name].setAttribute("aria-invalid", "true");
    fields[name].setAttribute("aria-describedby", errors[name].id);
  }
  function clearFieldError(name) {
    errors[name].textContent = "";
    fields[name].removeAttribute("aria-invalid");
    fields[name].removeAttribute("aria-describedby");
  }

  Object.keys(fields).forEach((name) => {
    fields[name].addEventListener("input", () => {
      if (fields[name].value.trim()) clearFieldError(name);
      successMessage.hidden = true;
    });
    fields[name].addEventListener("change", () => {
      if (fields[name].value.trim()) clearFieldError(name);
    });
  });

  interestForm.addEventListener("submit", (event) => {
    event.preventDefault();
    successMessage.hidden = true;
    let isValid = true;

    Object.keys(fields).forEach(clearFieldError);

    if (fields.nama.value.trim().length < 2) {
      showFieldError("nama", "Nama wajib diisi minimal 2 karakter.");
      isValid = false;
    }

    const emailValue = fields.email.value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailPattern.test(emailValue)) {
      showFieldError("email", "Masukkan alamat email yang valid.");
      isValid = false;
    }

    if (!fields.topik.value) {
      showFieldError("topik", "Silakan pilih topik kebutuhan.");
      isValid = false;
    }

    if (fields.pesan.value.trim().length < 5) {
      showFieldError("pesan", "Pesan wajib diisi minimal 5 karakter.");
      isValid = false;
    }

    if (!isValid) {
      const firstInvalid = interestForm.querySelector('[aria-invalid="true"]');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    successMessage.hidden = false;
    interestForm.reset();
    successMessage.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });

  // Navigasi hamburger untuk layar ponsel.
  const menuToggle = document.getElementById("menu-toggle");
  const mainNav = document.getElementById("main-nav");
  menuToggle.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Tutup navigasi" : "Buka navigasi");
    menuToggle.textContent = isOpen ? "×" : "☰";
  });
  mainNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mainNav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Buka navigasi");
      menuToggle.textContent = "☰";
    });
  });
});
