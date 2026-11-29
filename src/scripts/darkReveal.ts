import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

let mm: gsap.MatchMedia | undefined;

function revealText(el: Element, vars: gsap.TweenVars = {}) {
  const inner = el.querySelector('[data-reveal-inner]');
  if (!inner) return gsap.to(el, { autoAlpha: 1, duration: 0.4, ...vars });
  return gsap.fromTo(inner, { yPercent: 110 }, { yPercent: 0, duration: 0.9, ease: 'power3.out', ...vars });
}

export function destroyDarkReveals() {
  mm?.revert();
  mm = undefined;
}

export function initDarkReveals() {
  destroyDarkReveals();
  const sections = document.querySelectorAll<HTMLElement>('[data-dark-reveal]');
  if (!sections.length) return;

  mm = gsap.matchMedia();

  sections.forEach((section) => {
    const bg = section.querySelector<HTMLElement>('[data-dark-background]');
    if (!bg) return;

    const gutter = section.hasAttribute('data-dark-narrow')
      ? section.querySelector<HTMLElement>(':scope > [data-dark-gutter]')
      : null;

    const owns = (el: Element) => el.closest('[data-dark-reveal]') === section;
    const items = Array.from(section.querySelectorAll<HTMLElement>('[data-dark-item]')).filter(owns);

    mm!.add(
      {
        motion: '(prefers-reduced-motion: no-preference)',
        pinHeight: '(min-height: 40rem)',
        phone: '(max-width: 47.99rem)',
      },
      (ctx) => {
        if (!ctx.conditions?.motion) return;

        const staggerDelay = 0.2;
        let bgH = 1;
        let secH = 1;
        let minScaleX = 1;
        let expandDist = 1;
        let totalDist = 1;
        let preDist = 0;

        gsap.set(bg, {
          height: '100lvh',
          scaleX: 1,
          scaleY: 1,
          transformOrigin: '50% 0%',
          willChange: 'transform',
        });
        gsap.set(section, { clipPath: 'inset(0px 0% 0px 0%)' });

        const setSX = gsap.quickSetter(bg, 'scaleX');
        const setSY = gsap.quickSetter(bg, 'scaleY');
        const setClip = gsap.quickSetter(section, 'clipPath');
        let prevClip = '';
        const clamp01 = gsap.utils.clamp(0, 1);
        const easeOut = gsap.parseEase('power2.out');
        const easeInOut = gsap.parseEase('sine.inOut');

        const measure = () => {
          const cs = window.getComputedStyle(section);
          const padL = parseFloat(cs.paddingLeft) || 0;
          const padR = parseFloat(cs.paddingRight) || 0;
          bgH = Math.max(1, bg.offsetHeight);
          secH = Math.max(1, section.offsetHeight);
          const bgW = Math.max(1, bg.offsetWidth);
          const innerW = bgW - padL - padR;
          let targetW = innerW;
          if (gutter) {
            const gW = gutter.getBoundingClientRect().width;
            targetW = Math.max(0, (innerW - gW * 11) / 12) * 10 + gW * 9;
          }
          minScaleX = clamp01(targetW / bgW);
          expandDist = bgH * 0.6;
          totalDist = expandDist + Math.max(0, secH - bgH);
          preDist = bgH * 0.2;
        };

        const update = (st: ScrollTrigger) => {
          const d = gsap.utils.clamp(0, preDist + totalDist, st.scroll() - st.start);
          const wipeT = preDist > 0 ? easeInOut(clamp01(d / preDist)) : 1;
          const post = d - preDist;
          const prog = clamp01(post / expandDist);
          const xEase = easeOut(clamp01(prog / 0.18));
          const sx = minScaleX + (1 - minScaleX) * xEase;
          const hCur = post <= expandDist ? 4 + (bgH - 4) * prog : Math.min(secH, bgH + post - expandDist);

          setSX(sx);
          setSY(hCur / bgH);

          const leftPct = ((1 - sx) / 2) * 100;
          const rightPct = leftPct + (1 - wipeT) * sx * 100;
          const botPx = Math.max(0, secH - hCur);
          const clipStr = `inset(0px ${rightPct.toFixed(2)}% ${Math.round(botPx)}px ${leftPct.toFixed(2)}%)`;
          if (clipStr !== prevClip) {
            prevClip = clipStr;
            setClip(clipStr);
          }
        };

        measure();
        const bgTrigger = ScrollTrigger.create({
          trigger: section,
          start: () => `top ${expandDist + preDist}px`,
          end: () => `+=${preDist + totalDist}`,
          onRefreshInit: measure,
          onRefresh: update,
          onUpdate: update,
        });
        update(bgTrigger);

        const pinRatio = Number(section.dataset.darkPin ?? 0);
        const tallPhone = ctx.conditions?.phone && section.offsetHeight > window.innerHeight;
        if (pinRatio > 0 && ctx.conditions?.pinHeight && !tallPhone) {
          ScrollTrigger.create({
            trigger: section,
            start: 'top top',
            end: () => `+=${section.offsetHeight * pinRatio}`,
            pin: true,
            pinSpacing: true,
            scrub: true,
            anticipatePin: 1,
          });
        }

        if (!items.length) return;

        const tl = gsap.timeline({ paused: true, defaults: { duration: 0.55, ease: 'power2.out' } });
        let at = 0;

        items.forEach((item) => {
          const kind = item.dataset.darkItem;
          const t = at;
          if (kind === 'text') {
            tl.set(item, { autoAlpha: 1, immediateRender: false }, t);
            tl.add(revealText(item, { duration: 0.4 }), t);
            at += staggerDelay;
            return;
          }
          if (kind === 'stagger') {
            const children = Array.from(item.querySelectorAll<HTMLElement>('[data-dark-child]')).filter(
              (c) => owns(c) && c.closest('[data-dark-item]') === item
            );
            if (!children.length) return;
            tl.set(item, { autoAlpha: 1, immediateRender: false }, t);
            tl.fromTo(children, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, stagger: 0.07 }, t);
            at += staggerDelay;
            return;
          }
          tl.fromTo(item, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0 }, t);
          at += staggerDelay;
        });

        ScrollTrigger.create({
          trigger: section,
          animation: tl,
          start: 'top 78%',
          end: 'bottom top',
          toggleActions: 'play none none none',
          once: true,
        });
      },
      section
    );
  });
}
