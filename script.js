// 페이지를 새로 열면 항상 TOP에서 시작
if ('scrollRestoration' in history) {
  history.scrollRestoration = 'manual';
}

// Restore each browser history entry independently of the detail page's Works link.
const returnToWorks = sessionStorage.getItem('portfolioTarget') === 'works';
const historyReturn = performance.getEntriesByType('navigation')[0]?.type === 'back_forward';
const savedPosition = returnToWorks
  ? JSON.parse(sessionStorage.getItem('portfolioWorksPosition') || 'null')
  : historyReturn && history.state?.worksPosition;

if (returnToWorks) {
  sessionStorage.removeItem('portfolioTarget');
  sessionStorage.removeItem('portfolioWorksPosition');
} else if (!savedPosition && !historyReturn) {
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  window.scrollTo({ top: 0, behavior: 'instant' });
}

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));


// Hero intro
window.addEventListener('load', () => {
  setTimeout(() => document.body.classList.add('intro-circles'), 220);
  setTimeout(() => document.body.classList.add('intro-focus'), 1750);
  setTimeout(() => document.body.classList.add('intro-copy'), 2650);
});


// Skills
const skillObserver = new IntersectionObserver((entries, obs) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;

    const skill = entry.target;
    const target = clamp(Number(skill.dataset.level) || 0, 0, 100);

    $('.skill-fill', skill).style.width = target + '%';

    const value = $('.skill-value', skill);
    let start = null;

    const tick = t => {
      if (!start) start = t;

      const p = clamp((t - start) / 1100, 0, 1);

      value.textContent =
        Math.round(target * (1 - Math.pow(1 - p, 3))) + '%';

      if (p < 1) requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
    obs.unobserve(skill);
  });
}, { threshold: .45 });

$$('.skill').forEach(s => skillObserver.observe(s));


// WORKS 가로 스크롤
const works = $('.works');
const track = $('#worksTrack');
const progressBar = $('#worksProgress');

let worksMaxMove = 0;

function configureWorks() {
  if (innerWidth <= 820) {
    works.style.height = 'auto';
    worksMaxMove = 0;
    track.style.transform = 'none';
    return;
  }

  worksMaxMove = Math.max(0, track.scrollWidth - innerWidth);

  works.style.height =
    Math.ceil(
      innerHeight +
      worksMaxMove +
      innerHeight * .42
    ) + 'px';
}


function updateWorks() {
  if (innerWidth <= 820) {
    track.style.transform = 'none';
    return;
  }

  const rect = works.getBoundingClientRect();

  const scrollable =
    Math.max(1, works.offsetHeight - innerHeight);

  const progress =
    clamp(-rect.top / scrollable, 0, 1);

  track.style.transform =
    `translate3d(${-worksMaxMove * progress}px,0,0)`;

  progressBar.style.width =
    (progress * 100) + '%';
}


// END 애니메이션
const ending = $('.ending');
const endingSticky = $('#endingSticky');
const contactCard = $('.contact-card');

function updateEnding() {
  const r = ending.getBoundingClientRect();
  const total = ending.offsetHeight - innerHeight;
  const p = clamp(-r.top / total, 0, 1);

  const contact =
    p < .17 ? 0 :
    p < .32 ? (p - .17) / .15 :
    p < .48 ? 1 :
    p < .59 ? 1 - (p - .48) / .11 :
    0;

  contactCard.inert = contact === 0;

  const blur = clamp(p / .45, 0, 1);
  const curtain = clamp((p - .44) / .25, 0, 1);

  const endOpacity =
    p < .69 ? 0 :
    p < .77 ? (p - .69) / .08 :
    p < .91 ? 1 :
    p < .95 ? 1 - (p - .91) / .04 :
    0;

  const ingOpacity =
    p < .972
      ? 0
      : clamp((p - .972) / .023, 0, 1);

  endingSticky.style.setProperty(
    '--contact-opacity',
    contact.toFixed(3)
  );

  endingSticky.style.setProperty(
    '--end-blur',
    blur.toFixed(3)
  );

  endingSticky.style.setProperty(
    '--darkness',
    clamp((p - .36) / .3, 0, 1).toFixed(3)
  );

  endingSticky.style.setProperty(
    '--curtain',
    curtain.toFixed(3)
  );

  endingSticky.style.setProperty(
    '--end-opacity',
    endOpacity.toFixed(3)
  );

  endingSticky.style.setProperty(
    '--end-y',
    (
      p > .91
        ? (-72 * clamp((p - .91) / .055, 0, 1))
        : 0
    ) + 'px'
  );

  endingSticky.style.setProperty(
    '--ing-opacity',
    ingOpacity.toFixed(3)
  );

  endingSticky.style.setProperty(
    '--ing-y',
    (48 * (1 - ingOpacity)) + 'px'
  );

  endingSticky.style.setProperty(
    '--credit-opacity',
    p > .71
      ? clamp((p - .71) / .08, 0, .72)
      : 0
  );
}


// Header 색상
const header = $('#siteHeader');

