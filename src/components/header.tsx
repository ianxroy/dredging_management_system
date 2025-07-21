
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/logo';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Menu, Package, Waypoints } from 'lucide-react';

const navItems = [
    { href: "/projects", icon: Package, label: "Projects" },
    { href: "/road-bridge-info", icon: Waypoints, label: "Road & Bridge Info" },
];

export function Header() {
  return (
    <header className="px-4 lg:px-6 h-20 flex items-center sticky top-0 z-50 bg-background/95 backdrop-blur-sm">
      <Logo />
      <nav className="ml-auto flex gap-2 sm:gap-4 items-center">
        <Button asChild>
          <Link href="/login">Login</Link>
        </Button>
        <Sheet>
            <SheetTrigger asChild>
                <Button variant="outline" size="icon">
                    <Menu className="h-5 w-5" />
                    <span className="sr-only">Open navigation menu</span>
                </Button>
            </SheetTrigger>
            <SheetContent side="right">
                <nav className="grid gap-4 text-lg font-medium p-6">
                    {navItems.map((item) => (
                        <Link
                            key={item.label}
                            href={item.href}
                            className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary"
                        >
                            <item.icon className="h-5 w-5" />
                            {item.label}
                        </Link>
                    ))}
                </nav>
            </SheetContent>
        </Sheet>
      </nav>
    </header>
  );
}
