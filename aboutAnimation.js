import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

const lenis = new Lenis();
lenis.on("scroll", ScrollTrigger.update);
gsap.ticker.add((time) => {
  lenis.raf(time * 1000);
});
gsap.ticker.lagSmoothing(0);

const animatedIcons = document.querySelector(".animated-icons");
const iconElements = document.querySelectorAll(".animated-icon");
const textSegments = document.querySelectorAll(".text-segment");
const placeholders = document.querySelectorAll(".placeholder-icon");
const heroHeader = document.querySelector(".hero-header");
const heroSection = document.querySelector(".hero");

const textAnimationOrder = [];
textSegments.forEach((segment, index) => {
  textAnimationOrder.push({ segment, originalIndex: index });
});

for (let i = textAnimationOrder.length - 1; i > 0; i--) {
  const j = Math.floor(Math.random() * (i + 1));
  [textAnimationOrder[i], textAnimationOrder[j]] = [
    textAnimationOrder[j],
    textAnimationOrder[i],
  ];
}

const isMobile = window.innerWidth <= 1000;
const headerIconSize = isMobile ? 30 : 60;
const currentIconSize = iconElements[0].getBoundingClientRect().width;
const exactScale = headerIconSize / currentIconSize;

ScrollTrigger.create({
  trigger: ".hero",
  start: "top top",
  end: `+=${window.innerHeight * 8}px`,
  pin: true,
  pinSpacing: true,
  scrub: 1,
  onUpdate: (self) => {
    const progress = self.progress;

    textSegments.forEach((segment) => {
      gsap.set(segment, { opacity: 0 });

      if (progress <= 0.3) {
        const moveProgress = progress / 0.3;
        const containerMoveY = -window.innerHeight * 0.3 * moveProgress;
      }

      if (progress <= 0.15) {
        const headerProgress = progress / 0.15;
        const headerMoveY = -50 * headerProgress;
        const headerOpacity = 1 - headerProgress;
        gsap.set(heroHeader, {
          transform: `translate(-50%, calc(-50% + ${headerMoveY}px))`,
          opacity: headerOpacity,
        });
      } else {
        gsap.set(heroHeader, {
          transform: "translate(-50%, calc(-50% + -50px))",
          opacity: 0,
        });
      }

      if (window.duplicateIcons) {
        window.duplicateIcons.forEach((duplicate) => {
          if (duplicate.parentNode) {
            duplicate.parentNode.removeChild(duplicate);
          }
        });
        window.duplicateIcons = null;
      }

      gsap.set(animatedIcons, {
        x: 0,
        y: containerMoveY,
        scale: 1,
        opacity: 1,
      });

      iconElements.forEach((icon, index) => {
        const staggerDelay = index * 0.1;
        const iconStart = staggerDelay;
        const iconEnd = staggerDelay + 0.5;

        const iconProgress = gsap.utils.mapRange(
          iconStart,
          iconEnd,
          0,
          1,
          moveProgress
        );
        
      });
    });
  },
});
