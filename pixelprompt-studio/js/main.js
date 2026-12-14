/* PixelPrompt Studio - interactivity */
document.documentElement.classList.add("js");

/* >>> OPTIONAL: paste your Formspree endpoint to receive real emails, e.g. "https://formspree.io/f/abcdwxyz" <<< */
const FORM_ENDPOINT = "";
const OWNER_EMAIL = "gaurax.3@gmail.com";

document.addEventListener("DOMContentLoaded", () => {

  /* ---- Mobile navigation ---- */
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("nav");
  if (toggle && nav) {
    const setOpen = (open) => {
      nav.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    };
    toggle.addEventListener("click", () => setOpen(!nav.classList.contains("open")));
    nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => setOpen(false)));
    document.addEventListener("keydown", e => { if (e.key === "Escape") setOpen(false); });
    window.addEventListener("resize", () => { if (window.innerWidth > 820) setOpen(false); });
  }

  /* ---- Back to top ---- */
  const topBtn = document.querySelector(".to-top");
  if (topBtn) {
    window.addEventListener("scroll", () => { topBtn.hidden = window.scrollY < 400; }, { passive: true });
    topBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  }

  /* ---- Scroll reveal ---- */
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    reveals.forEach(el => io.observe(el));
  } else reveals.forEach(el => el.classList.add("in"));

  /* ---- Animated counters ---- */
  document.querySelectorAll("[data-count]").forEach(el => {
    const target = +el.dataset.count, suffix = el.dataset.suffix || "";
    const run = () => {
      const start = performance.now(), dur = 1200;
      const tick = (t) => {
        const p = Math.min((t - start) / dur, 1);
        el.textContent = Math.round(target * p) + suffix;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    if ("IntersectionObserver" in window) {
      const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { run(); o.disconnect(); } }, { threshold: 0.5 });
      o.observe(el);
    } else el.textContent = target + suffix;
  });

  /* ---- Services filter ---- */
  const chips = document.querySelectorAll(".chip");
  if (chips.length) {
    const cards = document.querySelectorAll(".service");
    const none = document.getElementById("no-results");
    chips.forEach(chip => chip.addEventListener("click", () => {
      chips.forEach(c => c.classList.remove("active")); chip.classList.add("active");
      const f = chip.dataset.filter; let shown = 0;
      cards.forEach(c => { const ok = f === "all" || c.dataset.cat === f; c.classList.toggle("hide", !ok); if (ok) shown++; });
      if (none) none.hidden = shown !== 0;
    }));
  }

  /* ---- FAQ accordion + search ---- */
  const acc = document.getElementById("accordion");
  if (acc) {
    const items = [...acc.querySelectorAll(".acc-item")];
    const setItem = (item, open) => {
      const btn = item.querySelector(".acc-btn"), panel = item.querySelector(".acc-panel");
      btn.setAttribute("aria-expanded", String(open));
      panel.style.maxHeight = open ? panel.scrollHeight + "px" : "0px";
    };
    items.forEach(item => item.querySelector(".acc-btn").addEventListener("click", () => {
      const open = item.querySelector(".acc-btn").getAttribute("aria-expanded") !== "true";
      items.forEach(i => setItem(i, false));   // one open at a time
      setItem(item, open);
    }));
    document.getElementById("expand-all").addEventListener("click", () => items.forEach(i => !i.hidden && setItem(i, true)));
    document.getElementById("collapse-all").addEventListener("click", () => items.forEach(i => setItem(i, false)));
    const search = document.getElementById("faq-search"), empty = document.getElementById("faq-empty");
    search.addEventListener("input", () => {
      const q = search.value.trim().toLowerCase(); let shown = 0;
      items.forEach(i => { const hit = i.textContent.toLowerCase().includes(q); i.hidden = !hit; if (hit) shown++; });
      empty.hidden = shown !== 0;
    });
  }

  /* ---- Contact form ---- */
  const form = document.getElementById("contact-form");
  if (form) {
    const status = document.getElementById("form-status");
    const msg = form.elements.message, counter = document.getElementById("char");
    const btn = document.getElementById("submit-btn");

    // pre-select service from ?service=xxx
    const pre = new URLSearchParams(location.search).get("service");
    if (pre && [...form.elements.service.options].some(o => o.value === pre)) form.elements.service.value = pre;

    msg.addEventListener("input", () => { counter.textContent = msg.value.length; });

    const rules = {
      name: v => v.trim().length >= 2 || "Please enter your full name.",
      email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || "Please enter a valid email address.",
      phone: v => v.trim() === "" || /^[0-9+\-\s]{7,15}$/.test(v.trim()) || "Enter 7 to 15 digits (numbers, +, - only).",
      service: v => v !== "" || "Please choose a service.",
      message: v => v.trim().length >= 10 || "Message must be at least 10 characters."
    };
    const check = (name) => {
      const input = form.elements[name], field = input.closest(".field");
      const res = rules[name](input.value), ok = res === true;
      field.classList.toggle("invalid", !ok);
      field.querySelector(".err").textContent = ok ? "" : res;
      input.setAttribute("aria-invalid", String(!ok));
      return ok;
    };
    Object.keys(rules).forEach(n => {
      form.elements[n].addEventListener("blur", () => check(n));
      form.elements[n].addEventListener("input", () => { if (form.elements[n].closest(".field").classList.contains("invalid")) check(n); });
    });

    const show = (cls, html) => { status.hidden = false; status.className = "status " + cls; status.innerHTML = html; };

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (form.elements.website.value) return;               // honeypot: bots fill this
      const allOk = Object.keys(rules).map(check).every(Boolean);
      if (!allOk) { show("fail", "Please fix the highlighted fields and try again."); form.querySelector(".invalid input, .invalid select, .invalid textarea")?.focus(); return; }

      const data = {
        name: form.elements.name.value.trim(), email: form.elements.email.value.trim(),
        phone: form.elements.phone.value.trim(), service: form.elements.service.selectedOptions[0].text,
        message: form.elements.message.value.trim(), sentAt: new Date().toISOString()
      };
      btn.disabled = true; btn.textContent = "Sending...";

      try {
        if (FORM_ENDPOINT) {
          const r = await fetch(FORM_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" }, body: JSON.stringify(data) });
          if (!r.ok) throw new Error("Server error");
          show("ok", "Thank you, " + data.name.split(" ")[0] + "! Your message has been sent. We will reply within 24 hours.");
        } else {
          // No backend configured: keep a local copy and open the visitor's email app with the message ready
          try { const all = JSON.parse(localStorage.getItem("pp_enquiries") || "[]"); all.push(data); localStorage.setItem("pp_enquiries", JSON.stringify(all)); } catch (_) {}
          const body = `Name: ${data.name}\nEmail: ${data.email}\nPhone: ${data.phone || "-"}\nService: ${data.service}\n\n${data.message}`;
          const href = `mailto:${OWNER_EMAIL}?subject=${encodeURIComponent("Enquiry: " + data.service)}&body=${encodeURIComponent(body)}`;
          show("ok", `Thank you, ${data.name.split(" ")[0]}! Your enquiry is ready. If your email app did not open, <a href="${href}">click here to send it</a>.`);
          window.location.href = href;
        }
        form.reset(); counter.textContent = "0";
      } catch (err) {
        show("fail", "Sorry, something went wrong. Please email us directly at <a href=\"mailto:" + OWNER_EMAIL + "\">" + OWNER_EMAIL + "</a>.");
      } finally {
        btn.disabled = false; btn.textContent = "Send message";
      }
    });
  }
});
