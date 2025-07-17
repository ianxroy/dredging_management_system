import Link from 'next/link';
import Image from 'next/image';

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2" aria-label="Dredging Management System Home">
      <Image 
        src="/images/dpwh-logo.png" 
        alt="DPWH Logo" 
        width={48} 
        height={48} 
        className="h-12 w-12"
      />
      <div className="flex flex-col">
        <span className="text-sm font-bold leading-tight text-primary hidden md:block">
          DPWH Region V
        </span>
        <span className="text-xs font-semibold leading-tight text-muted-foreground hidden md:block">
          Dredging Management System
        </span>
      </div>
    </Link>
  );
}
