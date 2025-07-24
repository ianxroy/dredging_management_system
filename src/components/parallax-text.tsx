
'use client';

import { useRef, useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface ParallaxProps {
  children: string;
  baseVelocity: number;
}

export function ParallaxText({ children, baseVelocity = 100 }: ParallaxProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const directionRef = useRef(1);

  useEffect(() => {
    if (!scrollerRef.current) return;
    
    const scroller = scrollerRef.current;
    
    // Set initial position
    gsap.set(scroller, { xPercent: -50 });

    let animation = gsap.to(scroller, {
      xPercent: 0,
      ease: "none",
      duration: 10,
      repeat: -1,
      modifiers: {
        xPercent: gsap.utils.wrap(-50, 0)
      }
    });

    ScrollTrigger.create({
      trigger: document.body,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        const velocity = self.getVelocity();
        if (velocity > 0) {
          directionRef.current = 1;
        } else if (velocity < 0) {
          directionRef.current = -1;
        }
        
        // Cap the speed factor to a maximum of 5 to prevent it from getting too fast
        const speedFactor = Math.min(5, 1 + Math.abs(velocity / 500));
        
        gsap.to(animation, { timeScale: directionRef.current * speedFactor, duration: 0.25, ease: "power1.inOut" });
      }
    });

    return () => {
      ScrollTrigger.getAll().forEach(trigger => trigger.kill());
      animation.kill();
    }
  }, [children]);

  return (
    <div className="parallax">
      <div ref={scrollerRef} className="scroller">
        <span>{children} </span>
        <span>{children} </span>
        <span>{children} </span>
        <span>{children} </span>
        <span>{children} </span>
        <span>{children} </span>
        <span>{children} </span>
        <span>{children} </span>
      </div>
    </div>
  );
}
