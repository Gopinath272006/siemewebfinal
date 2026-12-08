import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import SiemeLogo from "./SiemeLogo";
import { RippleButton } from "./ui/ripple-button";
import { siteConfig } from "../config/site";
import { getIsConstrainedDevice } from "../hooks/use-in-view-safe";

const navItems = [
  { to: "/", label: "Home", end: true },
  { to: "/business-solutions", label: "Business Solutions" },
  { to: "/product", label: "Product" },
  { to: "/intelligence", label: "Intelligence" },
  { to: "/about", label: "About Us" },
  { to: "/careers", label: "Careers" },
  { to: "/contact", label: "Contact" },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const isConstrained = getIsConstrainedDevice();

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setScrolled((prev) => {
        if (!prev && y > 64) return true;
        if (prev && y < 32) return false;
        return prev;
      });
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);

  const signUpDestination = siteConfig.features.authEnabled
    ? "/auth"
    : "/contact?topic=Sign%20Up#schedule-demo";

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 pointer-events-none transition-[padding] duration-300 ease-out ${
        scrolled ? "px-4 sm:px-6 pt-3" : "px-0 pt-0"
      }`}
    >
      <div
        className={`mx-auto pointer-events-auto transition-[max-width,height,border-radius,box-shadow,border-color,padding] duration-300 ease-out ${
          isConstrained ? "bg-[#fdfdfd]" : "bg-[#fdfdfd]/92 backdrop-blur-2xl"
        } ${
          scrolled
            ? "max-w-5xl h-[52px] rounded-full border border-[#e6e6e4] shadow-[0_14px_34px_-14px_rgba(20,30,40,0.18)] px-5 sm:px-6"
            : "max-w-full h-16 rounded-none border border-transparent border-b-[#ececec] shadow-none px-6 sm:px-10"
        }`}
      >
        <div className="max-w-7xl mx-auto h-full flex items-center justify-between gap-4">
          {/* Brand */}
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="inline-flex items-center shrink-0 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#141414]"
          >
            <SiemeLogo
              className={`w-auto transition-[height] duration-1000 ease-out ${
                scrolled ? "h-5" : "h-6"
              }`}
            />
          </Link>

          {/* Desktop Nav */}
          <nav
            aria-label="Primary navigation"
            className={`hidden md:flex items-center justify-center transition-[gap] duration-1000 ease-out ${
              scrolled ? "gap-0.5" : "gap-1 lg:gap-1.5"
            }`}
          >
            {navItems.map(({ to, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `whitespace-nowrap font-medium transition-[padding,border-radius,background-color,color,border-color] duration-1000 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141414] ${
                    scrolled
                      ? "px-2 lg:px-3 py-1.5 rounded-full text-xs lg:text-sm"
                      : "px-2 lg:px-3.5 py-2 rounded-[9px] text-xs lg:text-sm"
                  } ${
                    isActive
                      ? "text-[#141414] bg-[#f3f3ef] border border-[#e4e4de] shadow-[0_1px_2px_rgba(20,30,40,0.04)]"
                      : "text-[#575757] hover:text-[#141414] hover:bg-[#f6f6f3] border border-transparent"
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>

          {/* Right Side Action & Mobile Toggle */}
          <div className="flex items-center gap-2.5 shrink-0">
            <RippleButton
              to={signUpDestination}
              onClick={() => setMobileOpen(false)}
              rippleColor="rgba(255, 255, 255, 0.28)"
              className={`whitespace-nowrap bg-[#0a45ff] hover:bg-[#0035db] text-xs uppercase tracking-widest font-semibold text-white transition-[padding,border-radius,background-color] duration-300 shadow-[0_10px_24px_-8px_rgba(10,69,255,0.45)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a45ff] ${
                scrolled
                  ? "px-4 py-1.5 rounded-full"
                  : "px-5 py-2 rounded-[9px]"
              }`}
            >
              Sign Up
            </RippleButton>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation-menu"
              className={`md:hidden inline-flex items-center justify-center border border-[#dcdcd8] bg-white/90 text-[#141414] hover:border-[#141414] hover:bg-[#f3f3ef] transition-[width,height,border-radius,background-color,border-color] duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141414] ${
                scrolled ? "w-8 h-8 rounded-full" : "w-9 h-9 rounded-[9px]"
              }`}
            >
              <span className="sr-only">
                {mobileOpen ? "Close menu" : "Open menu"}
              </span>
              <span
                aria-hidden="true"
                className="relative flex w-4 h-4 items-center justify-center"
              >
                <span
                  className={`absolute h-[1.5px] w-4 rounded-full bg-current transition-all duration-300 ease-out ${
                    mobileOpen
                      ? "translate-y-0 rotate-45"
                      : "-translate-y-[5px] rotate-0"
                  }`}
                />
                <span
                  className={`absolute h-[1.5px] w-4 rounded-full bg-current transition-all duration-200 ease-out ${
                    mobileOpen ? "opacity-0 scale-x-0" : "opacity-100 scale-x-100"
                  }`}
                />
                <span
                  className={`absolute h-[1.5px] w-4 rounded-full bg-current transition-all duration-300 ease-out ${
                    mobileOpen
                      ? "translate-y-0 -rotate-45"
                      : "translate-y-[5px] rotate-0"
                  }`}
                />
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <nav
          id="mobile-navigation-menu"
          aria-label="Mobile navigation"
          className={`md:hidden px-6 py-4 space-y-1 pointer-events-auto ${
            isConstrained ? "bg-[#fdfdfd]" : "bg-[#fdfdfd]/96 backdrop-blur-2xl"
          } ${
            scrolled
              ? "max-w-4xl mx-auto mt-2 rounded-2xl border border-[#e6e6e4] shadow-[0_18px_40px_-16px_rgba(20,30,40,0.2)]"
              : "border-t border-[#ececec] shadow-[0_18px_36px_-18px_rgba(20,30,40,0.16)]"
          }`}
        >
          {navItems.map(({ to, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `block px-4 py-3 rounded-[9px] text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141414] ${
                  isActive
                    ? "text-[#141414] bg-[#f3f3ef] border border-[#e4e4de]"
                    : "text-[#575757] hover:text-[#141414] hover:bg-[#f6f6f3] border border-transparent"
                }`
              }
            >
              {label}
            </NavLink>
          ))}
          <RippleButton
            to={signUpDestination}
            onClick={() => setMobileOpen(false)}
            rippleColor="rgba(255, 255, 255, 0.28)"
            className="block w-full text-center px-4 py-3 mt-2 rounded-[9px] text-xs uppercase tracking-widest font-semibold bg-[#0a45ff] hover:bg-[#0035db] text-white shadow-[0_10px_24px_-8px_rgba(10,69,255,0.45)] transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a45ff]"
          >
            {siteConfig.features.authEnabled ? "Sign Up / Log In" : "Sign Up"}
          </RippleButton>
        </nav>
      )}
    </header>
  );
}
