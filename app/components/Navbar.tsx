
"use client";

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';

const Navbar = () => {
  const container = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [iconColor, setIconColor] = useState('white');
  const [menuBgColor, setMenuBgColor] = useState('bg-white');
  const [menuTextColor, setMenuTextColor] = useState('text-gray-800');

  useGSAP(() => {
    if (isOpen) {
      gsap.to(".menu", { x: 0, duration: 0.5, ease: 'power3.inOut' });
      gsap.fromTo(".menu-link", { opacity: 0, y: 20 }, { opacity: 1, y: 0, stagger: 0.1, delay: 0.2 });
      document.body.style.overflow = 'hidden';
    } else {
      gsap.to(".menu", { x: '100%', duration: 0.5, ease: 'power3.inOut' });
      document.body.style.overflow = 'auto';
    }
  }, { dependencies: [isOpen], scope: container });

  useEffect(() => {
    const handleScroll = () => {
      if(isOpen) return;
      const sections = ['home', 'about', 'work', 'contact'];
      const scrollPosition = window.scrollY + 50;

      for (const sectionId of sections) {
        const section = document.getElementById(sectionId);
        if (section) {
          const sectionTop = section.offsetTop;
          const sectionHeight = section.offsetHeight;

          if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
            if (sectionId === 'about' || sectionId === 'contact') {
              setIconColor('black');
              setMenuBgColor('bg-gray-800');
              setMenuTextColor('text-gray-300');
            } else {
              setIconColor('white');
              setMenuBgColor('bg-white');
              setMenuTextColor('text-gray-800');
            }
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [isOpen]);

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  return (
    <div ref={container}>
      <button onClick={toggleMenu} className="fixed top-4 right-4 z-20">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke={iconColor}>
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
        </svg>
      </button>
      <div className={`menu fixed top-0 right-0 h-full w-64 ${menuBgColor} transform translate-x-full z-10`}>
        <div className="flex flex-col items-center justify-center h-full">
          <Link href="#home" className={`menu-link ${menuTextColor} hover:text-black my-4`} onClick={toggleMenu}>Home</Link>
          <Link href="#about" className={`menu-link ${menuTextColor} hover:text-white my-4`} onClick={toggleMenu}>About</Link>
          <Link href="#work" className={`menu-link ${menuTextColor} hover:text-black my-4`} onClick={toggleMenu}>Work</Link>
          <Link href="#contact" className={`menu-link ${menuTextColor} hover:text-white my-4`} onClick={toggleMenu}>Contact</Link>
        </div>
      </div>
    </div>
  );
};

export default Navbar;
