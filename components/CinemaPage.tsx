"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import dynamic from "next/dynamic";
import Link from "next/link";

import {
  MapPin,
  Box,
  Ticket,
  ArrowLeft,
  Armchair,
  Film
} from "lucide-react";

import Header from "./Header";
import Footer from "./Footer";

import type { Hall } from "./CinemaTour";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:3010";

const CinemaTour = dynamic(
  () => import("./CinemaTour"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[70vh] items-center justify-center">
        <p className="text-amber-400">
          Загрузка 3D-модели...
        </p>
      </div>
    )
  }
);

interface Cinema {
  id: number;
  name: string;
  address: string;
  image: string | null;
}

interface Session {
  id: number;
  cinemaId: number;
  hall: number;
  time: string;
  price: number;
}

interface Movie {
  id: number;
  title: string;
  poster: string | null;
}

interface MovieSessions extends Movie {
  sessions: Session[];
}

export default function CinemaPage({
  tourOnly = false
}: {
  tourOnly?: boolean;
}) {
  const { id } = useParams<{ id: string }>();

  const [cinema, setCinema] =
    useState<Cinema | null>(null);

  const [halls, setHalls] = useState<Hall[]>([]);

  const [movies, setMovies] =
    useState<MovieSessions[]>([]);

  const [error, setError] = useState("");
  const [scheduleError, setScheduleError] = useState("");
  const [scheduleLoading, setScheduleLoading] =
    useState(!tourOnly);

  useEffect(() => {
    const controller = new AbortController();

    async function getData() {
      setCinema(null);
      setHalls([]);
      setMovies([]);
      setError("");
      setScheduleError("");
      setScheduleLoading(!tourOnly);

      try {
        const options = {
          signal: controller.signal,
          cache: "no-store" as const
        };

        const [cinemasRes, hallsRes] =
          await Promise.all([
            fetch(`${API_URL}/cinemas`, options),
            fetch(`${API_URL}/halls`, options)
          ]);

        if (!cinemasRes.ok || !hallsRes.ok) {
          throw new Error("Failed to load cinema");
        }

        const cinemas: Cinema[] =
          await cinemasRes.json();

        const allHalls: Hall[] =
          await hallsRes.json();

        const currentCinema = cinemas.find(
          (e) => e.id === Number(id)
        );

        if (!currentCinema) {
          throw new Error("Cinema not found");
        }

        if (controller.signal.aborted) return;

        setCinema(currentCinema);

        setHalls(
          allHalls.filter(
            (e) => e.cinemaId === Number(id)
          )
        );

        if (tourOnly) return;

        // GET MOVIES AND SHOWTIMES

        try {
          const moviesRes = await fetch(
            `${API_URL}/tmdb/now-playing`,
            options
          );

          if (!moviesRes.ok) {
            throw new Error("Movies unavailable");
          }

          const data: Movie[] =
            await moviesRes.json();

          const results = await Promise.all(
            data.slice(0, 5).map(async (movie) => {
              const res = await fetch(
                `${API_URL}/showtimes?movieId=${movie.id}`,
                options
              );

              if (!res.ok) {
                throw new Error("Showtimes unavailable");
              }

              const sessions: Session[] =
                await res.json();

              return {
                ...movie,
                sessions: sessions.filter(
                  (e) => e.cinemaId === Number(id)
                )
              };
            })
          );

          if (!controller.signal.aborted) {
            setMovies(
              results.filter((e) => e.sessions.length)
            );
          }

        } catch {
          if (!controller.signal.aborted) {
            setScheduleError(
              "Не удалось загрузить расписание"
            );
          }
        }

      } catch {
        if (!controller.signal.aborted) {
          setError("Не удалось загрузить кинотеатр");
        }

      } finally {
        if (!controller.signal.aborted) {
          setScheduleLoading(false);
        }
      }
    }

    getData();

    return () => controller.abort();
  }, [id, tourOnly]);

  if (error) {
    return (
      <main className="min-h-screen bg-[#16172a] text-white">
        <Header />

        <p className="py-20 text-center text-red-400">
          {error}
        </p>
      </main>
    );
  }

  if (!cinema) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#16172a]">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-white/10 border-t-amber-400" />
      </div>
    );
  }

  // 3D TOUR PAGE

  if (tourOnly) {
    return (
      <main className="min-h-screen bg-[#111321] text-white">
        <Header />

        <Link
          href={`/cinemas/${cinema.id}`}
          className="inline-flex items-center gap-2 px-6 py-4 text-gray-400 hover:text-amber-400"
        >
          <ArrowLeft size={18} />
          {cinema.name}
        </Link>

        <CinemaTour
          name={cinema.name}
          halls={halls}
        />
      </main>
    );
  }

  // CINEMA DETAILS PAGE

  return (
    <main className="min-h-screen bg-[#16172a] text-white">

      <Header />

      <section className="relative isolate overflow-hidden">

        {cinema.image && (
          <div
            className="absolute inset-0 -z-20 bg-cover bg-center opacity-25"
            style={{
              backgroundImage: `url(${cinema.image})`
            }}
          />
        )}

        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#16172a] to-transparent" />

        <div className="mx-auto max-w-7xl px-6 py-16">

          <Link
            href="/#cinemas"
            className="mb-8 flex items-center gap-2 text-gray-400 hover:text-amber-400"
          >
            <ArrowLeft size={18} />
            Кинотеатры
          </Link>

          <p className="mb-4 text-sm font-bold tracking-[5px] text-amber-400">
            CINEPASS CINEMA
          </p>

          <h1 className="text-5xl font-black md:text-7xl">
            {cinema.name}
          </h1>

          <p className="mt-5 flex items-center gap-3 text-gray-400">
            <MapPin size={20} />
            {cinema.address}
          </p>

          <div className="mt-6 flex flex-wrap gap-3">

            <span className="rounded-full border border-white/15 px-4 py-2 text-sm">
              {halls.length} зала (демо)
            </span>

            <span className="rounded-full border border-white/15 px-4 py-2 text-sm">
              3D-тур
            </span>

          </div>

          <div className="mt-8 flex flex-wrap gap-4">

            <Link
              href={`/cinemas/${cinema.id}/tour`}
              className="flex items-center gap-3 rounded-full bg-amber-400 px-8 py-4 font-bold text-black"
            >
              <Box size={21} />
              3D-тур
            </Link>

            <a
              href="#schedule"
              className="flex items-center gap-3 rounded-full border border-white/20 px-8 py-4 font-bold"
            >
              <Ticket size={21} />
              Выбрать сеанс
            </a>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-6 pb-16 lg:grid-cols-[1fr_330px]">

        {/* MAIN CONTENT */}

        <div>

          <h2 className="text-3xl font-black">
            О кинотеатре
          </h2>

          <p className="mt-4 leading-relaxed text-gray-400">
            Познакомьтесь с кинотеатром {cinema.name},
            посетите виртуальный 3D-тур, выберите зал
            и забронируйте места на понравившийся фильм.
          </p>

          <h2 className="mb-6 mt-10 text-3xl font-black">
            Кинозалы
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">

            {halls.map((hall) => (
              <Link
                key={hall.hall}
                href={`/cinemas/${cinema.id}/tour`}
                className="rounded-2xl border border-white/10 bg-[#1e2035] p-6 transition hover:border-amber-400/50"
              >
                <Armchair
                  size={30}
                  className="mb-4 text-amber-400"
                />

                <h3 className="text-xl font-bold">
                  Зал {hall.hall}
                </h3>

                <p className="mt-2 text-gray-400">
                  {hall.rows.length * hall.columns} мест (демо)
                </p>
              </Link>
            ))}

          </div>

          {/* SHOWTIMES */}

          <h2
            id="schedule"
            className="mb-6 mt-12 scroll-mt-24 text-3xl font-black"
          >
            Ближайшие сеансы
          </h2>

          <p className="mb-6 text-sm text-gray-500">
            Демонстрационное расписание
          </p>

          {scheduleLoading && (
            <p className="text-gray-400">
              Загрузка сеансов...
            </p>
          )}

          {scheduleError && (
            <p className="text-red-400">
              {scheduleError}
            </p>
          )}

          {!scheduleLoading &&
            !scheduleError &&
            !movies.length && (
              <p className="text-gray-400">
                Нет доступных сеансов
              </p>
          )}

          <div className="space-y-5">

            {movies.map((movie) => (
              <article
                key={movie.id}
                className="overflow-hidden rounded-3xl border border-white/10 bg-[#1e2035]"
              >
                <div className="flex items-center gap-4 p-5">

                  {movie.poster ? (
                    <img
                      src={movie.poster}
                      alt={movie.title}
                      className="h-20 w-14 rounded-lg object-cover"
                    />
                  ) : (
                    <Film size={30} />
                  )}

                  <h3 className="text-lg font-bold">
                    {movie.title}
                  </h3>
                </div>

                {movie.sessions.map((session) => (
                  <div
                    key={session.id}
                    className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 p-5"
                  >
                    <h4 className="text-2xl font-black">
                      {session.time}
                    </h4>

                    <span className="text-sm text-gray-400">
                      Зал {session.hall}
                    </span>

                    <span className="font-bold text-amber-400">
                      {session.price} TJS
                    </span>

                    <Link
                      href={`/movies/${movie.id}#sessions`}
                      className="rounded-full bg-amber-400 px-5 py-3 text-sm font-bold text-black"
                    >
                      Выбрать места
                    </Link>
                  </div>
                ))}
              </article>
            ))}

          </div>
        </div>

        {/* SIDEBAR */}

        <aside className="space-y-5">

          <div className="rounded-3xl border border-white/10 bg-[#1e2035] p-6">

            <h3 className="mb-5 text-xl font-bold">
              Информация
            </h3>

            <p className="flex items-start gap-3 text-gray-300">
              <MapPin
                size={20}
                className="shrink-0 text-amber-400"
              />

              {cinema.address}
            </p>

            <p className="mt-5 flex items-center gap-3">
              <Armchair
                size={20}
                className="text-amber-400"
              />

              {halls.length} зала в демо
            </p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-[#1e2035] p-6">

            <Box
              size={36}
              className="mb-5 text-amber-400"
            />

            <h3 className="text-2xl font-black">
              Виртуальный 3D-тур
            </h3>

            <p className="mt-4 leading-relaxed text-gray-400">
              Осмотрите здание, посетите холл
              и загляните в кинозалы.
            </p>

            <Link
              href={`/cinemas/${cinema.id}/tour`}
              className="mt-6 block rounded-xl bg-amber-400 py-4 text-center font-bold text-black"
            >
              Открыть 3D-тур
            </Link>

            <p className="mt-4 text-xs text-gray-500">
              Модель условная. Реальная планировка
              кинотеатра может отличаться.
            </p>

          </div>
        </aside>
      </section>

      <Footer />

    </main>
  );
}