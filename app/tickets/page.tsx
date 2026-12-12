"use client";

import { useEffect, useState } from "react";
import {
  Ticket,
  MapPin,
  Clock,
  Armchair,
  ArrowLeft,
  Calendar,
  CheckCircle
} from "lucide-react";

import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

interface Booking {
  id: string;
  movieId: number;
  cinemaId: number;
  showtimeId: number;
  hall: number;
  time: string;
  seats: string[];
  total: number;
  createdAt: string;
  movieTitle: string;
  poster: string | null;
  cinemaName: string;
}

interface Cinema {
  id: number;
  name: string;
}

export default function Page() {
  const [tickets, setTickets] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function getTickets() {
    try {
      const ids: string[] = JSON.parse(
        localStorage.getItem("cinepassTickets") || "[]"
      );

      if (!ids.length) {
        setTickets([]);
        return;
      }

      const cinemasRes = await fetch(
        "http://localhost:3010/cinemas"
      );

      if (!cinemasRes.ok) {
        throw new Error("Failed to load cinemas");
      }

      const cinemas: Cinema[] = await cinemasRes.json();

      const results = await Promise.all(
        ids.map(async (id): Promise<Booking | null> => {
          const res = await fetch(
            `http://localhost:3010/bookings/${id}`,
            { cache: "no-store" }
          );

          if (res.status === 404) return null;

          if (!res.ok) {
            throw new Error("Failed to load ticket");
          }

          const ticket = await res.json();

          let movieTitle = `Фильм #${ticket.movieId}`;
          let poster = null;

          try {
            const movieRes = await fetch(
              `http://localhost:3010/tmdb/movies/${ticket.movieId}`
            );

            if (movieRes.ok) {
              const movie = await movieRes.json();

              movieTitle = movie.title;
              poster = movie.poster;
            }
          } catch {
            console.log("Movie information unavailable");
          }

          return {
            ...ticket,
            movieTitle,
            poster,
            cinemaName:
              cinemas.find(
                (e) => e.id === ticket.cinemaId
              )?.name || "Кинотеатр"
          };
        })
      );

      setTickets(
        results
          .filter((e): e is Booking => e !== null)
          .reverse()
      );

    } catch (error) {
      console.log(error);
      setError("Не удалось загрузить билеты");

    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    getTickets();
  }, []);

  const totalSeats = tickets.reduce(
    (sum, e) => sum + e.seats.length,
    0
  );

  const totalPrice = tickets.reduce(
    (sum, e) => sum + e.total,
    0
  );

  return (
    <main className="min-h-screen bg-[#16172a] text-white">
      <Header />

      <section className="mx-auto min-h-[80vh] max-w-7xl px-6 py-12">

        <Link
          href="/"
          className="mb-10 flex items-center gap-2 text-gray-400 transition hover:text-amber-400"
        >
          <ArrowLeft size={20} />
          На главную
        </Link>

        {/* TITLE */}

        <div className="mb-10">
          <p className="mb-3 text-sm font-bold uppercase tracking-[5px] text-amber-400">
            CINEPASS
          </p>

          <h1 className="flex items-center gap-4 text-4xl font-black md:text-5xl">
            <Ticket
              size={40}
              className="text-amber-400"
            />
            Мои билеты
          </h1>

          <p className="mt-4 text-gray-400">
            Все ваши бронирования в одном месте
          </p>
        </div>

        {/* STATISTICS */}

        <div className="mb-12 grid gap-4 md:grid-cols-3">

          <div className="rounded-3xl border border-white/10 bg-[#1e2035] p-6">
            <Ticket className="mb-4 text-amber-400" />

            <h2 className="text-4xl font-black">
              {tickets.length}
            </h2>

            <p className="mt-2 text-gray-400">
              Бронирования
            </p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-[#1e2035] p-6">
            <Armchair className="mb-4 text-amber-400" />

            <h2 className="text-4xl font-black">
              {totalSeats}
            </h2>

            <p className="mt-2 text-gray-400">
              Забронировано мест
            </p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-[#1e2035] p-6">
            <p className="mb-4 font-bold text-amber-400">
              TJS
            </p>

            <h2 className="text-4xl font-black">
              {totalPrice}
            </h2>

            <p className="mt-2 text-gray-400">
              Сумма бронирований
            </p>
          </div>

        </div>

        {/* LOADING */}

        {loading && (
          <div className="flex justify-center py-20">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-white/10 border-t-amber-400" />
          </div>
        )}

        {/* ERROR */}

        {error && (
          <p className="rounded-2xl border border-red-500/20 bg-red-500/10 p-6 text-center text-red-400">
            {error}
          </p>
        )}

        {/* EMPTY */}

        {!loading && !error && !tickets.length && (
          <div className="rounded-3xl border border-white/10 bg-[#1e2035] px-6 py-20 text-center">

            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-amber-400/10">
              <Ticket
                size={45}
                className="text-amber-400"
              />
            </div>

            <h2 className="mt-7 text-3xl font-bold">
              У вас пока нет билетов
            </h2>

            <p className="mt-3 text-gray-400">
              Выберите любимый фильм и забронируйте места
            </p>

            <Link
              href="/#movies"
              className="mt-8 inline-flex items-center gap-3 rounded-full bg-amber-400 px-8 py-4 font-bold text-black transition hover:bg-amber-300"
            >
              <Ticket size={20} />
              Выбрать фильм
            </Link>

          </div>
        )}

        {/* TICKETS */}

        <div className="grid gap-8 lg:grid-cols-2">

          {tickets.map((ticket) => (
            <article
              key={ticket.id}
              className="overflow-hidden rounded-3xl border border-white/10 bg-[#1e2035] transition hover:border-amber-400/40"
            >

              {/* TICKET HEADER */}

              <div className="flex items-center justify-between bg-amber-400 px-6 py-4 text-black">
                <h2 className="flex items-center gap-2 text-xl font-black tracking-widest">
                  <Ticket size={25} />
                  CINEPASS
                </h2>

                <span className="text-xs font-bold">
                  DEMO TICKET
                </span>
              </div>

              {/* MOVIE */}

              <div className="p-6">

                <div className="mb-6 flex items-center gap-2 text-sm text-green-400">
                  <CheckCircle size={17} />
                  Демо-бронирование подтверждено
                </div>

                <div className="flex flex-wrap gap-5 sm:flex-nowrap">

                  {ticket.poster && (
                    <img
                      src={ticket.poster}
                      alt={ticket.movieTitle}
                      className="h-48 w-32 rounded-2xl object-cover shadow-xl"
                    />
                  )}

                  <div className="min-w-0 flex-1">

                    <Link
                      href={`/movies/${ticket.movieId}`}
                      className="text-2xl font-black transition hover:text-amber-400"
                    >
                      {ticket.movieTitle}
                    </Link>

                    <div className="mt-5 space-y-3 text-sm text-gray-300">

                      <p className="flex items-center gap-3">
                        <MapPin
                          size={18}
                          className="text-amber-400"
                        />
                        {ticket.cinemaName}
                      </p>

                      <p className="flex items-center gap-3">
                        <Clock
                          size={18}
                          className="text-amber-400"
                        />
                        {ticket.time} · Зал {ticket.hall}
                      </p>

                      <p className="flex items-center gap-3">
                        <Armchair
                          size={18}
                          className="text-amber-400"
                        />
                        Места: {ticket.seats.join(", ")}
                      </p>

                      <p className="flex items-center gap-3">
                        <Calendar
                          size={18}
                          className="text-amber-400"
                        />
                        Бронь:{" "}
                        {new Date(
                          ticket.createdAt
                        ).toLocaleDateString("ru-RU")}
                      </p>

                    </div>
                  </div>
                </div>
              </div>

              {/* TICKET DIVIDER */}

              <div className="relative border-t-2 border-dashed border-white/15">
                <div className="absolute -left-4 -top-4 h-8 w-8 rounded-full bg-[#16172a]" />
                <div className="absolute -right-4 -top-4 h-8 w-8 rounded-full bg-[#16172a]" />
              </div>

              {/* TICKET FOOTER */}

              <div className="p-6">

                <div className="flex flex-wrap items-center justify-between gap-5">

                  <div>
                    <p className="text-sm text-gray-400">
                      Общая стоимость
                    </p>

                    <h3 className="mt-2 text-3xl font-black text-amber-400">
                      {ticket.total} TJS
                    </h3>
                  </div>

                  <div className="rounded-xl bg-white/5 px-4 py-3 text-center">
                    <p className="text-xs text-gray-400">
                      Количество мест
                    </p>

                    <p className="mt-1 text-xl font-black">
                      {ticket.seats.length}
                    </p>
                  </div>

                </div>

                <div className="mt-6 rounded-xl bg-black/20 p-4">
                  <p className="text-xs text-gray-500">
                    Номер бронирования
                  </p>

                  <p className="mt-2 break-all font-mono text-xs tracking-wider text-gray-300">
                    {ticket.id}
                  </p>
                </div>

              </div>

            </article>
          ))}

        </div>
      </section>

      <Footer />
    </main>
  );
}