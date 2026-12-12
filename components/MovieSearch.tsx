"use client";

import { useEffect, useState } from "react";
import {
  Search,
  X,
  Star,
  Film,
  LoaderCircle,
  ArrowUpRight
} from "lucide-react";

import Link from "next/link";

interface Movie {
  id: number;
  title: string;
  description: string;
  poster: string | null;
  rating: number;
  year: string;
  category: string;
}

export default function MovieSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function closeSearch() {
    setOpen(false);
    setQuery("");
    setMovies([]);
    setError("");
    setLoading(false);
  }

  // SEARCH

  useEffect(() => {
    const value = query.trim();

    setMovies([]);
    setError("");

    if (!open || value.length < 2) {
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    setLoading(true);

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `http://localhost:3010/search?q=${encodeURIComponent(value)}`,
          {
            signal: controller.signal
          }
        );

        if (!res.ok) {
          throw new Error("Search failed");
        }

        const data = await res.json();

        if (!controller.signal.aborted) {
          setMovies(data);
        }

      } catch (error) {
        if (!controller.signal.aborted) {
          console.log(error);
          setError("Не удалось найти фильмы");
        }

      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 400);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, open]);

  // ESCAPE

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        closeSearch();
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <>
      {/* SEARCH BUTTON */}

      <button
        onClick={() => setOpen(true)}
        aria-label="Поиск фильмов"
        className="flex h-11 w-11 items-center justify-center rounded-full text-gray-300 transition hover:bg-white/10 hover:text-amber-400"
      >
        <Search size={24} />
      </button>

      {/* MODAL */}

      {open && (
        <div
          onClick={closeSearch}
          className="fixed inset-0 z-[9999] flex items-start justify-center bg-black/80 px-4 pt-[8vh] backdrop-blur-md"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Поиск фильмов"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl overflow-hidden rounded-3xl border border-white/10 bg-[#191b2e] text-white shadow-2xl"
          >

            {/* HEADER */}

            <div className="flex items-center justify-between p-6">
              <div>
                <p className="text-xs font-bold tracking-[5px] text-amber-400">
                  CINEPASS
                </p>

                <h2 className="mt-2 text-3xl font-black">
                  Поиск фильмов
                </h2>

                <p className="mt-2 text-sm text-gray-400">
                  Найдите любимое кино
                </p>
              </div>

              <button
                onClick={closeSearch}
                aria-label="Закрыть поиск"
                className="rounded-full bg-white/5 p-3 text-gray-400 hover:bg-red-500/10 hover:text-red-400"
              >
                <X size={24} />
              </button>
            </div>

            {/* INPUT */}

            <div className="px-6 pb-6">
              <div className="flex items-center gap-4 rounded-2xl border border-amber-400/30 bg-[#111321] px-5 focus-within:border-amber-400">

                <Search
                  size={24}
                  className="shrink-0 text-amber-400"
                />

                <input
                  autoFocus
                  value={query}
                  maxLength={150}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Название фильма..."
                  aria-label="Название фильма"
                  className="min-w-0 flex-1 bg-transparent py-5 text-lg outline-none placeholder:text-gray-500"
                />

                {loading && (
                  <LoaderCircle
                    size={22}
                    className="animate-spin text-amber-400"
                  />
                )}

                {query && !loading && (
                  <button
                    onClick={() => setQuery("")}
                    aria-label="Очистить поиск"
                    className="text-gray-400 hover:text-white"
                  >
                    <X size={20} />
                  </button>
                )}

              </div>
            </div>

            {/* RESULTS */}

            <div className="max-h-[50vh] overflow-y-auto border-t border-white/10 p-4">

              {query.trim().length < 2 && (
                <div className="py-14 text-center">

                  <Film
                    size={50}
                    className="mx-auto text-gray-600"
                  />

                  <h3 className="mt-5 text-xl font-bold">
                    Найдите любимый фильм
                  </h3>

                  <p className="mt-2 text-sm text-gray-400">
                    Введите минимум 2 символа
                  </p>

                </div>
              )}

              {loading && (
                <p className="py-10 text-center text-gray-400">
                  Поиск фильмов...
                </p>
              )}

              {error && (
                <p className="py-10 text-center text-red-400">
                  {error}
                </p>
              )}

              {!loading &&
                !error &&
                query.trim().length >= 2 &&
                !movies.length && (
                  <div className="py-14 text-center">

                    <Search
                      size={45}
                      className="mx-auto text-gray-600"
                    />

                    <h3 className="mt-5 text-xl font-bold">
                      Ничего не найдено
                    </h3>

                    <p className="mt-2 text-gray-400">
                      Попробуйте другое название
                    </p>

                  </div>
                )}

              {movies.length > 0 && (
                <p className="mb-4 px-3 text-sm text-gray-400">
                  Найдено: {movies.length}
                </p>
              )}

              <div className="space-y-2">

                {movies.map((movie) => (
                  <Link
                    key={movie.id}
                    href={`/movies/${movie.id}`}
                    onClick={closeSearch}
                    className="group flex items-center gap-4 rounded-2xl border border-transparent p-3 transition hover:border-amber-400/20 hover:bg-white/5"
                  >

                    {movie.poster ? (
                      <img
                        src={movie.poster}
                        alt={movie.title}
                        className="h-28 w-20 shrink-0 rounded-xl object-cover"
                      />
                    ) : (
                      <div className="flex h-28 w-20 shrink-0 items-center justify-center rounded-xl bg-white/5">
                        <Film className="text-gray-500" />
                      </div>
                    )}

                    <div className="min-w-0 flex-1">

                      <h3 className="truncate text-lg font-bold group-hover:text-amber-400">
                        {movie.title}
                      </h3>

                      <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-gray-400">

                        <span>{movie.year}</span>

                        <span>
                          {movie.category === "cartoon"
                            ? "Мультфильм"
                            : "Фильм"}
                        </span>

                        <span className="flex items-center gap-1 text-amber-400">
                          <Star
                            size={15}
                            className="fill-amber-400"
                          />

                          {Number(movie.rating || 0).toFixed(1)}
                        </span>

                      </div>

                      <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-gray-500">
                        {movie.description}
                      </p>

                    </div>

                    <ArrowUpRight
                      size={20}
                      className="shrink-0 text-gray-500 group-hover:text-amber-400"
                    />

                  </Link>
                ))}

              </div>
            </div>

            {/* FOOTER */}

            <div className="flex items-center justify-between border-t border-white/10 px-6 py-4 text-xs text-gray-500">

              <span>CINEPASS Search</span>

              <span className="rounded-md border border-white/10 px-3 py-1">
                ESC
              </span>

            </div>
          </div>
        </div>
      )}
    </>
  );
}