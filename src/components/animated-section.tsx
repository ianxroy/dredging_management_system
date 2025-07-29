
'use client';

import React from 'react';
import { cn } from '@/lib/utils';

interface AnimatedSectionProps {
  children: React.ReactNode;
  className?: string;
  id: string;
  bgColor: string;
}

export function AnimatedSection({ children, className, id, bgColor }: AnimatedSectionProps) {
  return (
    <section 
        id={id} 
        className={cn('animated-panel', className)}
        data-bg-color={bgColor}
    >
      <div className="container px-4 md:px-6 w-full h-full flex flex-col justify-center">
        {children}
      </div>
    </section>
  );
}
