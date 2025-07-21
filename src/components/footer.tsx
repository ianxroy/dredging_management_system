import Link from "next/link";
import { Logo } from "./logo";

export function Footer() {
  return (
    <footer className="flex flex-col gap-2 sm:flex-row py-6 w-full shrink-0 items-center px-4 md:px-6 border-t bg-card">
      <div className="flex items-center gap-2">
         <Logo />
      </div>
      <p className="text-xs text-muted-foreground sm:ml-auto">
        © {new Date().getFullYear()} DPWH Region V. All rights reserved.
      </p>
      <nav className="sm:ml-4 flex gap-4 sm:gap-6">
         <Link href="/transparency" className="text-xs hover:underline underline-offset-4">
          Transparency
        </Link>
        <Link href="#" className="text-xs hover:underline underline-offset-4">
          Terms of Service
        </Link>
        <Link href="#" className="text-xs hover:underline underline-offset-4">
          Privacy
        </Link>
      </nav>
    </footer>
  );
}
