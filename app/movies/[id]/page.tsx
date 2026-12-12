"use client";

import { useParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import {
  Star,
  Clock,
  Calendar,
  Play,
  ArrowLeft,
  Ticket
} from "lucide-react";

import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Showtimes from "@/components/Showtimes";

interface MovieDetails {
  id: number;
  title: string;
  description: string;
  poster: string | null;
  backdrop: string | null;
  rating: number;
  year: string;
  duration: number;
  genres: string[];
  trailer: string | null;
}

function MoviePage() {
  const { id } = useParams();

  const [movie, setMovie] = useState<MovieDetails | null>(null);
  const [error, setError] = useState("");

  async function getMovie() {
    try {
      const res = await fetch(
        `http://localhost:3010/tmdb/movies/${id}`
      );

      if (!res.ok) {
        throw new Error("Movie not found");
      }

      const data = await res.json();
      setMovie(data);
    } catch (error) {
      console.log(error);
      setError("Не удалось загрузить фильм");
    }
  }

  useEffect(() => {
    getMovie();
  }, [id]);

  return (
    <main className="min-h-screen bg-[#16172a] text-white">
      <Header />

      {error && (
        <p className="py-20 text-center text-red-400">
          {error}
        </p>
      )}

      {!movie && !error && (
        <div className="flex h-[60vh] items-center justify-center">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-white/10 border-t-amber-400" />
        </div>
      )}

      {movie && (
        <>
          <section className="relative isolate overflow-hidden">

            {/* Background */}

            <div
              className="absolute inset-0 -z-20 bg-cover bg-center opacity-30 blur-xl"
              style={{
                backgroundImage: `url(${movie.backdrop || movie.poster || ""})`
              }}
            />

            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#16172a] via-[#16172a]/60 to-[#16172a]/30" />

            <div className="mx-auto max-w-7xl px-6 py-12">

              <Link
                href="/"
                className="mb-10 flex items-center gap-2 text-gray-400 hover:text-amber-400"
              >
                <ArrowLeft size={20} />
                На главную
              </Link>

              <div className="grid items-center gap-12 md:grid-cols-[300px_1fr]">

                {/* Poster */}

                {movie.poster && (
                  <img
                    src={movie.poster}
                    alt={movie.title}
                    className="w-full rounded-3xl shadow-2xl"
                  />
                )}

                {/* Information */}

                <div>
                  <p className="mb-4 uppercase tracking-widest text-amber-400">
                    CinePass / Фильм
                  </p>

                  <h1 className="text-4xl font-black md:text-6xl">
                    {movie.title}
                  </h1>

                  <div className="mt-6 flex flex-wrap gap-5 text-gray-300">

                    <span className="flex items-center gap-2">
                      <Star
                        className="fill-amber-400 text-amber-400"
                        size={20}
                      />
                      {movie.rating.toFixed(1)}
                    </span>

                    <span className="flex items-center gap-2">
                      <Calendar size={20} />
                      {movie.year}
                    </span>

                    <span className="flex items-center gap-2">
                      <Clock size={20} />
                      {movie.duration} мин
                    </span>

                  </div>

                  <div className="mt-6 flex flex-wrap gap-3">
                    {movie.genres.map((genre) => (
                      <span
                        key={genre}
                        className="rounded-full border border-white/15 px-4 py-2 text-sm"
                      >
                        {genre}
                      </span>
                    ))}
                  </div>

                  <p className="mt-8 max-w-3xl text-lg leading-relaxed text-gray-300">
                    {movie.description}
                  </p>

                  <div className="mt-8 flex flex-wrap gap-4">

                    <a
                      href="#sessions"
                      className="flex items-center gap-2 rounded-full bg-amber-400 px-7 py-4 font-bold text-black"
                    >
                      <Ticket size={20} />
                      Выбрать сеанс
                    </a>

                    {movie.trailer && (
                      <a
                        href={`https://www.youtube.com/watch?v=${movie.trailer}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 rounded-full border border-white/20 px-7 py-4"
                      >
                        <Play size={20} />
                        Смотреть трейлер
                      </a>
                    )}

                  </div>
                </div>
              </div>
            </div>
          </section>

          <Showtimes movieId={movie.id} />
        </>
      )}

      <Footer />
    </main>
  );
}

export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#16172a]">
          <div className="text-center">
            <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-white/10 border-t-amber-400" />

            <p className="mt-5 text-gray-400">
              Загрузка фильма...
            </p>
          </div>
        </div>
      }
    >
      <MoviePage />
    </Suspense>
  );
}