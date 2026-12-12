import { Ticket } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#10111f]">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-16 md:grid-cols-3">

        <div>
          <div className="flex items-center gap-2 text-2xl font-black">
            <Ticket className="text-amber-400" />
            CINE<span className="text-amber-400">PASS</span>
          </div>

          <p className="mt-5 leading-relaxed text-gray-400">
            Все кинотеатры Душанбе в одном месте.
            Фильмы, сеансы и бронирование билетов.
          </p>
        </div>

        <div className="flex flex-col gap-3 text-gray-400">
          <h3 className="font-bold text-white">Афиша</h3>
          <a href="#movies">Фильмы</a>
          <a href="#cartoons">Мультфильмы</a>
          <a href="#soon">Скоро в кино</a>
        </div>

        <div className="flex flex-col gap-3 text-gray-400">
          <h3 className="font-bold text-white">Кинотеатры</h3>
          <a href="#cinemas">Кайхон</a>
          <a href="#cinemas">Ватан</a>
          <a href="#cinemas">Премьер Зал Душанбе</a>
        </div>

      </div>

      <div className="border-t border-white/10 px-6 py-6 text-center text-sm text-gray-500">
        © 2026 CinePass.
        Учебный проект.

        <p className="mt-2">
          This product uses the TMDB API but is not
          endorsed or certified by TMDB.
        </p>

        <a href="https://www.themoviedb.org/">
          The Movie Database
        </a>
      </div>
    </footer>
  );
}