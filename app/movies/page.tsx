"use client";

import { useEffect, useState } from "react";
import {
  Star,
  Film,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  RotateCcw
} from "lucide-react";

import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:3010";

interface Movie {
  id: number;
  title: string;
  description: string;
  poster: string | null;
  rating: number;
  year: string;
  releaseDate: string;
  genreIds: number[];
  category: string;
}

const genres = [
  { id: 0, name: "Все жанры" },
  { id: 28, name: "Боевик" },
  { id: 12, name: "Приключения" },
  { id: 16, name: "Мультфильм" },
  { id: 35, name: "Комедия" },
  { id: 80, name: "Криминал" },
  { id: 9648, name: "Детектив" },
  { id: 18, name: "Драма" },
  { id: 10751, name: "Семейный" },
  { id: 14, name: "Фэнтези" },
  { id: 27, name: "Ужасы" },
  { id: 878, name: "Фантастика" },
  { id: 53, name: "Триллер" },
  { id: 10749, name: "Мелодрама" }
];

const initialFilters = {
  year: "",
  rating: "",
  category: "",
  sort: "new"
};

const PAGE_SIZE = 24;

function formatDate(date: string) {
  if (!date) return "";

  const value = new Date(date);

  if (Number.isNaN(value.getTime())) return "";

  return value.toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "long",
    timeZone: "UTC"
  });
}

