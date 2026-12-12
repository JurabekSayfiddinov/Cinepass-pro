"use client";

import { useState } from "react";
import { Movie } from "@/types/movie";
import MovieCard from "./MovieCard";

const genres = [
  { id: 28, name: "Боевик" },
  { id: 12, name: "Приключения" },
  { id: 16, name: "Мультфильм" },
  { id: 35, name: "Комедия" },
  { id: 80, name: "Криминал" },
  { id: 18, name: "Драма" },
  { id: 10751, name: "Семейный" },
  { id: 14, name: "Фэнтези" },
  { id: 27, name: "Ужасы" },
  { id: 10749, name: "Мелодрама" },
  { id: 878, name: "Фантастика" },
  { id: 53, name: "Триллер" }
];

export default function GenreFilter({
  movies
}: {
  movies: Movie[];
}) {
  const [genre, setGenre] = useState<number | null>(null);

  const filteredMovies = movies.filter((e) =>
    genre === null || e.genreIds.includes(genre)
  );

  return (
    <section className="mx-auto max-w-7xl px-6 py-16">
      <h2 className="mb-8 text-4xl font-bold">
        По жанрам
      </h2>

      <div className="flex flex-wrap gap-3">
        <button
          onClick={() => setGenre(null)}
          className={`rounded-full border px-6 py-3 ${
            genre === null
              ? "border-amber-400 bg-amber-400 text-black"
              : "border-white/15"
          }`}
        >
          Все
        </button>

        {genres.map((e) => (
          <button
            key={e.id}
            onClick={() => setGenre(e.id)}
            className={`rounded-full border px-6 py-3 transition ${
              genre === e.id
                ? "border-amber-400 bg-amber-400 text-black"
                : "border-white/15 hover:border-amber-400"
            }`}
          >
            {e.name}
          </button>
        ))}
      </div>

      <div className="mt-10 grid grid-cols-2 gap-5 md:grid-cols-4 lg:grid-cols-6">
        {filteredMovies.slice(0, 6).map((e) => (
          <MovieCard key={e.id} movie={e} />
        ))}
      </div>

      {!filteredMovies.length && (
        <p className="mt-8 text-gray-400">
          Фильмы не найдены
        </p>
      )}
    </section>
  );
}