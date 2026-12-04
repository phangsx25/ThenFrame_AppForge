import { useLayoutEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Scroll effects matching the studio's live site: lines slide up into view,
// blocks fade in, and photos drift slightly (parallax). Skipped when the
// visitor prefers reduced motion.
let registered = false;
export function canAnimate() {
  const ok =
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (ok && !registered) {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
    registered = true;
  }
  return ok;
}

export function useScrollReveal(ref) {
  useLayoutEffect(() => {
    if (!ref.current || !canAnimate()) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray("[data-reveal-lines]").forEach((el) => {
        gsap.from(el.querySelectorAll(".reveal-line > span"), {
          yPercent: 110,
          duration: 1.2,
          ease: "power4.out",
          stagger: 0.12,
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
        });
      });
      gsap.utils.toArray("[data-reveal]").forEach((el) => {
        gsap.from(el, {
          y: 40,
          autoAlpha: 0,
          duration: 1.1,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      });
      gsap.utils.toArray(".js-parallax").forEach((el) => {
        gsap.fromTo(
          el,
          { yPercent: -8 },
          {
            yPercent: 8,
            ease: "none",
            scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true },
          },
        );
      });
    }, ref);
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    const timer = setTimeout(refresh, 800);
    return () => {
      window.removeEventListener("load", refresh);
      clearTimeout(timer);
      ctx.revert();
    };
  }, [ref]);
}

// The pinned horizontal gallery: scrolling down moves the frames sideways.
export function useHorizontalGallery(sectionRef, trackRef) {
  useLayoutEffect(() => {
    if (!canAnimate()) return;
    const ctx = gsap.context(() => {
      const distance = () => Math.max(0, trackRef.current.scrollWidth - window.innerWidth);
      const move = gsap.to(trackRef.current, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });
      gsap.utils.toArray(".hg-card .photo-slot").forEach((slot) => {
        const inner = slot.querySelector("img, .photo-slot-label");
        if (!inner) return;
        gsap.fromTo(
          inner,
          { xPercent: -6 },
          {
            xPercent: 6,
            ease: "none",
            scrollTrigger: { trigger: slot, containerAnimation: move, start: "left right", end: "right left", scrub: true },
          },
        );
      });
      gsap.utils.toArray(".hg-caption, .hg-panel > *").forEach((el) => {
        gsap.from(el, {
          y: 24,
          autoAlpha: 0,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: el, containerAnimation: move, start: "left 92%", toggleActions: "play none none reverse" },
        });
      });
    }, sectionRef);
    return () => ctx.revert();
  }, [sectionRef, trackRef]);
}
