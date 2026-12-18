/* =========================================================
   main.js — Semua efek "hidup" yang dipakai di setiap halaman
   - Lenis          : smooth scroll
   - GSAP + ScrollTrigger : judul muncul per kata, parallax, angka, grafik
   - Motion         : animasi masuk kartu + hover kartu
   Dipanggil PALING AKHIR (setelah script halaman merender kontennya).
   ========================================================= */

(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const { animate, inView } = window.Motion;

  gsap.registerPlugin(ScrollTrigger);

  /* -------------------------------------------------------
     1. LENIS — smooth scroll, disinkronkan dengan ScrollTrigger
     ------------------------------------------------------- */
  const lenis = new Lenis({
    lerp: reduceMotion ? 1 : 0.085,
    smoothWheel: !reduceMotion,
    wheelMultiplier: 1,
  });

  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  // Link anchor (#fitur, dll) ikut smooth
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: -90, duration: 1.6 });
    });
  });

  /* -------------------------------------------------------
     2. TRANSISI ANTAR HALAMAN (tirai)
     ------------------------------------------------------- */
  const curtain = document.createElement("div");
  curtain.className = "page-curtain";
  curtain.innerHTML = '<span class="page-curtain__brand">Alka<em>.</em></span>';
  document.body.appendChild(curtain);

  gsap.to(curtain, { yPercent: -100, duration: 1.1, ease: "expo.inOut", delay: 0.15 });

  document.querySelectorAll('a[href$=".html"], a[href*=".html?"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      if (a.target === "_blank" || e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      const href = a.getAttribute("href");
      gsap.fromTo(
        curtain,
        { yPercent: 100 },
        { yPercent: 0, duration: 0.75, ease: "expo.inOut", onComplete: () => (location.href = href) }
      );
    });
  });

  // Saat tombol "back" browser memakai cache halaman, pastikan tirai terbuka
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) gsap.set(curtain, { yPercent: -100 });
  });

  /* -------------------------------------------------------
     3. SPLIT JUDUL PER KATA
     data-split="load"   → muncul per kata saat halaman dibuka
     data-split="scroll" → muncul per kata mengikuti scroll (scrub)
     data-split="fade"   → kalimat panjang, kata menyala satu per satu saat di-scroll
     ------------------------------------------------------- */
  function splitWords(el) {
    const walk = (node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) {
          const parts = child.textContent.split(/(\s+)/);
          const frag = document.createDocumentFragment();
          parts.forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              frag.appendChild(document.createTextNode(" "));
            } else {
              const outer = document.createElement("span");
              outer.className = "word";
              const inner = document.createElement("span");
              inner.textContent = part;
              outer.appendChild(inner);
              frag.appendChild(outer);
            }
          });
          child.replaceWith(frag);
        } else if (child.nodeType === Node.ELEMENT_NODE && child.tagName !== "BR") {
          walk(child);
        }
      });
    };
    walk(el);
    return el.querySelectorAll(".word > span");
  }

  document.querySelectorAll("[data-split]").forEach((el) => {
    const mode = el.dataset.split;
    const words = splitWords(el);
    if (reduceMotion) return;

    if (mode === "load") {
      gsap.from(words, {
        yPercent: 115,
        rotate: 6,
        opacity: 0,
        duration: 1.2,
        ease: "expo.out",
        stagger: 0.08,
        delay: 0.75,
      });
      // Saat di-scroll ke bawah, judul hero ikut terangkat pelan (parallax)
      gsap.to(el, {
        yPercent: -18,
        opacity: 0.35,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top 20%", end: "bottom -40%", scrub: true },
      });
    }

    if (mode === "scroll") {
      gsap.from(words, {
        yPercent: 115,
        rotate: 5,
        opacity: 0,
        ease: "power3.out",
        stagger: 0.12,
        scrollTrigger: { trigger: el, start: "top 92%", end: "top 55%", scrub: 1 },
      });
    }

    if (mode === "fade") {
      gsap.fromTo(
        words,
        { opacity: 0.12, y: 14, filter: "blur(4px)" },
        {
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          ease: "none",
          stagger: 0.1,
          scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 45%", scrub: 1 },
        }
      );
    }
  });

  /* -------------------------------------------------------
     4. PARALLAX elemen (data-speed) + kedalaman mouse (data-depth)
     ------------------------------------------------------- */
  if (!reduceMotion) {
    document.querySelectorAll("[data-speed]").forEach((el) => {
      const speed = parseFloat(el.dataset.speed);
      const inHero = el.closest(".hero");
      gsap.to(el, {
        y: () => -speed * 300,
        ease: "none",
        scrollTrigger: {
          trigger: inHero || el,
          start: inHero ? "top top" : "top bottom",
          end: "bottom top",
          scrub: true,
          invalidateOnRefresh: true,
        },
      });
    });

    const depthEls = [...document.querySelectorAll("[data-depth]")].map((el) => ({
      d: parseFloat(el.dataset.depth),
      x: gsap.quickTo(el, "x", { duration: 1.2, ease: "power3.out" }),
      r: gsap.quickTo(el, "rotate", { duration: 1.2, ease: "power3.out" }),
    }));

    window.addEventListener("pointermove", (e) => {
      const nx = e.clientX / innerWidth - 0.5;
      depthEls.forEach((o) => {
        o.x(nx * o.d * 60);
        o.r(nx * o.d * 4);
      });
    });
  }

  /* -------------------------------------------------------
     5. BACKGROUND BERGERAK: blob ikut scroll + mouse
     ------------------------------------------------------- */
  const bgLayers = [...document.querySelectorAll("[data-bg-speed]")];
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  window.addEventListener("pointermove", (e) => {
    mouse.tx = e.clientX / innerWidth - 0.5;
    mouse.ty = e.clientY / innerHeight - 0.5;
  });

  const glow = document.querySelector(".cursor-glow");
  const glowX = glow ? gsap.quickTo(glow, "left", { duration: 0.9, ease: "power3.out" }) : null;
  const glowY = glow ? gsap.quickTo(glow, "top", { duration: 0.9, ease: "power3.out" }) : null;
  window.addEventListener("pointermove", (e) => {
    if (glowX) {
      glowX(e.clientX);
      glowY(e.clientY);
    }
  });

  if (!reduceMotion) {
    gsap.ticker.add(() => {
      mouse.x += (mouse.tx - mouse.x) * 0.05;
      mouse.y += (mouse.ty - mouse.y) * 0.05;
      const sy = lenis.scroll || 0;
      bgLayers.forEach((layer) => {
        const s = parseFloat(layer.dataset.bgSpeed);
        const tx = mouse.x * s * 220;
        const ty = -sy * s * 0.35 + mouse.y * s * 160;
        layer.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
      });
    });
  }

  /* -------------------------------------------------------
     6. LIQUID GLASS: kilau cahaya mengikuti kursor
     ------------------------------------------------------- */
  document.addEventListener("pointermove", (e) => {
    const card = e.target.closest && e.target.closest(".glass");
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${e.clientX - r.left}px`);
    card.style.setProperty("--my", `${e.clientY - r.top}px`);
  });

  /* -------------------------------------------------------
     7. MOTION — animasi masuk kartu & hover
     ------------------------------------------------------- */
  const EASE = [0.22, 1, 0.36, 1];

  function revealCards(root = document) {
    const cards = root.querySelectorAll("[data-motion-card]:not([data-revealed])");
    cards.forEach((card) => {
      card.setAttribute("data-revealed", "");
      const siblings = [...card.parentElement.children].filter((c) => c.hasAttribute("data-motion-card"));
      const index = Math.max(0, siblings.indexOf(card));

      if (reduceMotion) {
        card.style.opacity = 1;
        return;
      }

      inView(
        card,
        () => {
          animate(
            card,
            {
              opacity: [0, 1],
              y: [60, 0],
              scale: [0.94, 1],
              filter: ["blur(12px)", "blur(0px)"],
            },
            { duration: 1.1, delay: (index % 6) * 0.09, ease: EASE }
          );
        },
        { amount: 0.15 }
      );
    });
    bindHover(root);
  }

  function bindHover(root = document) {
    if (reduceMotion) return;
    root.querySelectorAll("[data-hover]:not([data-hover-bound])").forEach((card) => {
      card.setAttribute("data-hover-bound", "");
      const spring = { type: "spring", stiffness: 260, damping: 20, mass: 0.6 };
      const tilt = card.dataset.hover !== "flat";

      card.addEventListener("mouseenter", () => {
        animate(card, { y: -8, scale: 1.015 }, spring);
      });

      card.addEventListener("mousemove", (e) => {
        if (!tilt) return;
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        animate(card, { rotateX: -py * 7, rotateY: px * 9 }, spring);
      });

      card.addEventListener("mouseleave", () => {
        animate(card, { y: 0, scale: 1, rotateX: 0, rotateY: 0 }, spring);
      });
    });
  }

  /* -------------------------------------------------------
     8. ANGKA BERHITUNG, PROGRESS BAR & GRAFIK (GSAP)
     ------------------------------------------------------- */
  function countUp(root = document) {
    root.querySelectorAll("[data-count]").forEach((el) => {
      const end = parseFloat(el.dataset.count) || 0;
      const isRp = el.dataset.format === "rupiah";
      const suffix = el.dataset.suffix || "";
      const fmt = (v) => (isRp ? Store.rupiah(v) : Math.round(v).toLocaleString("id-ID")) + suffix;
      const obj = { v: 0 };
      if (reduceMotion) {
        el.textContent = fmt(end);
        return;
      }
      el.textContent = fmt(0);
      gsap.to(obj, {
        v: end,
        duration: 1.8,
        ease: "power3.out",
        onUpdate: () => (el.textContent = fmt(obj.v)),
        scrollTrigger: { trigger: el, start: "top 92%", once: true },
      });
    });
  }

  function animateBars(root = document) {
    root.querySelectorAll(".progress > span[data-width]").forEach((bar) => {
      gsap.to(bar, {
        width: bar.dataset.width + "%",
        duration: 1.6,
        ease: "expo.out",
        scrollTrigger: { trigger: bar, start: "top 95%", once: true },
      });
    });

    const chartBars = root.querySelectorAll(".chart__bar");
    if (chartBars.length) {
      gsap.from(chartBars, {
        scaleY: 0,
        duration: 1.4,
        ease: "expo.out",
        stagger: 0.08,
        scrollTrigger: { trigger: chartBars[0].closest(".chart"), start: "top 85%", once: true },
      });
    }
  }

  /* -------------------------------------------------------
     9. MARQUEE berjalan, kecepatannya ikut kecepatan scroll
     ------------------------------------------------------- */
  document.querySelectorAll(".marquee__track").forEach((track) => {
    track.innerHTML += track.innerHTML; // gandakan supaya loop mulus
    const tween = gsap.to(track, { xPercent: -50, duration: 28, ease: "none", repeat: -1 });
    let boost = 0;
    lenis.on("scroll", ({ velocity }) => {
      boost = Math.max(boost, Math.min(Math.abs(velocity) / 6, 4));
    });
    gsap.ticker.add(() => {
      tween.timeScale(1 + boost);
      boost *= 0.93;
    });
  });

  /* -------------------------------------------------------
     10. NAVBAR (link aktif, menu mobile, sembunyi saat scroll)
     ------------------------------------------------------- */
  const page = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav__links a").forEach((a) => {
    if (a.getAttribute("href") === page) a.classList.add("is-active");
  });

  const nav = document.querySelector(".nav");
  const toggle = document.querySelector(".nav__toggle");
  if (toggle) toggle.addEventListener("click", () => nav.classList.toggle("is-open"));

  if (nav && !reduceMotion) {
    gsap.from(nav, { y: -100, opacity: 0, duration: 1.2, ease: "expo.out", delay: 0.6 });
    let lastY = 0;
    lenis.on("scroll", ({ scroll }) => {
      const down = scroll > lastY && scroll > 200;
      gsap.to(nav, { yPercent: down ? -160 : 0, duration: 0.5, ease: "power3.out", overwrite: "auto" });
      lastY = scroll;
    });
  }

  /* -------------------------------------------------------
     11. TOAST notifikasi
     ------------------------------------------------------- */
  function toast(message) {
    const el = document.createElement("div");
    el.className = "toast glass";
    el.textContent = message;
    document.body.appendChild(el);
    animate(el, { y: ["140%", "0%"], opacity: [0, 1] }, { duration: 0.6, ease: EASE });
    setTimeout(() => {
      animate(el, { y: "140%", opacity: 0 }, { duration: 0.5, ease: EASE }).then(() => el.remove());
    }, 2600);
  }

  if (new URLSearchParams(location.search).get("logout")) {
    setTimeout(() => toast("Kamu sudah keluar. Sampai jumpa lagi, Alka 👋"), 900);
    history.replaceState(null, "", location.pathname);
  }

  /* -------------------------------------------------------
     Jalankan semuanya
     ------------------------------------------------------- */
  revealCards();
  countUp();
  animateBars();
  window.addEventListener("load", () => ScrollTrigger.refresh());

  // Dibuka untuk dipakai script halaman (konten dinamis)
  window.AlkaFX = { lenis, revealCards, countUp, animateBars, toast, refresh: () => ScrollTrigger.refresh() };
})();
