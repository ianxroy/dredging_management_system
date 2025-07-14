import * as React from "react";

export function DpwhLogo(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 100"
      width="100"
      height="100"
      {...props}
    >
      <defs>
        <path
          id="gear"
          d="M96.72,55.56,92.21,53.2a2.38,2.38,0,0,0-2.8,1.35L87,59.39a2.38,2.38,0,0,0,1.34,2.8l4.51,2.35a2.38,2.38,0,0,0,2.8-1.34l2.4-4.83A2.38,2.38,0,0,0,96.72,55.56Z"
        />
      </defs>
      <g id="Layer_2" data-name="Layer 2">
        <g id="Layer_1-2" data-name="Layer 1">
          <use href="#gear" fill="hsl(var(--primary))" />
          <use href="#gear" transform="rotate(22.5, 50, 50)" fill="hsl(var(--primary))" />
          <use href="#gear" transform="rotate(45, 50, 50)" fill="hsl(var(--primary))" />
          <use href="#gear" transform="rotate(67.5, 50, 50)" fill="hsl(var(--primary))" />
          <use href="#gear" transform="rotate(90, 50, 50)" fill="hsl(var(--primary))" />
          <use
            href="#gear"
            transform="rotate(112.5, 50, 50)"
            fill="hsl(var(--primary))"
          />
          <use href="#gear" transform="rotate(135, 50, 50)" fill="hsl(var(--primary))" />
          <use
            href="#gear"
            transform="rotate(157.5, 50, 50)"
            fill="hsl(var(--primary))"
          />
          <use href="#gear" transform="rotate(180, 50, 50)" fill="hsl(var(--primary))" />
          <use
            href="#gear"
            transform="rotate(202.5, 50, 50)"
            fill="hsl(var(--primary))"
          />
          <use href="#gear" transform="rotate(225, 50, 50)" fill="hsl(var(--primary))" />
          <use
            href="#gear"
            transform="rotate(247.5, 50, 50)"
            fill="hsl(var(--primary))"
          />
          <use href="#gear" transform="rotate(270, 50, 50)" fill="hsl(var(--primary))" />
          <use
            href="#gear"
            transform="rotate(292.5, 50, 50)"
            fill="hsl(var(--primary))"
          />
          <use href="#gear" transform="rotate(315, 50, 50)" fill="hsl(var(--primary))" />
          <use
            href="#gear"
            transform="rotate(337.5, 50, 50)"
            fill="hsl(var(--primary))"
          />
          <circle cx="50" cy="50" r="37.5" fill="hsl(var(--primary))" />
          <path
            d="M50,15.63A34.38,34.38,0,1,0,84.38,50,34.41,34.41,0,0,0,50,15.63ZM38.44,70V45.31h-7.5V70Zm0-30.47V32.81a9.5,9.5,0,0,1,3.44-7.19,8.81,8.81,0,0,1,16.25,0,9.5,9.5,0,0,1,3.44,7.19V39.53Zm23.13,30.47V45.31h-7.5V70Z"
            fill="hsl(var(--primary))"
          />
          <path
            d="M60.1,38.28a8,8,0,0,0-20.2,0V32.9a8.1,8.1,0,0,1,2.56-6,7.5,7.5,0,0,1,12.5,2.1,8,8,0,0,1,2.58,6.44Z"
            fill="#fff"
          />
          <polygon
            points="38.44 70 38.44 45.31 30.94 45.31 30.94 70 38.44 70"
            fill="#fff"
          />
          <polygon
            points="69.06 70 69.06 45.31 61.56 45.31 61.56 70 69.06 70"
            fill="#fff"
          />
          <path
            d="M56.25,37.5V70H60V37.5a10,10,0,0,0-2.5-6.88,8.79,8.79,0,0,0-15,0,10,10,0,0,0-2.5,6.88V70h3.75V37.5a6.25,6.25,0,0,1,1.56-4.37,5.13,5.13,0,0,1,8.75,0A6.25,6.25,0,0,1,56.25,37.5Z"
            fill="hsl(var(--accent))"
          />
        </g>
      </g>
    </svg>
  );
}
