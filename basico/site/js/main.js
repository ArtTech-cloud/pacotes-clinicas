/* ==========================================================================
   Dr. Lucas Barbosa — Saúde & Estética Avançada
   Interações: menu mobile, header, revelação, navegação ativa, FAQ e WhatsApp.
   ========================================================================== */
(function () {
  "use strict";

  /* ------------------------------------------------------------------
     CONFIGURAÇÃO — WhatsApp
     Preencha `whatsappNumber` com o número oficial do Dr. Lucas
     (DDI + DDD + número, somente dígitos). Ex.: "5566999999999".
     Enquanto estiver vazio, os botões exibem um aviso com o link do
     Instagram, para nunca apontarem para um número errado.
  ------------------------------------------------------------------ */
  var CONFIG = {
    whatsappNumber: "",
    whatsappMessage:
      "Olá, Dr. Lucas! Vim pelo site e gostaria de agendar uma avaliação.",
    instagramUrl: "https://www.instagram.com/dr.lucasbarbosaa/",
  };

  function whatsappUrl(message) {
    var number = String(CONFIG.whatsappNumber || "").replace(/\D/g, "");
    if (!number) return null;

    var text = message || CONFIG.whatsappMessage;
    return (
      "https://wa.me/" +
      number +
      "?text=" +
      encodeURIComponent(text)
    );
  }

  /* ---------- Header: sombra ao rolar ---------- */
  var header = document.querySelector(".site-header");

  function onScroll() {
    if (header) header.classList.toggle("scrolled", window.scrollY > 10);
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Menu mobile ---------- */
  var toggle = document.getElementById("navToggle");
  var nav = document.getElementById("mainNav");
  var brand = document.querySelector(".brand");
  var mainContent = document.querySelector("main");
  var footerContent = document.querySelector(".site-footer");
  var backdrop = document.createElement("div");
  backdrop.className = "nav-backdrop";
  document.body.appendChild(backdrop);

  function setMenu(open) {
    if (!toggle || !nav) return;
    nav.classList.toggle("open", open);
    toggle.classList.toggle("open", open);
    backdrop.classList.toggle("show", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    document.body.classList.toggle("nav-locked", open);

    // Impede que o conteúdo atrás do menu receba foco pelo teclado.
    if (mainContent) mainContent.inert = open;
    if (footerContent) footerContent.inert = open;
    if (floatingCta) floatingCta.inert = open;

    if (open) {
      var firstLink = nav.querySelector("a");
      if (firstLink) firstLink.focus({ preventScroll: true });
    } else if (
      window.innerWidth <= 960 &&
      document.activeElement &&
      nav.contains(document.activeElement)
    ) {
      toggle.focus({ preventScroll: true });
    }
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      setMenu(!nav.classList.contains("open"));
    });

    backdrop.addEventListener("click", function () {
      setMenu(false);
    });

    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) setMenu(false);
    });

    if (brand) {
      brand.addEventListener("click", function () {
        setMenu(false);
      });
    }

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setMenu(false);
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 960) setMenu(false);
    });
  }

  /* ---------- Revelação ao rolar ---------- */
  var reveals = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Pequeno atraso escalonado entre irmãos do mesmo bloco.
  reveals.forEach(function (el) {
    var parent = el.parentElement;
    if (!parent) return;
    var siblings = Array.prototype.filter.call(parent.children, function (c) {
      return c.classList && c.classList.contains("reveal");
    });
    var idx = siblings.indexOf(el);
    if (siblings.length > 1 && idx > 0) {
      el.style.setProperty("--reveal-delay", Math.min(idx * 0.08, 0.4) + "s");
    }
  });

  if (reduceMotion || !("IntersectionObserver" in window)) {
    reveals.forEach(function (el) {
      el.classList.add("visible");
    });
  } else {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );

    reveals.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  /* ---------- Link ativo no menu ---------- */
  var navLinks = Array.prototype.slice.call(
    document.querySelectorAll('.main-nav > a[href^="#"]')
  ).filter(function (link) {
    return link.getAttribute("href").length > 1;
  });
  var sections = navLinks
    .map(function (link) {
      return document.querySelector(link.getAttribute("href"));
    })
    .filter(Boolean);

  function updateActiveNav() {
    if (!sections.length) return;

    var marker = window.scrollY + 140;
    var currentId = "";

    sections.forEach(function (section) {
      var top = section.getBoundingClientRect().top + window.scrollY;
      if (top <= marker) currentId = section.id;
    });

    // No topo da página nenhum link de seção deve aparecer como ativo.
    if (window.scrollY < 160) currentId = "";

    // O rodapé/CTA final sempre destaca "Contato".
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 80) {
      currentId = "contato";
    }

    navLinks.forEach(function (link) {
      var isActive = link.getAttribute("href") === "#" + currentId;
      link.classList.toggle("active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  window.addEventListener("scroll", updateActiveNav, { passive: true });
  window.addEventListener("resize", updateActiveNav);
  updateActiveNav();

  /* ---------- FAQ: uma resposta por vez (divulgação progressiva) ---------- */
  var faqItems = Array.prototype.slice.call(document.querySelectorAll(".faq-item"));
  faqItems.forEach(function (item) {
    item.addEventListener("toggle", function () {
      if (!item.open) return;
      faqItems.forEach(function (other) {
        if (other !== item) other.open = false;
      });
    });
  });

  /* ---------- WhatsApp ---------- */
  var toast = document.createElement("div");
  toast.className = "toast";
  toast.setAttribute("role", "status");
  toast.setAttribute("aria-live", "polite");
  toast.innerHTML =
    "Nesta demonstração, este botão mostraria o WhatsApp da clínica aberto, com a mensagem já escrita.";
  document.body.appendChild(toast);

  var toastTimer = null;

  function showToast() {
    toast.classList.add("show");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove("show");
    }, 6000);
  }

  Array.prototype.forEach.call(
    document.querySelectorAll("[data-whatsapp]"),
    function (link) {
      var message = link.getAttribute("data-whatsapp-message");
      var url = whatsappUrl(message);

      if (url) {
        link.href = url;
        link.target = "_blank";
        link.rel = "noopener";
      } else {
        link.addEventListener("click", function (e) {
          e.preventDefault();
          showToast();
        });
      }
    }
  );

  /* ---------- CTA flutuante: sai de cena perto do CTA final ---------- */
  var contactSection = document.getElementById("contato");
  var floatingCta = document.querySelector(".whatsapp-float");
  var contactVisible = false;

  function updateFloatingCta() {
    if (!floatingCta) return;

    var nearBottom =
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 80;
    var shouldShow = window.scrollY > 320 && !contactVisible && !nearBottom;

    floatingCta.classList.toggle("is-visible", shouldShow);
    floatingCta.classList.toggle("is-hidden", contactVisible || nearBottom);
  }

  if (contactSection && floatingCta && "IntersectionObserver" in window) {
    var contactObserver = new IntersectionObserver(
      function (entries) {
        contactVisible = entries[0].isIntersecting;
        updateFloatingCta();
      },
      { threshold: 0.18 }
    );
    contactObserver.observe(contactSection);
  }

  window.addEventListener("scroll", updateFloatingCta, { passive: true });
  updateFloatingCta();

  /* ---------- Ano do rodapé ---------- */
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
