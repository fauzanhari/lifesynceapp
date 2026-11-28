(() => {
  const data = window.LIFESYNC_DATA;
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  let activePage = "home", chartRange = "day", toastTimer, resizeTimer;
  const modal = $("#modalBackdrop");

  function toast(message) {
    const el = $("#toast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2800);
  }

  function updateUserDisplay() {
    if (!data.user) return;
    const name = data.user.name || "Alex Johnson";
    const firstName = data.user.firstName || name.split(" ")[0];
    const initials = name
      .split(" ")
      .map(part => part[0])
      .filter(Boolean)
      .slice(0, 2)
      .join("")
      .toUpperCase() || "AJ";

    const greetingEl = $("#greetingName");
    if (greetingEl) greetingEl.textContent = firstName;

    const profileNameEl = $("#profileName");
    if (profileNameEl) profileNameEl.textContent = name;

    const infoNameEl = $("#infoName");
    if (infoNameEl) infoNameEl.textContent = name;

    $$(".avatar, .header-avatar, .profile-avatar").forEach(el => {
      el.textContent = initials;
    });
  }

  function showPage(page) {
    if (!$("#page-" + page)) return;
    activePage = page;

    $$(".page").forEach(p => p.classList.toggle("active", p.dataset.page === page));
    $$(".nav-item").forEach(b => b.classList.toggle("active", b.dataset.nav === page));
    $$(".desktop-nav-item").forEach(b => b.classList.toggle("active", b.dataset.nav === page));

    // Handle mobile bottom nav visibility via class instead of inline style
    const bottom = $("#bottomNav");
    if (bottom) {
      const hideOn = ["device", "notifications"];
      bottom.classList.toggle("nav-hidden", hideOn.includes(page));
    }

    window.scrollTo({ top: 0, behavior: "smooth" });

    requestAnimationFrame(() => {
      if (page === "analytics") {
        drawAnalytics();
      } else if (page === "ecg") {
        const liveCanvas = $("#liveEcg");
        if (liveCanvas) drawEcg(liveCanvas, 1);
      } else if (page === "home") {
        const homeCanvas = $("#homeEcg");
        if (homeCanvas) drawEcg(homeCanvas, 1);
      }
    });
  }

  function openApp() {
    $("#authView").classList.add("hidden");
    $("#appView").classList.remove("hidden");

    updateUserDisplay();
    renderReadings();
    renderContacts();
    renderNotifications();
    showPage("home");

    setTimeout(() => {
      startEcgAnimation($("#homeEcg"), 0.00020);
      startEcgAnimation($("#liveEcg"), 0.00034);
    }, 100);
  }

  function openModal(title, html) {
    $("#modalTitle").textContent = title;
    $("#modalBody").innerHTML = html;
    modal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    modal.classList.add("hidden");
    document.body.style.overflow = "";
  }

  function renderReadings() {
    const list = data.readings.slice(0, 5);
    const rows = list
      .map(
        r => `
      <div class="reading-row">
        <span>${escapeHtml(r.time)}</span>
        <b>${escapeHtml(String(r.heartRate))} bpm</b>
        <span class="reading-status">${escapeHtml(r.status)}</span>
      </div>`
      )
      .join("");

    const readingList = $("#readingList");
    if (readingList) readingList.innerHTML = rows;

    const ecgReadingList = $("#ecgReadingList");
    if (ecgReadingList) ecgReadingList.innerHTML = rows;
  }

  function renderContacts() {
    const container = $("#contactsList");
    if (!container) return;

    if (!data.contacts || data.contacts.length === 0) {
      container.innerHTML = '<p class="subtle" style="padding:16px;text-align:center;">Belum ada kontak darurat.</p>';
      return;
    }

    container.innerHTML = data.contacts
      .map((c, i) => {
        const initials = c.name
          .split(" ")
          .map(x => x[0])
          .slice(0, 2)
          .join("")
          .toUpperCase() || "C";
        return `
        <div class="contact-row">
          <span class="contact-avatar">${initials}</span>
          <div class="contact-copy">
            <b>${escapeHtml(c.name)}</b>
            <span>${escapeHtml(c.relation)} · ${escapeHtml(c.phone)}</span>
          </div>
          <button aria-label="Edit contact" data-edit-contact="${i}">
            <i class="icon icon-pencil"></i>
          </button>
        </div>`;
      })
      .join("");
  }

  function renderNotifications() {
    const container = $("#notificationList");
    if (!container) return;

    const icons = {
      device: "bluetooth",
      normal: "clipboard-check",
      warning: "alert-triangle",
      critical: "alert-circle"
    };

    container.innerHTML = data.notifications
      .map(
        n => `
      <article class="notification-item ${n.unread ? "unread" : ""}">
        <span class="notification-icon ${escapeHtml(n.type)}">
          <i class="icon icon-${icons[n.type] || "bell"}"></i>
        </span>
        <div class="notification-copy">
          <b>${escapeHtml(n.title)}</b>
          <p>${escapeHtml(n.message)}</p>
          <time>${escapeHtml(n.time)}</time>
        </div>
      </article>`
      )
      .join("");
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, c => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[c]));
  }

  function drawEcg(canvas, scale = 1, offset = 0) {
    if (!canvas || !canvas.isConnected) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const w = Math.max(1, rect.width);
    const h = Math.max(1, rect.height);
    if (!w || !h) return;

    const targetW = Math.round(w * dpr);
    const targetH = Math.round(h * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    ctx.strokeStyle = "#2787c2";
    ctx.lineWidth = 2.2;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.beginPath();

    const base = h * 0.52;
    const amp = h * 0.35;
    const cycles = 3.2;

    for (let x = 0; x <= w; x++) {
      const phase = ((x / w) * cycles + offset) % 1;
      const noise = Math.sin(x * 0.12 + offset * 18) * 0.6;
      let y = base + noise;

      if (phase > 0.12 && phase < 0.23) {
        y -= Math.sin(((phase - 0.12) / 0.11) * Math.PI) * amp * 0.14; // P wave
      }
      if (phase > 0.34 && phase < 0.40) {
        y -= Math.sin(((phase - 0.34) / 0.06) * Math.PI) * amp * 1.15; // Q-R wave
      }
      if (phase > 0.40 && phase < 0.46) {
        y += Math.sin(((phase - 0.40) / 0.06) * Math.PI) * amp * 0.9; // S wave
      }
      if (phase > 0.63 && phase < 0.79) {
        y -= Math.sin(((phase - 0.63) / 0.16) * Math.PI) * amp * 0.22; // T wave
      }

      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  const ecgAnimations = new WeakMap();
  function startEcgAnimation(canvas, speed) {
    if (!canvas || ecgAnimations.has(canvas)) return;
    const state = { offset: 0, frame: 0 };
    ecgAnimations.set(canvas, state);

    const animate = () => {
      if (!canvas.isConnected) {
        ecgAnimations.delete(canvas);
        return;
      }
      state.offset = (state.offset + speed * 16.67) % 1;
      if (!document.hidden && canvas.getBoundingClientRect().width > 0) {
        drawEcg(canvas, 1, state.offset);
      }
      state.frame = requestAnimationFrame(animate);
    };
    state.frame = requestAnimationFrame(animate);
  }

  function drawAnalytics() {
    const canvas = $("#analyticsChart");
    if (!canvas) return;

    const values = data.charts[chartRange];
    if (!values || !values.length) return;

    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const w = Math.max(1, rect.width);
    const h = Math.max(1, rect.height);
    if (!w || !h) return;

    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);

    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const pad = 12;
    const min = Math.min(...values) - 4;
    const max = Math.max(...values) + 4;

    // Grid lines
    ctx.strokeStyle = "#edf2f7";
    ctx.lineWidth = 1;
    for (let i = 0; i < 4; i++) {
      const y = pad + (i * (h - 2 * pad)) / 3;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    const pts = values.map((v, i) => ({
      x: pad + (i * (w - 2 * pad)) / (values.length - 1),
      y: h - pad - ((v - min) / (max - min)) * (h - 2 * pad)
    }));

    // Area fill gradient
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "rgba(23, 105, 170, 0.22)");
    grad.addColorStop(1, "rgba(23, 105, 170, 0.0)");

    ctx.beginPath();
    pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    ctx.lineTo(pts.at(-1).x, h);
    ctx.lineTo(pts[0].x, h);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // Line stroke
    ctx.beginPath();
    pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    ctx.strokeStyle = "#1b74b0";
    ctx.lineWidth = 2.6;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.stroke();

    // Data points dots
    pts.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.strokeStyle = "#1b74b0";
      ctx.lineWidth = 2;
      ctx.stroke();
    });

    const avg = Math.round(values.reduce((a, b) => a + b, 0) / values.length);
    const avgEl = $("#chartAverage");
    if (avgEl) avgEl.innerHTML = `${avg} <small>bpm</small>`;

    const axes = {
      day: ["00:00", "12:00", "23:59"],
      week: ["MON", "THU", "SUN"],
      month: ["1 NOV", "15 NOV", "30 NOV"],
      year: ["JAN", "JUN", "DEC"]
    };

    const startEl = $("#axisStart");
    const midEl = $("#axisMid");
    const endEl = $("#axisEnd");
    if (startEl && midEl && endEl && axes[chartRange]) {
      startEl.textContent = axes[chartRange][0];
      midEl.textContent = axes[chartRange][1];
      endEl.textContent = axes[chartRange][2];
    }
  }

  function updateDateLabel() {
    const el = $("#todayLabel");
    if (!el) return;
    const now = new Date();
    el.textContent = now
      .toLocaleDateString("en-US", {
        weekday: "long",
        day: "2-digit",
        month: "long",
        year: "numeric"
      })
      .toUpperCase();
  }

  function editProfile() {
    openModal(
      "Edit Profile",
      `<form id="profileForm" class="modal-content">
        <div class="modal-field">
          <label for="modalFullName">Full name</label>
          <input id="modalFullName" name="name" required value="${escapeHtml(data.user.name)}">
        </div>
        <div class="modal-field">
          <label for="modalEmail">Email address</label>
          <input id="modalEmail" name="email" type="email" required value="${escapeHtml(data.user.email)}">
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" id="cancelModal">Cancel</button>
          <button class="btn btn-primary" type="submit">Save changes</button>
        </div>
      </form>`
    );

    $("#cancelModal").onclick = closeModal;
    $("#profileForm").onsubmit = e => {
      e.preventDefault();
      const fd = new FormData(e.currentTarget);
      data.user.name = fd.get("name").trim();
      data.user.firstName = data.user.name.split(" ")[0];
      data.user.email = fd.get("email").trim();
      updateUserDisplay();
      closeModal();
      toast("Profil berhasil diperbarui (data demo).");
    };
  }

  function addContact(index = null) {
    const isEdit = index !== null;
    const old = isEdit ? data.contacts[index] : { name: "", relation: "Family contact", phone: "" };

    openModal(
      isEdit ? "Edit Emergency Contact" : "Add Emergency Contact",
      `<form id="contactForm" class="modal-content">
        <div class="modal-field">
          <label for="contactNameInput">Contact name</label>
          <input id="contactNameInput" name="name" required value="${escapeHtml(old.name)}" placeholder="Nama kontak">
        </div>
        <div class="modal-field">
          <label for="contactRelInput">Relationship</label>
          <input id="contactRelInput" name="relation" required value="${escapeHtml(old.relation)}" placeholder="Family, friend, etc.">
        </div>
        <div class="modal-field">
          <label for="contactPhoneInput">Phone number</label>
          <input id="contactPhoneInput" name="phone" required value="${escapeHtml(old.phone)}" placeholder="+62 812...">
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" id="cancelModal">Cancel</button>
          <button class="btn btn-primary" type="submit">${isEdit ? "Save changes" : "Save contact"}</button>
        </div>
      </form>`
    );

    $("#cancelModal").onclick = closeModal;
    $("#contactForm").onsubmit = e => {
      e.preventDefault();
      const f = new FormData(e.currentTarget);
      const c = {
        name: f.get("name").trim(),
        relation: f.get("relation").trim(),
        phone: f.get("phone").trim()
      };
      if (index === null) data.contacts.push(c);
      else data.contacts[index] = c;
      renderContacts();
      closeModal();
      toast("Kontak darurat disimpan pada sesi demo.");
    };
  }

  function sendSOS() {
    openModal(
      "Confirm Emergency SOS",
      `<div class="modal-content">
        <p>Anda akan memulai simulasi permintaan bantuan darurat. Pada prototipe ini tidak ada sinyal atau pesan sungguhan yang dikirim ke kontak atau layanan darurat.</p>
        <div class="modal-field">
          <label>Simulated emergency location</label>
          <input value="Jakarta Central (-6.2088, 106.8456)" readonly>
        </div>
        <div class="modal-actions">
          <button class="btn btn-secondary" id="cancelModal">Cancel</button>
          <button class="btn btn-danger" id="confirmSos">Confirm demo SOS</button>
        </div>
      </div>`
    );

    $("#cancelModal").onclick = closeModal;
    $("#confirmSos").onclick = () => {
      closeModal();
      toast("Simulasi SOS dipicu. Tidak ada bantuan yang dikirim.");
    };
  }

  function handleAction(action) {
    switch (action) {
      case "forgot":
        openModal(
          "Reset Password",
          `<div class="modal-content">
            <p>Masukkan email akun Anda. Fitur pemulihan akun akan dihubungkan saat backend siap.</p>
            <div class="modal-field">
              <label for="resetEmail">Email address</label>
              <input type="email" placeholder="nama@email.com" id="resetEmail" value="alex@lifesync.id">
            </div>
            <button class="btn btn-primary btn-full" id="resetSubmit">Send Reset Link</button>
          </div>`
        );
        $("#resetSubmit").onclick = () => {
          closeModal();
          toast("Simulasi reset password. Backend belum terhubung.");
        };
        break;

      case "register":
        openModal(
          "Create Account",
          `<div class="modal-content">
            <p>Registrasi akun baru akan diaktifkan saat backend tersedia. Untuk demonstrasi, gunakan akun contoh pada halaman login.</p>
            <button class="btn btn-primary btn-full" id="ackRegister">Got it</button>
          </div>`
        );
        $("#ackRegister").onclick = closeModal;
        break;

      case "logout":
        openModal(
          "Sign Out",
          `<div class="modal-content">
            <p>Apakah Anda yakin ingin keluar dari sesi demo LifeSync?</p>
            <div class="modal-actions">
              <button class="btn btn-secondary" id="cancelModal">Cancel</button>
              <button class="btn btn-primary" id="confirmLogout">Sign Out</button>
            </div>
          </div>`
        );
        $("#cancelModal").onclick = closeModal;
        $("#confirmLogout").onclick = () => {
          closeModal();
          $("#appView").classList.add("hidden");
          $("#authView").classList.remove("hidden");
        };
        break;

      case "edit-profile":
        editProfile();
        break;

      case "add-contact":
        addContact();
        break;

      case "get-location":
      case "find-hospitals":
        if (!navigator.geolocation) {
          toast("Browser tidak mendukung lokasi.");
          break;
        }
        toast("Meminta izin lokasi…");
        navigator.geolocation.getCurrentPosition(
          pos => {
            const locText = $("#locationText");
            if (locText) {
              locText.textContent = `Location · ${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`;
            }
            toast("Lokasi berhasil diperoleh untuk sesi ini.");
          },
          () => toast("Izin lokasi ditolak atau sinyal GPS tidak tersedia."),
          { enableHighAccuracy: true, timeout: 8000 }
        );
        break;

      case "refresh-device":
        toast("Pemeriksaan perangkat demo selesai · Connected · 98% signal");
        break;

      case "unpair-device":
        openModal(
          "Unpair Myo-Guard",
          `<div class="modal-content">
            <p>Ini hanya demonstrasi antarmuka. Perangkat tidak benar-benar terputus.</p>
            <button class="btn btn-secondary btn-full" id="closeUnpair">Close</button>
          </div>`
        );
        $("#closeUnpair").onclick = closeModal;
        break;

      case "mark-read":
        data.notifications.forEach(n => (n.unread = false));
        renderNotifications();
        toast("Semua notifikasi ditandai telah dibaca.");
        break;

      case "all-readings":
        openModal(
          "All Measurements",
          `<div class="modal-content">
            ${data.readings
              .map(
                r => `
              <div class="reading-row">
                <span>${escapeHtml(r.time)}</span>
                <b>${escapeHtml(String(r.heartRate))} bpm</b>
                <span class="reading-status">${escapeHtml(r.status)}</span>
              </div>`
              )
              .join("")}
          </div>`
        );
        break;

      case "medical-history":
        openModal(
          "Medical History",
          `<div class="modal-content">
            <div class="info-row"><span>Reported condition</span><b>Hypertension (Stage 1)</b></div>
            <div class="info-row"><span>Allergies</span><b>None reported</b></div>
            <div class="info-row"><span>Daily medication</span><b>Amlodipine 5mg</b></div>
            <div class="info-row"><span>Last cardiologist check</span><b>12 Oct 2026</b></div>
            <p style="margin-top:14px;font-size:12px;color:var(--muted);">Informasi medis contoh untuk simulasi antarmuka.</p>
          </div>`
        );
        break;

      case "notification-settings":
      case "privacy":
      case "help":
        openModal(
          action === "privacy"
            ? "Privacy & Security"
            : action === "help"
            ? "Help & Support"
            : "Notification Settings",
          `<div class="modal-content">
            <p>Pengaturan ini akan dikelola melalui backend aman LifeSync. Data demo disimpan sementara di memori browser lokal.</p>
            <button class="btn btn-secondary btn-full" id="closeSettings">Close</button>
          </div>`
        );
        $("#closeSettings").onclick = closeModal;
        break;
    }
  }

  // Delegated click handler
  document.addEventListener("click", e => {
    const nav = e.target.closest("[data-nav]");
    if (nav) {
      e.preventDefault();
      showPage(nav.dataset.nav);
      return;
    }

    const act = e.target.closest("[data-action]");
    if (act) {
      handleAction(act.dataset.action);
      return;
    }

    const edit = e.target.closest("[data-edit-contact]");
    if (edit) {
      addContact(Number(edit.dataset.editContact));
      return;
    }
  });

  // Login Form
  $("#loginForm").addEventListener("submit", e => {
    e.preventDefault();
    if (!e.currentTarget.reportValidity()) return;
    openApp();
  });

  // Password visibility toggle
  const togglePassBtn = $("#togglePassword");
  if (togglePassBtn) {
    togglePassBtn.addEventListener("click", () => {
      const p = $("#passwordInput");
      if (!p) return;
      const isPass = p.type === "password";
      p.type = isPass ? "text" : "password";
      togglePassBtn.innerHTML = `<i class="icon icon-${isPass ? "eye-off" : "eye"}"></i>`;
      togglePassBtn.setAttribute(
        "aria-label",
        isPass ? "Sembunyikan password" : "Tampilkan password"
      );
    });
  }

  // SOS button trigger
  const sendSosBtn = $("#sendSos");
  if (sendSosBtn) {
    sendSosBtn.addEventListener("click", sendSOS);
  }

  // Chart range tabs
  const rangeTabs = $("#rangeTabs");
  if (rangeTabs) {
    rangeTabs.addEventListener("click", e => {
      const b = e.target.closest("[data-range]");
      if (!b) return;
      chartRange = b.dataset.range;
      $$("button", rangeTabs).forEach(x => x.classList.toggle("selected", x === b));
      drawAnalytics();
    });
  }

  // Modal close handlers
  const closeBtn = $("#closeModal");
  if (closeBtn) closeBtn.addEventListener("click", closeModal);

  if (modal) {
    modal.addEventListener("click", e => {
      if (e.target === modal) closeModal();
    });
  }

  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && modal && !modal.classList.contains("hidden")) {
      closeModal();
    }
  });

  // Debounced window resize handler for active canvases
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (!$("#appView").classList.contains("hidden")) {
        if (activePage === "analytics") {
          drawAnalytics();
        } else if (activePage === "home") {
          const homeCanvas = $("#homeEcg");
          if (homeCanvas) drawEcg(homeCanvas, 1);
        } else if (activePage === "ecg") {
          const liveCanvas = $("#liveEcg");
          if (liveCanvas) drawEcg(liveCanvas, 1);
        }
      }
    }, 120);
  });

  updateDateLabel();
})();
