/* ========================================
   YEOBACKROK PORTFOLIO INTERACTIONS
   Swiper + GSAP + ScrollTrigger + ScrollSmoother
   ======================================== */
   
// 페이지를 새로 열면 항상 TOP에서 시작
if ('scrollRestoration' in history) {
  history.scrollRestoration = 'manual';
}

document.addEventListener("DOMContentLoaded", () => {
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* GSAP에서 사용할 스크롤 관련 플러그인을 등록 */
  gsap.registerPlugin(ScrollTrigger, ScrollSmoother);


  /* ========================================
     1. GSAP ScrollSmoother
     ======================================== */

  let smoother = null;

  if (!reduceMotion) {
    smoother = ScrollSmoother.create({
      wrapper: "#smooth-wrapper",
      content: "#smooth-content",
      smooth: 0.68,
      effects: true,
      normalizeScroll: true,
      smoothTouch: 0.06,
    });
  }


  /* ========================================
     2. Swiper : 시그니처 메뉴 슬라이드
     ======================================== */

  const signatureSwiper = new Swiper(".signature-swiper", {
    slidesPerView: 1,
    spaceBetween: 18,
    speed: 680,
    loop: true,
    grabCursor: true,
    watchSlidesProgress: true,

    pagination: {
      el: ".swiper-pagination",
      clickable: true,
    },

    breakpoints: {
      768: {
        slidesPerView: 1,
        spaceBetween: 22,
      },

      1200: {
        slidesPerView: 1,
        spaceBetween: 26,
      },
    },
  });


  /* ========================================
     3. 첫 화면 진입 애니메이션
     ======================================== */

  if (!reduceMotion) {
    gsap.from(".project-hero [data-reveal]", {
      y: 28,
      opacity: 0,
      duration: 0.82,
      stagger: 0.14,
      ease: "power2.out",
      delay: 0.1,
    });
  }


  /* ========================================
     4. 스크롤 콘텐츠 등장
     ======================================== */

  if (!reduceMotion) {

    gsap.utils.toArray(".reveal-group").forEach((group) => {

      const items = group.querySelectorAll("[data-reveal]");

      if (group.closest(".project-hero")) return;

      gsap.from(items, {
        y: 34,
        opacity: 0,
        duration: 0.76,
        stagger: 0.11,
        ease: "power2.out",

        scrollTrigger: {
          trigger: group,
          start: "top 84%",
          toggleActions: "play none none reverse",
        },
      });

    });

  } else {

    gsap.set("[data-reveal]", {
      opacity: 1,
      y: 0,
    });

  }


  /* ========================================
     HERO 이미지 자동 전환
     ======================================== */

  const heroSlides = document.querySelectorAll(".hero-slide");

  let currentHeroSlide = 0;

  if (heroSlides.length > 1) {

    setInterval(() => {

      heroSlides[currentHeroSlide].classList.remove("active");

      currentHeroSlide =
        (currentHeroSlide + 1) % heroSlides.length;

      heroSlides[currentHeroSlide].classList.add("active");

    }, 3000);

  }


  /* ========================================
     이미지 로드 후 위치 재계산
     ======================================== */

  window.addEventListener("load", () => {

    ScrollTrigger.refresh();

  });


  /* ========================================
     화면 크기 변경 시 재계산
     ======================================== */

  window.addEventListener("resize", () => {

    signatureSwiper.update();

    ScrollTrigger.refresh();

  });

});