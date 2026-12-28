import { useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { LayoutDashboard, Mail, MapPin, Menu, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useCurrentUser } from "@/lib/store";
import { cn } from "@/lib/utils";

export function Logo({ className, light }: { className?: string; light?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <svg viewBox="0 0 64 64" className="size-8 shrink-0" aria-hidden="true">
        <rect width="64" height="64" rx="15" className={light ? "fill-primary-foreground/15" : "fill-primary"} />
        <circle cx="22" cy="32" r="9" fill="none" strokeWidth="4.5" className="stroke-primary-foreground" />
        <circle cx="42" cy="32" r="9" fill="none" strokeWidth="4.5" className="stroke-teal" />
      </svg>
      <span className="flex flex-col leading-none">
        <span className={cn("text-[15px] font-semibold tracking-tight", light ? "text-primary-foreground" : "text-foreground")}>CSR Connected</span>
        <span className={cn("mt-0.5 text-[10px] font-medium uppercase tracking-[0.16em]", light ? "text-primary-foreground/70" : "text-muted-foreground")}>Portal · Jalgaon</span>
      </span>
    </span>
  );
}

const NAV = [
  { to: "/", label: "Home" },
  { to: "/opportunities", label: "Opportunities" },
  { to: "/courses", label: "Courses" },
  { to: "/how-it-works", label: "How It Works" },
  { to: "/about", label: "About Us" },
  { to: "/contact", label: "Contact" },
] as const;

const linkCls = "rounded-full px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground";

export function SiteHeader() {
  const user = useCurrentUser();
  const [open, setOpen] = useState(false);
  const account = user ? (
    <Button asChild className="rounded-full">
      <Link to="/dashboard/$role" params={{ role: user.role }} onClick={() => setOpen(false)}>
        <LayoutDashboard /> My Dashboard
      </Link>
    </Button>
  ) : (
    <>
      <Button asChild variant="ghost" className="rounded-full">
        <Link to="/login" onClick={() => setOpen(false)}>Login</Link>
      </Button>
      <Button asChild className="rounded-full">
        <Link to="/register" onClick={() => setOpen(false)}>Register</Link>
      </Button>
    </>
  );
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link to="/" aria-label="CSR Connected Portal home"><Logo /></Link>
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} className={linkCls} activeProps={{ className: "text-foreground bg-muted" }}
              activeOptions={{ exact: n.to === "/" }}>{n.label}</Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">{account}</div>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon-lg" className="rounded-full lg:hidden" aria-label="Open menu"><Menu /></Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-[300px]">
            <SheetHeader>
              <SheetTitle>Menu</SheetTitle>
              <SheetDescription className="sr-only">Site navigation</SheetDescription>
            </SheetHeader>
            <nav aria-label="Mobile" className="flex flex-col gap-1 px-4">
              {NAV.map((n) => (
                <Link key={n.to} to={n.to} onClick={() => setOpen(false)}
                  className="rounded-xl px-3 py-3 text-base font-medium text-foreground hover:bg-muted"
                  activeProps={{ className: "bg-muted" }} activeOptions={{ exact: n.to === "/" }}>{n.label}</Link>
              ))}
            </nav>
            <div className="mt-4 flex flex-col gap-2 px-4">{account}</div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}

const footLink = "text-sm text-primary-foreground/75 transition-colors hover:text-primary-foreground";

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-primary text-primary-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div className="space-y-4">
          <Logo light />
          <p className="max-w-xs text-sm leading-relaxed text-primary-foreground/75">
            A district-level coordination platform connecting CSR opportunities, implementing organisations, training institutes and learners in Jalgaon.
          </p>
        </div>
        <div>
          <h2 className="text-sm font-semibold">Explore</h2>
          <ul className="mt-4 space-y-2.5">
            <li><Link to="/opportunities" className={footLink}>CSR Opportunities</Link></li>
            <li><Link to="/courses" className={footLink}>Training Courses</Link></li>
            <li><Link to="/how-it-works" className={footLink}>How It Works</Link></li>
            <li><Link to="/demo" className={footLink}>Guided Demo</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-semibold">Help</h2>
          <ul className="mt-4 space-y-2.5">
            <li><Link to="/about" className={footLink}>About Us</Link></li>
            <li><Link to="/contact" className={footLink}>Contact &amp; Support</Link></li>
            <li><Link to="/register" className={footLink}>Register</Link></li>
            <li><Link to="/login" className={footLink}>Login</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-semibold">Contact</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-primary-foreground/75">
            <li className="flex gap-2"><MapPin className="mt-0.5 size-4 shrink-0" /> Portal Help Desk, Jalgaon, Maharashtra (sample address)</li>
            <li className="flex gap-2"><Phone className="mt-0.5 size-4 shrink-0" /> 0257-000-0000 (sample)</li>
            <li className="flex gap-2"><Mail className="mt-0.5 size-4 shrink-0" /> help@csrconnected.example</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-primary-foreground/15">
        <div className="mx-auto max-w-7xl space-y-2 px-4 py-6 text-xs leading-relaxed text-primary-foreground/65 sm:px-6 lg:px-8">
          <p>
            <strong className="font-semibold text-primary-foreground/85">Disclaimer:</strong> CSR Connected Portal is a coordination and tracking platform. It does not process, receive, hold, transfer or disburse CSR funds. Portal verification is an internal review and is not a government certification. Listing on the portal does not guarantee funding, project selection or course admission.
          </p>
          <p>This is a Phase 1 demonstration. All organisations, people and figures shown are fictional sample data.</p>
          <p>© 2026 CSR Connected Portal, Jalgaon.</p>
        </div>
      </div>
    </footer>
  );
}

export function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-card focus:px-3 focus:py-2 focus:text-sm">Skip to content</a>
      <SiteHeader />
      <main id="main" className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}

export function PageHero({ eyebrow, title, text, children }: { eyebrow: string; title: string; text: string; children?: ReactNode }) {
  return (
    <section className="border-b border-border bg-card">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <p className="text-sm font-semibold text-teal-ink">{eyebrow}</p>
        <h1 className="mt-2 max-w-3xl text-4xl font-semibold text-foreground sm:text-5xl">{title}</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">{text}</p>
        {children}
      </div>
    </section>
  );
}

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("mx-auto max-w-7xl px-4 sm:px-6 lg:px-8", className)}>{children}</div>;
}
