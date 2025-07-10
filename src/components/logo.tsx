import { Ship } from 'lucide-react';
import Link from 'next/link';

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2" aria-label="DredgeTrack R5 Home">
      <div className="p-2 rounded-lg bg-primary/10">
        <Ship className="h-6 w-6 text-primary" />
      </div>
      <span className="text-xl font-bold font-headline text-primary hidden md:inline-block">
        DredgeTrack R5
      </span>
    </Link>
  );
}
