import Link from 'next/link';
import { DpwhLogo } from './dpwh-logo';

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2" aria-label="Dredging Management System Home">
      <DpwhLogo className="h-12 w-12" />
      <div className="flex flex-col">
        <span className="text-sm font-bold leading-tight text-primary hidden md:block">
          DPWH Region V
        </span>
        <span className="text-xs font-semibold leading-tight text-foreground hidden md:block">
          Dredging Management System
        </span>
      </div>
    </Link>
  );
}
