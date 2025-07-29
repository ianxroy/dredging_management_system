
'use client';

import React, { useRef, useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface ParallaxProps {
  children: string;
  baseVelocity: number;
}

export function ParallaxText({ children, baseVelocity = 100 }: ParallaxProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;

    const children = scroller.children;
    const firstChild = children[0] as HTMLElement;
    const itemWidth = firstChild.offsetWidth;
    const wrapWidth = children.length * itemWidth;

    gsap.set(children, {
      x: (i) => i * itemWidth,
    });
    
    const wrapProgress = gsap.utils.wrap(0, wrapWidth);

    const animation = gsap.to(children, {
      x: `-=${wrapWidth}`,
      ease: 'none',
      duration: 10,
      repeat: -1,
      modifiers: {
        x: (x) => `${wrapProgress(parseFloat(x))}px`,
      },
    });

    ScrollTrigger.create({
      trigger: "body",
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        const velocity = self.getVelocity(); // Get scroll velocity
        const speed = Math.abs(velocity / 2000); // Normalize velocity
        const timeScale = gsap.utils.clamp(0.5, 5, 1 + speed); // Clamp the speed
        gsap.to(animation, { timeScale, duration: 0.2 });
      },
    });

    return () => {
        ScrollTrigger.getAll().forEach(trigger => trigger.kill());
        gsap.killTweensOf(children);
    }
  }, [children]);


  return (
    <div className="parallax">
      <div ref={scrollerRef} className="scroller">
        <span>{children} </span>
        <span>{children} </span>
        <span>{children} </span>
        <span>{children} </span>
      </div>
    </div>
  );
}
