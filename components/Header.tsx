"use client";

import { Ticket, Search, MapPin, User } from "lucide-react";
import Link from "next/link";
import MovieSearch from "./MovieSearch";
export default function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0b0d17]/95 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">

        <div className="flex items-center gap-2">
          <Ticket size={32} className="text-amber-400" />
          <h1 className="text-2xl font-black tracking-widest">
            CINE<span className="text-amber-400">PASS</span>
          </h1>
        </div>

        <nav className="hidden items-center gap-7 text-sm lg:flex">
          <a href="/" className="text-amber-400">Главная</a>
          <a href="#movies">Фильмы</a>
          <a href="#cartoons">Мультфильмы</a>
          <a href="#cinemas">Кинотеатры</a>
          <a href="#soon">Скоро</a>
        </nav>

        <div className="flex items-center gap-4">
          <MovieSearch />

          <span className="hidden items-center gap-1 text-sm md:flex">
            <MapPin size={17} />
            Душанбе
          </span>

          <button className="flex items-center gap-2 rounded-full bg-amber-400 px-5 py-2.5 font-semibold text-black">
            <User size={18} />
            Войти
          </button>
          <Link
  href="/tickets"
  className="flex items-center gap-2 rounded-full border border-amber-400/30 px-5 py-3 text-sm font-semibold text-amber-400 transition hover:bg-amber-400 hover:text-black"
>
  <Ticket size={19} />
  Мои билеты
</Link>
        </div>

      </div>
    </header>
  );
}