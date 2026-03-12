const header = document.querySelector(".site-header");
const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector(".site-nav");
const navLinks = document.querySelectorAll(".nav-link");
const revealItems = document.querySelectorAll(".reveal");
const counterItems = document.querySelectorAll("[data-counter]");
const reservationForm = document.getElementById("reservationForm");
const formStatus = document.getElementById("formStatus");
const yearEl = document.getElementById("year");

if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}

const handleStickyHeader = () => {
  if (!header) return;
  header.classList.toggle("is-sticky", window.scrollY > 24);
};

handleStickyHeader();
window.addEventListener("scroll", handleStickyHeader, { passive: true });

if (menuToggle && siteNav) {
  menuToggle.addEventListener("click", () => {
    const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isExpanded));
    siteNav.classList.toggle("is-open", !isExpanded);
  });
}

document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", (event) => {
    const targetId = anchor.getAttribute("href");
    if (!targetId || targetId === "#") return;

    const target = document.querySelector(targetId);
    if (!target) return;

    event.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "start" });

    if (siteNav && siteNav.classList.contains("is-open")) {
      siteNav.classList.remove("is-open");
      if (menuToggle) {
        menuToggle.setAttribute("aria-expanded", "false");
      }
    }
  });
});

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in-view");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.15 }
  );

  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("in-view"));
}

const sections = [...document.querySelectorAll("main section[id]")];
if ("IntersectionObserver" in window && sections.length) {
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.getAttribute("id");
        navLinks.forEach((link) => {
          const isActive = link.getAttribute("href") === `#${id}`;
          link.classList.toggle("active", isActive);
        });
      });
    },
    {
      rootMargin: "-45% 0px -45% 0px",
      threshold: 0.01,
    }
  );

  sections.forEach((section) => sectionObserver.observe(section));
}

const animateCounter = (el) => {
  const start = Number(el.dataset.start || 0);
  const target = Number(el.dataset.target || 0);
  const decimals = Number(el.dataset.decimals || 0);
  const duration = 1600;
  const startTime = performance.now();

  const step = (now) => {
    const progress = Math.min((now - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = start + (target - start) * eased;
    el.textContent = value.toFixed(decimals);
    if (progress < 1) requestAnimationFrame(step);
  };

  requestAnimationFrame(step);
};

let countersAnimated = false;
const reviewsSection = document.getElementById("reviews");
if (reviewsSection && counterItems.length) {
  const runCounters = () => {
    if (countersAnimated) return;
    counterItems.forEach(animateCounter);
    countersAnimated = true;
  };

  if ("IntersectionObserver" in window) {
    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          runCounters();
          observer.disconnect();
        });
      },
      { threshold: 0.35 }
    );
    counterObserver.observe(reviewsSection);
  } else {
    runCounters();
  }
}

document.querySelectorAll(".interactive-card").forEach((card) => {
  card.addEventListener("mousemove", (event) => {
    const rect = card.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const rotateY = ((x / rect.width) - 0.5) * 8;
    const rotateX = (0.5 - y / rect.height) * 8;

    card.style.setProperty("--mouse-x", `${x}px`);
    card.style.setProperty("--mouse-y", `${y}px`);
    card.style.setProperty("--rotate-x", `${rotateX.toFixed(2)}deg`);
    card.style.setProperty("--rotate-y", `${rotateY.toFixed(2)}deg`);
    card.classList.add("is-hovered");
  });

  card.addEventListener("mouseleave", () => {
    card.style.setProperty("--rotate-x", "0deg");
    card.style.setProperty("--rotate-y", "0deg");
    card.classList.remove("is-hovered");
  });
});

if (reservationForm && formStatus) {
  const dateInput = reservationForm.querySelector('input[name="date"]');
  if (dateInput) {
    const todayIso = new Date().toISOString().split("T")[0];
    dateInput.setAttribute("min", todayIso);
  }

  reservationForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const formData = new FormData(reservationForm);
    const name = String(formData.get("name") || "").trim();
    const phone = String(formData.get("phone") || "").trim();
    const date = String(formData.get("date") || "").trim();
    const time = String(formData.get("time") || "").trim();
    const guests = String(formData.get("guests") || "").trim();

    if (!name || !phone || !date || !time || !guests) {
      formStatus.textContent = "Please complete all required fields before submitting.";
      formStatus.style.color = "#9b2f22";
      return;
    }

    const selectedDate = new Date(date);
    const today = new Date();
    selectedDate.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);

    if (selectedDate < today) {
      formStatus.textContent = "Please choose a valid reservation date.";
      formStatus.style.color = "#9b2f22";
      return;
    }

    formStatus.textContent = "Sending your reservation...";
    formStatus.style.color = "#6b4226";

    setTimeout(() => {
      formStatus.textContent = `${name}, your reservation inquiry for ${date} at ${time} has been recorded. Brickhouse Kitchen will confirm via ${phone}.`;
      formStatus.style.color = "#2f5f34";
      reservationForm.reset();
    }, 950);
  });
}

const testimonialTrack = document.querySelector(".testimonial-track");
const testimonials = [...document.querySelectorAll(".testimonial-card")];
const prevBtn = document.querySelector(".carousel-btn.prev");
const nextBtn = document.querySelector(".carousel-btn.next");
const dotWrap = document.querySelector(".carousel-dots");
let testimonialIndex = 0;
let carouselTimer;

const renderDots = () => {
  if (!dotWrap || !testimonials.length) return;
  dotWrap.innerHTML = "";
  testimonials.forEach((_, index) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.setAttribute("aria-label", `Go to testimonial ${index + 1}`);
    dot.classList.toggle("active", index === testimonialIndex);
    dot.addEventListener("click", () => moveToSlide(index));
    dotWrap.appendChild(dot);
  });
};

const moveToSlide = (index) => {
  if (!testimonialTrack || !testimonials.length) return;
  testimonialIndex = (index + testimonials.length) % testimonials.length;
  testimonialTrack.style.transform = `translateX(-${testimonialIndex * 100}%)`;

  if (dotWrap) {
    [...dotWrap.children].forEach((dot, dotIndex) => {
      dot.classList.toggle("active", dotIndex === testimonialIndex);
    });
  }
};

const startCarousel = () => {
  if (!testimonials.length) return;
  stopCarousel();
  carouselTimer = setInterval(() => moveToSlide(testimonialIndex + 1), 5200);
};

const stopCarousel = () => {
  if (carouselTimer) clearInterval(carouselTimer);
};

if (testimonials.length && testimonialTrack) {
  renderDots();
  moveToSlide(0);
  startCarousel();

  if (prevBtn) prevBtn.addEventListener("click", () => moveToSlide(testimonialIndex - 1));
  if (nextBtn) nextBtn.addEventListener("click", () => moveToSlide(testimonialIndex + 1));

  testimonialTrack.addEventListener("mouseenter", stopCarousel);
  testimonialTrack.addEventListener("mouseleave", startCarousel);
}
