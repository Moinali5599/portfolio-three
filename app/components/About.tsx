'use client';

import { useLayoutEffect, useRef } from 'react';
import Image from 'next/image';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const About = () => {
  const container = useRef(null);
  const iconRefs = useRef([]);
  const textRefs = useRef([]);

  const iconsData = [
    { src: '/Icon 1.svg', alt: 'icon 1' },
    { src: '/Icon 3.svg', alt: 'icon 3' },
    { src: '/Icon 4.svg', alt: 'icon 4' },
    { src: '/Icon 5.svg', alt: 'icon 5' },
    { src: '/Icon 2.svg', alt: 'icon 2' },
  ];

  useGSAP(() => {
    const icons = iconRefs.current;
    const texts = textRefs.current;

    // Set initial text state
    gsap.set(texts, { opacity: 0 });

    // Set initial icon state (in a row, larger)
    icons.forEach((icon, i) => {
      const bounds = icon.getBoundingClientRect();
      const containerBounds = container.current.getBoundingClientRect();

      const x = (containerBounds.width / 2) + (i - (icons.length - 1) / 2) * 120 - (bounds.left - containerBounds.left + bounds.width / 2);
      const y = (containerBounds.height / 2) - (bounds.top - containerBounds.top + bounds.height / 2);

      gsap.set(icon, { x, y, scale: 1.5 });
    });
    
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: container.current,
        start: 'top top',
        end: '+=2000',
        scrub: 1,
        pin: true,
      },
    });

    // Animate icons to final position and scale
    tl.to(icons, {
      x: 0,
      y: 0,
      scale: 1,
      stagger: 0.1,
      ease: 'power2.inOut',
    })
    // Animate text in
    .to(texts, {
      opacity: 1,
      stagger: 0.1,
      ease: 'power2.inOut',
    }, 0.2);

  }, { scope: container });

  return (
    <section id="about" ref={container} className="h-screen flex items-center justify-center bg-[#EDF2F4] relative overflow-hidden">
      <div className="text-5xl text-center font-bold font-dm-serif text-[#090C02]">
        <p>
          <span ref={el => textRefs.current[0] = el}>From crafting interfaces </span>
          <span className="inline-block align-middle">
            <Image ref={el => iconRefs.current[0] = el} src={iconsData[0].src} alt={iconsData[0].alt} width={60} height={60} />
          </span>
          <span ref={el => textRefs.current[1] = el}> to architecting systems </span>
          <span className="inline-block align-middle">
            <Image ref={el => iconRefs.current[1] = el} src={iconsData[1].src} alt={iconsData[1].alt} width={60} height={60} />
          </span>
        </p>
        <p>
          <span ref={el => textRefs.current[2] = el}>I now explore intelligence in code </span>
          <span className="inline-block align-middle">
            <Image ref={el => iconRefs.current[2] = el} src={iconsData[2].src} alt={iconsData[2].alt} width={60} height={60} />
          </span>
        </p>
        <p>
          <span ref={el => textRefs.current[3] = el}>building experiences that think </span>
          <span className="inline-block align-middle">
            <Image ref={el => iconRefs.current[3] = el} src={iconsData[3].src} alt={iconsData[3].alt} width={60} height={60} />
          </span>
          <span ref={el => textRefs.current[4] = el}> not just run </span>
          <span className="inline-block align-middle">
            <Image ref={el => iconRefs.current[4] = el} src={iconsData[4].src} alt={iconsData[4].alt} width={60} height={60} />
          </span>
        </p>
      </div>
    </section>
  );
};

export default About;
