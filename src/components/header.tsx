
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/logo';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Menu, Home, Package, Info, Waypoints, ShieldCheck } from 'lucide-react';

const navItems = [
    { href: "/", icon: Home, label: "Home" },
    { href: "/projects", icon: Package, label: "Projects" },
    { href: "/#equipment", icon: Waypoints, label: "Equipment" },
    { href: "/road-bridge-info", icon: Waypoints, label: "Road & Bridge Info" },
    { href: "/#about", icon: Info, label: "About" },
];

export function Header() {
  return (
    <header className="px-4 lg:px-6 h-20 flex items-center sticky top-0 z-50 bg-background/95 backdrop-blur-sm">
      <Logo />
      <nav className="ml-auto flex gap-2 sm:gap-4 items-center">
        <Sheet>
            <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="md:hidden">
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
        <div className="hidden md:flex gap-4 sm:gap-6 items-center">
             <Link
                href="/projects"
                className="text-sm font-medium hover:underline underline-offset-4"
                >
                Projects
            </Link>
            <Link
                href="/road-bridge-info"
                className="text-sm font-medium hover:underline underline-offset-4"
                >
                Road & Bridge Info
            </Link>
            <Link
                href="/#equipment"
                className="text-sm font-medium hover:underline underline-offset-4"
                >
                Equipment
            </Link>
            <Link
                href="/#about"
                className="text-sm font-medium hover:underline underline-offset-4"
                >
                About
            </Link>
        </div>
        <Button asChild>
          <Link href="/login">Login</Link>
        </Button>
      </nav>
    </header>
  );
}
