const pages = [...document.querySelectorAll(".page")];
const links = [...document.querySelectorAll("nav a")];
const topLink = document.querySelector(".top");
function updateNavigation() {
  const center = innerHeight / 2;
  const active =
    pages.findLast((page) => page.getBoundingClientRect().top <= center) ||
    pages[0];
  links.forEach((link) => {
    if (link.hash === "#" + active.id)
      link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
  topLink.hidden = active === pages[0];
}
const observer = new IntersectionObserver((entries) => {
  entries
    .filter((entry) => entry.isIntersecting)
    .forEach((entry) => {
      entry.target.classList.add("entered");
      observer.unobserve(entry.target);
    });
});
document.fonts.ready.then(() => {
  document.body.classList.add("ready");
  document
    .querySelectorAll(".devices")
    .forEach((device) => observer.observe(device));
});
addEventListener("scroll", updateNavigation, { passive: true });
addEventListener("resize", updateNavigation);
updateNavigation();

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

// 휠 제스처 하나에 한 섹션씩 이동합니다. 긴 섹션 안에서는 먼저 본문을 읽습니다.
let lastWheel = -Infinity;
let nextGesture = 0;
let wheelAmount = 0;
let consumed = false;
let lastDirection = 0;

window.addEventListener("wheel", (event) => {
  if (!event.cancelable || event.ctrlKey || event.shiftKey ||
      event.target.closest?.(".screen") || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
  const direction = Math.sign(event.deltaY);
  if (!direction) return;
  const now = performance.now();
  if (now - lastWheel > 160 || direction !== lastDirection) {
    wheelAmount = 0;
    consumed = false;
  }
  lastWheel = now;
  lastDirection = direction;
  if (consumed || now < nextGesture) {
    event.preventDefault();
    return;
  }
  const index = Math.max(0, pages.findLastIndex(page => page.getBoundingClientRect().top <= 2));
  const bounds = pages[index].getBoundingClientRect();
  if (direction > 0 ? bounds.bottom > innerHeight + 2 : bounds.top < -2) return;
  const target = pages[index + direction];
  if (!target) return;
  event.preventDefault();
  const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1;
  wheelAmount += Math.abs(event.deltaY) * unit;
  if (wheelAmount < 12) return;
  consumed = true;
  nextGesture = now + (reducedMotion.matches ? 160 : 650);
  target.scrollIntoView({ block: direction < 0 && target.offsetHeight > innerHeight ? "end" : "start",
    behavior: reducedMotion.matches ? "instant" : "smooth" });
}, { passive: false });

// 첫 방문에만 화면 내부를 살짝 움직여 스크롤 가능함을 알려줍니다.
function enableScrollHint(screen) {
  const events = new AbortController();
  let timer = 0;
  let frame = 0;
  let started = false;
  let lastPosition = 0;

  function stop() {
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    visibility.disconnect();
    events.abort();
  }

  function play() {
    if (screen.scrollTop !== 0 || reducedMotion.matches) return stop();
    const distance = Math.min(20, screen.scrollHeight - screen.clientHeight);
    if (distance <= 0) return stop();
    const start = performance.now();
    function tick(now) {
      if (screen.scrollTop !== lastPosition) return stop();
      const progress = Math.min(1, (now - start) / 1300);
      screen.scrollTop = Math.round(
        (distance * (1 - Math.cos(progress * Math.PI * 2))) / 2,
      );
      lastPosition = screen.scrollTop;
      if (progress < 1) frame = requestAnimationFrame(tick);
      else stop();
    }
    frame = requestAnimationFrame(tick);
  }

  const visibility = new IntersectionObserver(
    ([entry]) => {
      if (entry.intersectionRatio >= 0.5 && !started) {
        started = true;
        timer = setTimeout(play, 1100);
      } else if (!entry.isIntersecting && started) {
        if (screen.scrollTop === lastPosition) screen.scrollTop = 0;
        stop();
      }
    },
    { threshold: [0, 0.5] },
  );

  for (const type of [
    "wheel",
    "pointerdown",
    "touchstart",
    "keydown",
    "focus",
  ]) {
    screen.addEventListener(type, stop, {
      passive: true,
      signal: events.signal,
    });
  }
  reducedMotion.addEventListener("change", stop, { signal: events.signal });
  visibility.observe(screen);
}

document.fonts.ready.then(() => {
  if (!reducedMotion.matches)
    document.querySelectorAll(".screen:not(#hetras .screen)").forEach(enableScrollHint);
});