function updateHeader() {
  const y = innerHeight * .18;

  const dark = [works, ending].some(sec => {
    const r = sec.getBoundingClientRect();

    return r.top < y && r.bottom > y;
  });

  header.classList.toggle('nav-light', dark);
}


// --------------------------------------------------
// ↑ ↓ QUICK NAVIGATION
// --------------------------------------------------


const scrollNav = $('#scrollNav');

const scrollUpBtn = $('#scrollUpBtn');
const scrollDownBtn = $('#scrollDownBtn');

const workCards = () => [...document.querySelectorAll('.work-card')];

const reduceMotion =
  matchMedia('(prefers-reduced-motion: reduce)').matches;


// 현재 페이지의 진짜 맨 아래 위치
function pageBottom() {
  return Math.max(
    0,
    document.documentElement.scrollHeight - innerHeight
  );
}


// 원하는 Y 위치로 이동
function scrollToY(top) {
  window.scrollTo({
    top: clamp(top, 0, pageBottom()),
    behavior: reduceMotion ? 'auto' : 'smooth'
  });
}


// 섹션 시작 위치 계산
function sectionTop(section) {
  return scrollY +
    section.getBoundingClientRect().top;
}


// 화면 중앙이 해당 섹션 안에 있는지 확인
function isMarkerInside(section) {
  const marker = innerHeight * .5;

  const r = section.getBoundingClientRect();

  return (
    r.top <= marker &&
    r.bottom > marker
  );
}


// 현재 WORKS 안인지 확인
function isInWorks() {
  return isMarkerInside(works);
}


// WORKS 첫 작품으로
function scrollWorksToStart() {

  // 모바일에서는 작품이 세로로 쌓임
  if (innerWidth <= 820 && workCards().length) {

    workCards()[0].scrollIntoView({
      behavior: reduceMotion ? 'auto' : 'smooth',
      block: 'center'
    });

    return;
  }

  // PC에서는 가로스크롤 시작 위치
  scrollToY(
    sectionTop(works)
  );
}


// WORKS 마지막 작품으로
function scrollWorksToEnd() {

  // 모바일
  if (innerWidth <= 820 && workCards().length) {

    workCards()[workCards().length - 1].scrollIntoView({
      behavior: reduceMotion ? 'auto' : 'smooth',
      block: 'center'
    });

    return;
  }

  // PC에서는 WORKS 가로스크롤 마지막 위치
  scrollToY(
    sectionTop(works) +
    works.offsetHeight -
    innerHeight
  );
}


// ↑ ↓ 버튼 상태 업데이트
function updateScrollNav() {

  if (
    !scrollNav ||
    !scrollUpBtn ||
    !scrollDownBtn
  ) return;


  const atTop = scrollY <= 2;
  const inWorks =
    isInWorks();


  // 진짜 맨 아래인지 확인
  const atBottom =
    scrollY + innerHeight >=
    document.documentElement.scrollHeight - 3;


  // 위치는 고정.
  // 필요 없는 버튼만 사라짐.
  scrollUpBtn.classList.toggle(
    'is-hidden',
    atTop
  );
  scrollUpBtn.disabled = atTop;
  scrollDownBtn.disabled = atBottom;

  scrollDownBtn.classList.toggle(
    'is-hidden',
    atBottom
  );


  // WORKS / END처럼 어두운 구간에서는
  // 버튼 색도 밝은 버전으로
  scrollNav.classList.toggle(
    'on-dark',
    header.classList.contains('nav-light')
  );


  // 접근성용 설명도 현재 위치에 맞게 변경
  scrollUpBtn.setAttribute(
    'aria-label',
    inWorks
      ? 'WORKS 첫 작품으로 이동'
      : 'HOME으로 이동'
  );

  scrollDownBtn.setAttribute(
    'aria-label',
    inWorks
      ? 'WORKS 마지막 작품으로 이동'
      : 'END로 이동'
  );
}


// ↑ 클릭
scrollUpBtn?.addEventListener(
  'click',
  () => {

    if (isInWorks()) {
      const worksStart = sectionTop(works);

      // 이미 WORKS 첫부분에 거의 도착했다면 HOME으로
      if (scrollY <= worksStart + 10) {
        scrollToY(0);
        return;
      }

      // 아니면 WORKS 첫 작품으로
      scrollWorksToStart();
      return;
    }

    // 그 외에는 HOME
    scrollToY(0);
  }
);


// ↓ 클릭
scrollDownBtn?.addEventListener(
  'click',
  () => {

    if (isInWorks()) {
      const worksEnd =
        sectionTop(works) +
        works.offsetHeight -
        innerHeight;

      // 이미 WORKS 끝에 거의 도착했다면 END로
      if (scrollY >= worksEnd - 10) {
        scrollToY(pageBottom());
        return;
      }

      // 아니면 WORKS 마지막 작품으로
      scrollWorksToEnd();
      return;
    }

    // 그 외에는 END
    scrollToY(pageBottom());
  }
);

// --------------------------------------------------
// 전체 스크롤 업데이트
// --------------------------------------------------

