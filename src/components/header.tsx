
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/logo';

export function Header() {
  return (
    <header className="px-4 lg:px-6 h-20 flex items-center sticky top-0 z-50 bg-background/95 backdrop-blur-sm">
      <Logo />
      <nav className="ml-auto flex gap-4 sm:gap-6 items-center">
        <Link
          href="/projects"
          className="text-sm font-medium hover:underline underline-offset-4"
        >
          Projects
        </Link>
         <Link
          href="/#equipment"
          className="text-sm font-medium hover:underline underline-offset-4"
        >
          Equipment
        </Link>
        <Link
          href="/transparency"
          className="text-sm font-medium hover:underline underline-offset-4"
        >
          Transparency
        </Link>
        <Link
          href="/#about"
          className="text-sm font-medium hover:underline underline-offset-4"
        >
          About
        </Link>
        <Button asChild>
          <Link href="/login">Login</Link>
        </Button>
      </nav>
    </header>
  );
}
