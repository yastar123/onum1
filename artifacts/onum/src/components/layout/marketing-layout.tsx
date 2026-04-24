import { ReactNode } from "react";
import { Link } from "wouter";
import { ThemeToggle } from "@/components/theme-toggle";

export default function MarketingLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-bold text-xl tracking-tight text-primary">
            ONum
          </Link>
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            <Link href="/#features" className="transition-colors hover:text-primary">Features</Link>
            <Link href="/#pricing" className="transition-colors hover:text-primary">Pricing</Link>
            <Link href="/contact" className="transition-colors hover:text-primary">Contact</Link>
          </nav>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <Link href="/login" className="text-sm font-medium hover:text-primary">Login</Link>
            <Link href="/register" className="text-sm font-medium bg-primary text-primary-foreground px-4 py-2 rounded-md hover:bg-primary/90">Sign Up</Link>
          </div>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t py-12 bg-muted/40">
        <div className="container flex flex-col md:flex-row justify-between gap-8">
          <div>
            <Link href="/" className="font-bold text-xl text-primary mb-4 block">ONum</Link>
            <p className="text-sm text-muted-foreground max-w-xs">
              Beli Nomor Virtual OTP Cepat, Murah, dan Otomatis untuk kebutuhan bisnis dan personal Anda.
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-8">
            <div className="flex flex-col gap-2 text-sm">
              <h4 className="font-semibold mb-2 text-foreground">Product</h4>
              <Link href="/#features" className="text-muted-foreground hover:text-primary">Features</Link>
              <Link href="/#pricing" className="text-muted-foreground hover:text-primary">Pricing</Link>
            </div>
            <div className="flex flex-col gap-2 text-sm">
              <h4 className="font-semibold mb-2 text-foreground">Company</h4>
              <Link href="/contact" className="text-muted-foreground hover:text-primary">Contact</Link>
            </div>
            <div className="flex flex-col gap-2 text-sm">
              <h4 className="font-semibold mb-2 text-foreground">Legal</h4>
              <Link href="/terms" className="text-muted-foreground hover:text-primary">Terms of Service</Link>
              <Link href="/privacy" className="text-muted-foreground hover:text-primary">Privacy Policy</Link>
            </div>
          </div>
        </div>
        <div className="container mt-12 pt-8 border-t text-sm text-muted-foreground text-center">
          &copy; {new Date().getFullYear()} ONum. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