let ticking = false;

function onScroll() {

  if (ticking) return;

  ticking = true;

  requestAnimationFrame(() => {

    updateWorks();
    updateEnding();
    updateHeader();

    // 새 ↑ ↓ 버튼
    updateScrollNav();

    ticking = false;
  });
}


function onResize() {
  configureWorks();
  onScroll();
}


addEventListener(
  'scroll',
  onScroll,
  { passive: true }
);

addEventListener(
  'resize',
  onResize
);


configureWorks();

requestAnimationFrame(onScroll);


// Real links preserve keyboard activation and opening a project in a new tab.
function rememberWorks(project) {
  const position = { project, offset: -works.getBoundingClientRect().top, width: innerWidth };
  history.replaceState({ ...history.state, worksPosition: position }, '');
  sessionStorage.setItem('portfolioWorksPosition', JSON.stringify(position));
}

track.addEventListener('click', event => {
  const card = event.target.closest('a.work-card');
  if (!card || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey ||
      event.defaultPrevented || event.button !== 0) return;
  rememberWorks(card.pathname);
  window.portfolioTransition?.open(event, card);
});

function restoreWorks(position) {
  const offset = position?.width === innerWidth ? position.offset : 0;
  window.scrollTo({ top: sectionTop(works) + offset, behavior: 'instant' });
  updateWorks();
  onScroll();
}

if (returnToWorks || savedPosition) {
  // Layout above Works can settle after the first paint. Never pull a visitor
  // back if they have already started navigating or scrolling.
  restoreWorks(savedPosition);
  const cancel = new AbortController();
  const options = { once: true, passive: true, signal: cancel.signal };
  for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
    window.addEventListener(type, () => cancel.abort(), options);
  }
  const adjust = () => {
    restoreWorks(savedPosition);
    if (returnToWorks) rememberWorks(savedPosition?.project);
  };
  const profileResize = new ResizeObserver(adjust);
  profileResize.observe($('#about'));
  cancel.signal.addEventListener('abort', () => profileResize.disconnect());
  window.addEventListener('load', adjust, options);
  window.addEventListener('pagehide', () => cancel.abort(), { once: true });
}
document.documentElement.classList.remove('jump-to-works');

function revealWorks(position) {
  if (!position?.project) return;
  const card = workCards().find(link => link.pathname === position.project);
  if (card) window.portfolioTransition?.returnTo(card);
}

if (savedPosition) revealWorks(savedPosition);

window.addEventListener('pageshow', event => {
  if (!event.persisted || !history.state?.worksPosition) return;
  restoreWorks(history.state.worksPosition);
  revealWorks(history.state.worksPosition);
});

// Static links remain usable if the CMS request fails.
function sitePath(path) {
  if (!path) return '';
  if (/^(https?:)?\/\//i.test(path)) return path;
  const sitePrefix = '/My-Portfolio/';
  return path.startsWith(sitePrefix) ? './' + path.slice(sitePrefix.length) :
    path.startsWith('/') ? path : './' + path.replace(/^\.\//, '');
}

function renderWorkCard(work, index) {
  const card = document.createElement('a');
  card.className = 'work-card';
  card.href = sitePath(work.detail_url);
  const art = 'url(' + JSON.stringify(sitePath(work.image)) + ') center / cover no-repeat';

  const frame = document.createElement('div');
  frame.className = 'work-frame';
  const visual = document.createElement('div');
  visual.className = 'work-art';
  visual.style.setProperty('--art', art);
  const number = document.createElement('span');
  number.className = 'work-no';
  number.textContent = String(index + 1).padStart(2, '0') + ' / ' + (work.kind || (work.video ? 'VIDEO' : 'IMAGE'));
  visual.appendChild(number);
  if (work.video) {
    const play = document.createElement('span');
    play.className = 'play';
    visual.appendChild(play);
  }
  frame.appendChild(visual);
  card.appendChild(frame);

  const info = document.createElement('div');
  info.className = 'work-info';
  const title = document.createElement('span');
  title.className = 'work-name';
  title.textContent = work.title;
  const category = document.createElement('span');
  category.className = 'work-cat';
  category.textContent = work.category || '';
  info.append(title, category);
  card.appendChild(info);
  return card;
}

async function loadCmsWorks() {
  try {
    const response = await fetch('./data/works.json?v=works-direct-1', { cache: 'no-cache' });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const list = await response.json();
    if (!Array.isArray(list)) throw new Error('Invalid WORKS index');
    const visible = list
      .filter(work => work.published === true && work.featured === true && work.detail_url)
      .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title, 'ko'));
    // Keep the target thumbnail alive until its return animation finishes.
    const pending = window.portfolioTransition?.pending;
    if (pending) await pending;
    track.replaceChildren(...visible.map(renderWorkCard));
    configureWorks();
    requestAnimationFrame(onScroll);
  } catch (error) {
    console.warn('Pages CMS WORKS index unavailable; keeping original cards.', error);
  }
}
loadCmsWorks();