export default function Page() {
  const [movies, setMovies] = useState<Movie[]>([]);

  const [genre, setGenre] = useState(0);

  const [filters, setFilters] =
    useState(initialFilters);

  const [appliedFilters, setAppliedFilters] =
    useState(initialFilters);

  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // GET MOVIES

  useEffect(() => {
    const controller = new AbortController();

    async function getMovies() {
      try {
        const endpoints = [
          "/tmdb/movies",
          "/tmdb/now-playing",
          "/tmdb/upcoming",
          "/catalog"
        ];

        const results = await Promise.allSettled(
          endpoints.map(async (endpoint) => {
            const res = await fetch(
              `${API_URL}${endpoint}`,
              {
                cache: "no-store",
                signal: controller.signal
              }
            );

            if (!res.ok) {
              throw new Error("Failed to load");
            }

            return (await res.json()) as Movie[];
          })
        );

        if (controller.signal.aborted) return;

        const allMovies = results.flatMap((result) =>
          result.status === "fulfilled"
            ? result.value
            : []
        );

        const uniqueMovies = Array.from(
          new Map(
            allMovies.map((movie) => [
              movie.id,
              movie
            ])
          ).values()
        );

        setMovies(uniqueMovies);

        if (
          results.every(
            (result) => result.status === "rejected"
          )
        ) {
          setError("Не удалось загрузить фильмы");
        } else if (
          results.some(
            (result) => result.status === "rejected"
          )
        ) {
          setError(
            "Некоторые фильмы временно недоступны"
          );
        }

      } catch {
        if (!controller.signal.aborted) {
          setError("Не удалось загрузить фильмы");
        }

      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    getMovies();

    return () => controller.abort();
  }, []);

  // YEARS

  const years = Array.from(
    new Set(
      movies
        .map((movie) => String(movie.year || ""))
        .filter(Boolean)
    )
  ).sort((a, b) => Number(b) - Number(a));

  // FILTER MOVIES

  const filteredMovies = movies
    .filter((movie) => {
      const matchesGenre =
        genre === 0 ||
        movie.genreIds?.includes(genre) ||
        (genre === 16 && movie.category === "cartoon");

      const matchesYear =
        !appliedFilters.year ||
        String(movie.year) === appliedFilters.year;

      const matchesRating =
        !appliedFilters.rating ||
        Number(movie.rating) >=
          Number(appliedFilters.rating);

      const matchesCategory =
        !appliedFilters.category ||
        movie.category === appliedFilters.category;

      return (
        matchesGenre &&
        matchesYear &&
        matchesRating &&
        matchesCategory
      );
    })
    .sort((a, b) => {
      switch (appliedFilters.sort) {
        case "rating":
          return (
            Number(b.rating || 0) -
            Number(a.rating || 0)
          );

        case "name":
          return a.title.localeCompare(
            b.title,
            "ru"
          );

        case "old":
          return (
            (a.releaseDate || `${a.year || "0000"}-01-01`)
              .localeCompare(
                b.releaseDate || `${b.year || "0000"}-01-01`
              )
          );

        default:
          return (
            (b.releaseDate || `${b.year || "0000"}-01-01`)
              .localeCompare(
                a.releaseDate || `${a.year || "0000"}-01-01`
              )
          );
      }
    });

  // PAGINATION

  const totalPages = Math.max(
    1,
    Math.ceil(filteredMovies.length / PAGE_SIZE)
  );

  const currentPage = Math.min(page, totalPages);

  const visibleMovies = filteredMovies.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  function changePage(value: number) {
    setPage(value);

    document
      .getElementById("movie-catalog")
      ?.scrollIntoView({
        behavior: "smooth"
      });
  }

  function applyFilters() {
    setAppliedFilters({ ...filters });
    setPage(1);
  }

  function resetFilters() {
    setGenre(0);
    setFilters(initialFilters);
    setAppliedFilters(initialFilters);
    setPage(1);
  }

  const selectClass =
    "w-full rounded-xl border border-white/10 bg-[#191b2e] px-4 py-3 text-sm text-white outline-none transition focus:border-amber-400";

  return (
    <main className="min-h-screen bg-[#16172a] text-white">

      <Header />

      <section
        id="movie-catalog"
        className="mx-auto min-h-[80vh] max-w-7xl scroll-mt-24 px-6 py-12"
      >

        {/* TITLE */}

        <div className="mb-8">

          <p className="mb-3 text-xs font-bold tracking-[5px] text-amber-400">
            CINEPASS COLLECTION
          </p>

          <h1 className="text-5xl font-black md:text-6xl">
            Фильмы
          </h1>

          <p className="mt-4 text-gray-400">
            {loading
              ? "Загрузка каталога..."
              : `Найдено фильмов: ${filteredMovies.length}`}
          </p>

        </div>

        {/* GENRES */}

        <div className="mb-6 flex gap-2 overflow-x-auto pb-3">

          {genres.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setGenre(item.id);
                setPage(1);
              }}
              className={`shrink-0 rounded-full px-5 py-3 text-sm font-semibold transition ${
                genre === item.id
                  ? "bg-amber-400 text-black shadow-lg shadow-amber-400/10"
                  : "bg-[#262941] text-gray-300 hover:bg-amber-400/10 hover:text-amber-400"
              }`}
            >
              {item.name}
            </button>
          ))}

        </div>

        {/* FILTER PANEL */}

        <div className="mb-10 rounded-3xl border border-white/10 bg-[#1e2035] p-5">

          <div className="mb-5 flex items-center justify-between">

            <h2 className="flex items-center gap-2 font-bold">

              <SlidersHorizontal
                size={19}
                className="text-amber-400"
              />

              Фильтры

            </h2>

            <button
              onClick={resetFilters}
              className="flex items-center gap-2 text-xs text-gray-400 hover:text-amber-400"
            >
              <RotateCcw size={15} />
              Сбросить
            </button>

          </div>

          <div className="grid items-end gap-4 sm:grid-cols-2 xl:grid-cols-[1fr_1fr_1fr_1.2fr_auto]">

            {/* YEAR */}

            <div>

              <label
                htmlFor="year"
                className="mb-2 block text-xs text-gray-400"
              >
                Год выпуска
              </label>

              <select
                id="year"
                value={filters.year}
                onChange={(e) =>
                  setFilters({
                    ...filters,
                    year: e.target.value
                  })
                }
                className={selectClass}
              >
                <option value="">Любой</option>

                {years.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}

              </select>
            </div>

            {/* CATEGORY */}

            <div>

              <label
                htmlFor="category"
                className="mb-2 block text-xs text-gray-400"
              >
                Категория
              </label>

              <select
                id="category"
                value={filters.category}
                onChange={(e) =>
                  setFilters({
                    ...filters,
                    category: e.target.value
                  })
                }
                className={selectClass}
              >
                <option value="">Любая</option>
                <option value="movie">Фильм</option>
                <option value="cartoon">
                  Мультфильм
                </option>
              </select>

            </div>

            {/* RATING */}

            <div>

              <label
                htmlFor="rating"
                className="mb-2 block text-xs text-gray-400"
              >
                Рейтинг
              </label>

              <select
                id="rating"
                value={filters.rating}
                onChange={(e) =>
                  setFilters({
                    ...filters,
                    rating: e.target.value
                  })
                }
                className={selectClass}
              >
                <option value="">Любой</option>
                <option value="6">От 6.0</option>
                <option value="7">От 7.0</option>
                <option value="8">От 8.0</option>
                <option value="9">От 9.0</option>
              </select>

            </div>

            {/* SORT */}

            <div>

              <label
                htmlFor="sort"
                className="mb-2 block text-xs text-gray-400"
              >
                Сортировка
              </label>

              <select
                id="sort"
                value={filters.sort}
                onChange={(e) =>
                  setFilters({
                    ...filters,
                    sort: e.target.value
                  })
                }
                className={selectClass}
              >
                <option value="new">
                  Сначала новые
                </option>

                <option value="old">
                  Сначала старые
                </option>

                <option value="rating">
                  По рейтингу
                </option>

                <option value="name">
                  По названию
                </option>
              </select>

            </div>

            <button
              onClick={applyFilters}
              className="rounded-full bg-amber-400 px-8 py-3 font-bold text-black transition hover:bg-amber-300"
            >
              Показать
            </button>

          </div>
        </div>

        {/* LOADING */}

        {loading && (
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-6">

            {Array.from({ length: 12 }, (_, i) => (
              <div key={i} className="animate-pulse">

                <div className="aspect-[2/3] rounded-2xl bg-white/5" />

                <div className="mt-4 h-4 w-4/5 rounded bg-white/5" />

                <div className="mt-3 h-3 w-1/2 rounded bg-white/5" />

              </div>
            ))}

          </div>
        )}

        {/* ERROR */}

        {error && (
          <p className="mb-8 rounded-xl bg-red-500/10 p-5 text-center text-red-400">
            {error}
          </p>
        )}

        {/* MOVIE CARDS */}

        {!loading && (
          <div className="grid grid-cols-2 gap-x-5 gap-y-9 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">

            {visibleMovies.map((movie) => {
              const movieGenres = genres
                .filter((item) =>
                  movie.genreIds?.includes(item.id)
                )
                .map((item) => item.name)
                .slice(0, 2);

              return (
                <Link
                  key={movie.id}
                  href={`/movies/${movie.id}`}
                  className="group min-w-0"
                >

                  {/* POSTER */}

                  <div className="relative aspect-[2/3] overflow-hidden rounded-2xl border border-white/5 bg-[#262941] transition duration-300 group-hover:-translate-y-1 group-hover:border-amber-400/50 group-hover:shadow-2xl">

                    {movie.poster ? (
                      <img
                        src={movie.poster}
                        alt={movie.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <Film
                          size={45}
                          className="text-gray-500"
                        />
                      </div>
                    )}

                    {/* RATING */}

                    <div className="absolute right-2 top-2 flex items-center gap-1 rounded-full bg-black/70 px-3 py-2 text-xs font-bold backdrop-blur-md">

                      <Star
                        size={13}
                        className="fill-amber-400 text-amber-400"
                      />

                      {Number(movie.rating || 0).toFixed(1)}

                    </div>

                    {/* HOVER */}

                    <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition group-hover:opacity-100">

                      <span className="rounded-full bg-amber-400 px-5 py-3 text-sm font-bold text-black">
                        Подробнее
                      </span>

                    </div>

                    {/* RELEASE DATE */}

                    {movie.releaseDate && (
                      <span className="absolute bottom-2 left-2 rounded-full bg-amber-400 px-3 py-2 text-xs font-bold text-black">
                        {formatDate(movie.releaseDate)}
                      </span>
                    )}

                  </div>

                  {/* MOVIE INFORMATION */}

                  <h3 className="mt-3 line-clamp-2 text-sm font-bold leading-relaxed transition group-hover:text-amber-400">
                    {movie.title}
                  </h3>

                  <p className="mt-2 text-xs leading-relaxed text-gray-400">
                    {movieGenres.length
                      ? movieGenres.join(" · ")
                      : movie.category === "cartoon"
                      ? "Мультфильм"
                      : "Фильм"}
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    {movie.year}
                  </p>

                </Link>
              );
            })}

          </div>
        )}

        {/* EMPTY */}

        {!loading && !visibleMovies.length && (
          <div className="rounded-3xl border border-white/10 bg-[#1e2035] py-20 text-center">

            <Film
              size={55}
              className="mx-auto text-gray-500"
            />

            <h2 className="mt-5 text-2xl font-bold">
              Фильмы не найдены
            </h2>

            <p className="mt-3 text-gray-400">
              Попробуйте изменить фильтры
            </p>

            <button
              onClick={resetFilters}
              className="mt-6 rounded-full bg-amber-400 px-6 py-3 font-bold text-black"
            >
              Сбросить фильтры
            </button>

          </div>
        )}

        {/* PAGINATION */}

        {!loading && totalPages > 1 && (
          <div className="mt-14 flex flex-wrap items-center justify-center gap-3">

            <button
              disabled={currentPage === 1}
              onClick={() =>
                changePage(currentPage - 1)
              }
              className="rounded-xl border border-white/10 bg-[#1e2035] p-3 hover:border-amber-400 disabled:opacity-30"
            >
              <ChevronLeft size={20} />
            </button>

            {Array.from(
              { length: totalPages },
              (_, i) => i + 1
            ).map((number) => (
              <button
                key={number}
                onClick={() => changePage(number)}
                aria-current={
                  currentPage === number
                    ? "page"
                    : undefined
                }
                className={`h-11 w-11 rounded-xl font-bold transition ${
                  currentPage === number
                    ? "bg-amber-400 text-black"
                    : "border border-white/10 bg-[#1e2035] hover:border-amber-400"
                }`}
              >
                {number}
              </button>
            ))}

            <button
              disabled={currentPage === totalPages}
              onClick={() =>
                changePage(currentPage + 1)
              }
              className="rounded-xl border border-white/10 bg-[#1e2035] p-3 hover:border-amber-400 disabled:opacity-30"
            >
              <ChevronRight size={20} />
            </button>

          </div>
        )}

      </section>

      <Footer />

    </main>
  );
}