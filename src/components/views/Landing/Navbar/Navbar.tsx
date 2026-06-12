"use client";

import Link from "next/link";
import { useState } from "react";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  const closeMenu = () => {
    setIsOpen(false);
  };

  return (
    <div className="fixed z-50 w-full py-4 bg-background/80 backdrop-blur-md px-margin-mobile py-5 md:px-margin-desktop">
      <nav className="container mx-auto">
        <div className="flex items-center justify-between w-full">
          <Link
            href="/"
            className="font-bold tracking-tighter font-headline-md text-headline-md text-primary"
            onClick={closeMenu}
          >
            NDAKI
          </Link>

          {/* Desktop Menu */}
          <div className="items-center hidden gap-8 tracking-widest uppercase md:flex font-data-mono text-data-mono">
            <Link className="transition-colors duration-200 text-on-surface-variant hover:text-primary" href="#features">Features</Link>
            <Link className="transition-colors duration-200 text-on-surface-variant hover:text-primary" href="#safety-ai">Safety AI</Link>
            <Link className="transition-colors duration-200 text-on-surface-variant hover:text-primary" href="#offline-map">Offline Map</Link>
            <Link className="transition-colors duration-200 text-on-surface-variant hover:text-primary" href="#open-trip">Open Trip</Link>
          </div>

          <div className="hidden md:block">
            <Link href="/register" className="px-6 py-2 font-bold tracking-wider uppercase transition-all rounded bg-gps-lime text-background font-data-mono text-label-caps hover:opacity-90 active:scale-95 glow-lime">
              Download App
            </Link>
          </div>

          {/* Hamburger Button for Mobile */}
          <button
            onClick={toggleMenu}
            type="button"
            className="flex flex-col items-center justify-center w-8 h-8 transition-colors border rounded cursor-pointer md:hidden border-outline-variant/40 bg-surface-container/50 focus:outline-none hover:bg-surface-container"
            aria-label="Toggle navigation menu"
          >
            <span
              className={`block w-5 h-0.5 bg-gps-lime transition-all duration-300 ease-out ${isOpen ? "rotate-45 translate-y-1.5" : "-translate-y-1"
                }`}
            />
            <span
              className={`block w-5 h-0.5 bg-gps-lime transition-all duration-300 ease-out my-0.5 ${isOpen ? "opacity-0" : "opacity-100"
                }`}
            />
            <span
              className={`block w-5 h-0.5 bg-gps-lime transition-all duration-300 ease-out ${isOpen ? "-rotate-45 -translate-y-1.5" : "translate-y-1"
                }`}
            />
          </button>

          {/* Mobile Menu Dropdown */}
          <div
            className={`absolute top-full left-0 w-full border-b border-outline-variant bg-background/95 backdrop-blur-lg transition-all duration-300 ease-in-out md:hidden overflow-hidden ${isOpen ? "max-h-[400px] opacity-100 py-6 border-b border-outline-variant/60" : "max-h-0 opacity-0 pointer-events-none"
              }`}
          >
            <div className="flex flex-col gap-6 tracking-widest uppercase px-margin-mobile font-data-mono text-data-mono">
              <Link
                className="block py-2 transition-colors duration-200 border-b text-on-surface-variant hover:text-primary border-outline-variant/10"
                href="#features"
                onClick={closeMenu}
              >
                Features
              </Link>
              <Link
                className="block py-2 transition-colors duration-200 border-b text-on-surface-variant hover:text-primary border-outline-variant/10"
                href="#safety-ai"
                onClick={closeMenu}
              >
                Safety AI
              </Link>
              <Link
                className="block py-2 transition-colors duration-200 border-b text-on-surface-variant hover:text-primary border-outline-variant/10"
                href="#offline-map"
                onClick={closeMenu}
              >
                Offline Map
              </Link>
              <Link
                className="block py-2 transition-colors duration-200 border-b text-on-surface-variant hover:text-primary border-outline-variant/10"
                href="#open-trip"
                onClick={closeMenu}
              >
                Open Trip
              </Link>
              <div className="pt-2">
                <Link
                  href="/register"
                  className="block px-6 py-3 font-bold tracking-wider text-center uppercase transition-all rounded bg-gps-lime text-background font-data-mono text-label-caps hover:opacity-90 active:scale-95 glow-lime"
                  onClick={closeMenu}
                >
                  Download App
                </Link>
              </div>
            </div>
          </div>
        </div>
      </nav>
    </div>
  );
};

export default Navbar;