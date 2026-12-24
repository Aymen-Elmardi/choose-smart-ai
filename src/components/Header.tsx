'use client'

import { useEffect, useState } from "react";
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Sheet, SheetContent, SheetTrigger, SheetClose, SheetTitle } from "@/components/ui/sheet";
import { Menu } from "lucide-react";
import { BOOKING_URL } from "@/lib/booking";
import { LOGO, IS_SEASONAL_LOGO } from "@/lib/brand";

const Header = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const isUS = pathname === "/us" || (pathname?.startsWith("/us/") ?? false);

  // Hairline under the row once the page moves beneath it.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Section links are absolute (`/#id`) so they also work from article pages,
  // where they navigate home first and then scroll.
  const navLinks = [
    { to: "/#why", label: "Why us", external: false },
    { to: "/#use-cases", label: "Use cases", external: false },
    { to: "/statement-review", label: "Hidden fee check", external: false },
    { to: isUS ? "/us/insights" : "/insights", label: "Insights", external: false },
  ];

  return (
    <header className={`cp-header${scrolled ? " cp-scrolled" : ""}`}>
      <div className="cp-wrap">
        <nav className="cp-nav" aria-label="Main">
          <Link href="/" className="cp-nav-logo" aria-label="ChosePayments home">
            <img src={LOGO.mark.src} alt="" width={LOGO.mark.width} height={LOGO.mark.height} style={IS_SEASONAL_LOGO ? { borderRadius: 6 } : undefined} />
            <span className="cp-logotype">Chose<em>Payments</em></span>
          </Link>

          <div className="cp-nav-pill">
            <div className="cp-nav-links">
              {navLinks.map((link) => (
                <Link key={link.to} href={link.to}>
                  {link.label}
                </Link>
              ))}
            </div>

            {/* Replaces the links below 960px, and the two actions as well
                below 560px, where they move inside the menu. */}
            <div className="cp-nav-menu">
              <Sheet open={isOpen} onOpenChange={setIsOpen}>
                <SheetTrigger asChild>
                  <button type="button" className="cp-nav-menu-btn">
                    Menu <Menu className="h-5 w-5" aria-hidden="true" />
                  </button>
                </SheetTrigger>
                <SheetContent side="right" className="w-[288px] pt-12 overflow-y-auto" aria-describedby={undefined}>
                  <SheetTitle className="sr-only">Menu</SheetTitle>
                  <nav className="flex flex-col gap-1" aria-label="Menu">
                    {navLinks.map((link) => (
                      <SheetClose asChild key={link.to}>
                        <Link
                          href={link.to}
                          className="text-[color:var(--cp-text)] text-lg font-medium py-2.5"
                          onClick={() => setIsOpen(false)}
                        >
                          {link.label}
                        </Link>
                      </SheetClose>
                    ))}
                    <SheetClose asChild>
                      <Link
                        href="/contact"
                        data-cta="write"
                        data-placement="header"
                        className="cp-btn cp-btn-ghost mt-4 justify-center"
                        onClick={() => setIsOpen(false)}
                      >
                        Write to us
                      </Link>
                    </SheetClose>
                    <SheetClose asChild>
                      <a
                        href={BOOKING_URL}
                        data-cta="call"
                        data-placement="header"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="cp-btn cp-btn-ghost mt-2 justify-center"
                        onClick={() => setIsOpen(false)}
                      >
                        Book a call
                      </a>
                    </SheetClose>
                  </nav>
                </SheetContent>
              </Sheet>
            </div>

            <div className="cp-nav-right">
              <Link href="/contact" data-cta="write" data-placement="header" className="cp-btn cp-btn-ghost">
                Write to us
              </Link>
              <a
                href={BOOKING_URL}
                data-cta="call"
                data-placement="header"
                target="_blank"
                rel="noopener noreferrer"
                className="cp-btn cp-btn-ghost"
              >
                Book a call
              </a>
            </div>
          </div>
        </nav>
      </div>
    </header>
  );
};

export default Header;
