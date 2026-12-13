"use client";

import { Suspense, useEffect, useState } from "react";
import {
  Ticket,
  MapPin,
  User,
  Menu,
  X
} from "lucide-react";

import Link from "next/link";
import { usePathname } from "next/navigation";
import MovieSearch from "./MovieSearch";

const navItems = [
  { name: "Главная", href: "/", id: "home" },
  { name: "Фильмы", href: "/movies", id: "movies" },
  { name: "Мультфильмы", href: "/#cartoons", id: "cartoons" },
  { name: "Кинотеатры", href: "/#cinemas", id: "cinemas" },
  { name: "Скоро", href: "/#soon", id: "soon" }
];

function HeaderContent() {
  const pathname = usePathname();

  const [active, setActive] = useState("home");
  const [mobileOpen, setMobileOpen] = useState(false);

  // ACTIVE NAVIGATION

  const activeNav = pathname.startsWith("/cinemas")
    ? "cinemas"
    : pathname.startsWith("/movies")
    ? "movies"
    : pathname === "/"
    ? active
    : "";

  // SCROLL DETECTION

  useEffect(() => {
    if (pathname !== "/") return;

    function handleScroll() {
      let current = "home";
      let closest = -Infinity;

      const headerHeight =
        document.querySelector("header")?.offsetHeight || 100;

      for (const item of navItems) {
        if (item.id === "home") continue;

        const section = document.getElementById(item.id);

        if (!section) continue;

        const top = section.getBoundingClientRect().top;

        if (top <= headerHeight + 80 && top > closest) {
          closest = top;
          current = item.id;
        }
      }

      setActive(current);
    }

    let observer: MutationObserver | undefined;

    function handleHash() {
      observer?.disconnect();

      const hash = window.location.hash.slice(1);

      if (!hash) {
        handleScroll();
        return;
      }

      if (!navItems.some((item) => item.id === hash)) {
        return;
      }

      setActive(hash);

      function scrollToSection() {
        const section = document.getElementById(hash);

        if (!section) return false;

        section.scrollIntoView({
          behavior: "instant",
          block: "start"
        });

        return true;
      }

      // Wait for movies and sections loaded from API

      if (!scrollToSection()) {
        observer = new MutationObserver(() => {
          if (scrollToSection()) {
            observer?.disconnect();
          }
        });

        observer.observe(document.body, {
          childList: true,
          subtree: true
        });
      }
    }

    const frame = requestAnimationFrame(handleHash);

    window.addEventListener("scroll", handleScroll, {
      passive: true
    });

    window.addEventListener("hashchange", handleHash);

    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();

      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("hashchange", handleHash);
    };
  }, [pathname]);

  function handleNavigation(id: string) {
    setActive(id);
    setMobileOpen(false);

    if (id === "home" && pathname === "/") {
      window.scrollTo({
        top: 0,
        behavior: "smooth"
      });
    }
  }

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0b0d17]/95 text-white backdrop-blur-xl">

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-5 xl:px-6">

        {/* LOGO */}

        <Link
          href="/"
          onClick={() => handleNavigation("home")}
          className="flex shrink-0 items-center gap-2"
        >
          <Ticket
            size={32}
            className="text-amber-400"
          />

          <span className="text-xl font-black tracking-widest sm:text-2xl">
            CINE<span className="text-amber-400">PASS</span>
          </span>
        </Link>

        {/* DESKTOP NAVIGATION */}

        <nav className="hidden items-center gap-5 text-sm xl:flex">

          {navItems.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              onClick={() => handleNavigation(item.id)}
              className={`group relative whitespace-nowrap py-3 font-medium transition duration-300 ${
                activeNav === item.id
                  ? "text-amber-400"
                  : "text-gray-300 hover:text-amber-400"
              }`}
            >
              {item.name}

              <span
                className={`absolute bottom-0 left-0 h-[2px] rounded-full bg-amber-400 transition-all duration-300 ${
                  activeNav === item.id
                    ? "w-full"
                    : "w-0 group-hover:w-full"
                }`}
              />
            </Link>
          ))}

        </nav>

        {/* RIGHT SIDE */}

        <div className="flex shrink-0 items-center gap-2 sm:gap-4">

          {/* SEARCH */}

          <MovieSearch />

          {/* LOCATION */}

          <span className="hidden items-center gap-1 whitespace-nowrap text-sm text-gray-300 2xl:flex">
            <MapPin
              size={17}
              className="text-amber-400"
            />
            Душанбе
          </span>

          {/* LOGIN */}

          <button
            aria-label="Войти"
            className="flex items-center gap-2 rounded-full bg-amber-400 p-3 font-semibold text-black transition hover:bg-amber-300 sm:px-5 sm:py-2.5"
          >
            <User size={18} />

            <span className="hidden sm:inline">
              Войти
            </span>
          </button>

          {/* MY TICKETS */}

          <Link
            href="/tickets"
            aria-label="Мои билеты"
            onClick={() => setMobileOpen(false)}
            className={`flex items-center gap-2 whitespace-nowrap rounded-full border px-3 py-3 text-sm font-semibold transition sm:px-5 ${
              pathname === "/tickets"
                ? "border-amber-400 bg-amber-400 text-black"
                : "border-amber-400/30 text-amber-400 hover:bg-amber-400 hover:text-black"
            }`}
          >
            <Ticket size={19} />

            <span className="hidden sm:inline">
              Мои билеты
            </span>
          </Link>

          {/* MOBILE MENU BUTTON */}

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Меню"
            aria-expanded={mobileOpen}
            className="rounded-xl bg-white/5 p-2 text-white transition hover:bg-white/10 xl:hidden"
          >
            {mobileOpen ? (
              <X size={25} />
            ) : (
              <Menu size={25} />
            )}
          </button>

        </div>
      </div>

      {/* MOBILE NAVIGATION */}

      {mobileOpen && (
        <nav className="space-y-2 border-t border-white/10 bg-[#111321] px-5 py-5 xl:hidden">

          {navItems.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              onClick={() => handleNavigation(item.id)}
              className={`block rounded-xl px-5 py-4 font-medium transition ${
                activeNav === item.id
                  ? "bg-amber-400/10 text-amber-400"
                  : "text-gray-300 hover:bg-white/5"
              }`}
            >
              {item.name}
            </Link>
          ))}

          <div className="mt-4 flex items-center gap-3 border-t border-white/10 px-5 pt-5 text-sm text-gray-400">
            <MapPin
              size={18}
              className="text-amber-400"
            />

            Душанбе
          </div>

        </nav>
      )}
    </header>
  );
}

export default function Header() {
  return (
    <Suspense
      fallback={
        <div className="h-20 bg-[#0b0d17]" />
      }
    >
      <HeaderContent />
    </Suspense>
  );
}