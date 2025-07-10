import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/logo';

export function Header() {
  return (
    <header className="px-4 lg:px-6 h-20 flex items-center bg-card/80 backdrop-blur-sm sticky top-0 z-50 border-b">
      <Logo />
      <nav className="ml-auto flex gap-4 sm:gap-6 items-center">
        <Link
          href="/projects"
          className="text-sm font-medium hover:underline underline-offset-4"
        >
          Projects
        </Link>
        <Link
          href="#about"
          className="text-sm font-medium hover:underline underline-offset-4"
        >
          About
        </Link>
        <Button asChild>
          <Link href="/dashboard">Login</Link>
        </Button>
      </nav>
    </header>
  );
}
