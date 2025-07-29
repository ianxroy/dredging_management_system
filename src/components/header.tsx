
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/logo';
import { Menu, Package, Waypoints, Trophy, ListChecks } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

const navItems = [
    { href: "/projects", icon: Package, label: "Projects" },
    { href: "/road-bridge-info", icon: Waypoints, label: "Road & Bridge Info" },
    { href: "/accomplishment", icon: Trophy, label: "Accomplishment" },
    { href: "/how-to-apply", icon: ListChecks, label: "How to Apply" },
];

export function Header() {
  return (
    <header className="px-4 lg:px-6 h-16 flex items-center sticky top-0 z-50 bg-background/95 backdrop-blur-sm">
      <Logo />
      <nav className="ml-auto flex gap-2 sm:gap-4 items-center">
        <Button asChild>
          <Link href="/login">Login</Link>
        </Button>
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon">
                    <Menu className="h-6 w-6" />
                    <span className="sr-only">Open navigation menu</span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
                {navItems.map((item) => (
                    <DropdownMenuItem key={item.label} asChild>
                        <Link
                            href={item.href}
                            className="flex items-center gap-3"
                        >
                            <item.icon className="h-5 w-5" />
                            {item.label}
                        </Link>
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
      </nav>
    </header>
  );
}
