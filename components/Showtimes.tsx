"use client";

import { useEffect, useState } from "react";
import { Ticket, MapPin } from "lucide-react";
import Link from "next/link";
import Hall3D from "./Hall3D";

interface Showtime {
  id: number;
  movieId: number;
  cinemaId: number;
  hall: number;
  time: string;
  price: number;
  bookedSeats: string[];
  layout: {
    rows: string[];
    columns: number;
  } | null;
}

interface Cinema {
  id: number;
  name: string;
  address: string;
}

export default function Showtimes({
  movieId
}: {
  movieId: number;
}) {
  const [showtimes, setShowtimes] = useState<Showtime[]>([]);
  const [cinemas, setCinemas] = useState<Cinema[]>([]);
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState(false);

  const session = showtimes.find(
    (e) => e.id === sessionId
  );

  async function getData() {
    try {
      const [sessionsRes, cinemasRes] = await Promise.all([
        fetch(
          `http://localhost:3010/showtimes?movieId=${movieId}`,
          { cache: "no-store" }
        ),
        fetch("http://localhost:3010/cinemas")
      ]);

      if (!sessionsRes.ok || !cinemasRes.ok) {
        throw new Error("Failed to load");
      }

      setShowtimes(await sessionsRes.json());
      setCinemas(await cinemasRes.json());

    } catch (error) {
      console.log(error);
      setSuccess(false);
      setMessage("Не удалось загрузить сеансы");

    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setSessionId(null);
    setSelected([]);
    setMessage("");
    setSuccess(false);
    setLoading(true);
    getData();
  }, [movieId]);

  function selectSeat(seat: string) {
    setSuccess(false);
    setMessage("");

    setSelected((prev) =>
      prev.includes(seat)
        ? prev.filter((e) => e !== seat)
        : [...prev, seat]
    );
  }

  async function bookTicket() {
    if (!session || !selected.length || busy) return;

    setBusy(true);
    setMessage("");
    setSuccess(false);

    try {
      const res = await fetch(
        "http://localhost:3010/bookings",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            showtimeId: session.id,
            seats: selected
          })
        }
      );

      const booking = await res.json();

      if (!res.ok) {
        setMessage(
          res.status === 409
            ? "Это место уже занято"
            : "Не удалось забронировать места"
        );

        setSelected([]);
        await getData();
        return;
      }

      setSuccess(true);

      try {
        const tickets = JSON.parse(
          localStorage.getItem("cinepassTickets") || "[]"
        );

        localStorage.setItem(
          "cinepassTickets",
          JSON.stringify([...tickets, booking.id])
        );

        setMessage("Билеты успешно забронированы!");

      } catch {
        setMessage(
          `Бронь создана. Код билета: ${booking.id}`
        );
      }

      setSelected([]);
      await getData();

    } catch (error) {
      console.log(error);
      setMessage("Ошибка бронирования");

    } finally {
      setBusy(false);
    }
  }

  return (
    <section
      id="sessions"
      className="mx-auto max-w-7xl scroll-mt-24 px-6 py-16"
    >
      <div className="mb-10">
        <p className="mb-3 text-sm font-bold uppercase tracking-[5px] text-amber-400">
          CINEPASS
        </p>

        <h2 className="text-4xl font-black">
          Расписание сеансов
        </h2>

        <p className="mt-3 text-gray-400">
          Выберите кинотеатр и удобное время
        </p>

        <p className="mt-2 text-xs text-gray-500">
          Демонстрационное расписание
        </p>
      </div>

      {loading && (
        <p className="py-10 text-center text-gray-400">
          Загрузка сеансов...
        </p>
      )}

      {!loading && !showtimes.length && (
        <p className="text-gray-400">
          Расписание пока не добавлено
        </p>
      )}

      {cinemas.map((cinema) => {
        const sessions = showtimes.filter(
          (e) => e.cinemaId === cinema.id
        );

        if (!sessions.length) return null;

        return (
          <div
            key={cinema.id}
            className="mb-5 rounded-3xl border border-white/10 bg-[#1e2035] p-6 transition hover:border-amber-400/30"
          >
            <h3 className="text-2xl font-bold">
              {cinema.name}
            </h3>

            <p className="mt-2 flex items-center gap-2 text-gray-400">
              <MapPin
                size={17}
                className="text-amber-400"
              />

              {cinema.address}
            </p>

            <div className="mt-6 flex flex-wrap gap-4">
              {sessions.map((e) => (
                <button
                  key={e.id}
                  disabled={busy}
                  onClick={() => {
                    setSessionId(e.id);
                    setSelected([]);
                    setMessage("");
                    setSuccess(false);
                  }}
                  className={`rounded-2xl border px-6 py-4 text-left transition ${
                    sessionId === e.id
                      ? "border-amber-400 bg-amber-400 text-black shadow-lg shadow-amber-400/20"
                      : "border-white/20 hover:border-amber-400"
                  }`}
                >
                  <h4 className="text-2xl font-black">
                    {e.time}
                  </h4>

                  <p className="mt-1 text-sm">
                    {e.price} TJS
                  </p>

                  <p className="text-xs opacity-70">
                    Зал {e.hall}
                  </p>

                  {e.layout && (
                    <p className="mt-2 text-xs">
                      {e.layout.rows.length *
                        e.layout.columns -
                        e.bookedSeats.length}{" "}
                      свободных мест
                    </p>
                  )}
                </button>
              ))}
            </div>
          </div>
        );
      })}

      {session && (
        <div className="mt-12 rounded-3xl border border-white/10 bg-[#111321] p-6 md:p-10">

          <h2 className="text-center text-3xl font-black">
            Выберите места
          </h2>

          <p className="mb-8 mt-3 text-center text-gray-400">
            {
              cinemas.find(
                (e) => e.id === session.cinemaId
              )?.name
            }

            {" · "}Зал {session.hall}
            {" · "}{session.time}
          </p>

          {session.layout ? (
            <Hall3D
              rows={session.layout.rows}
              columns={session.layout.columns}
              bookedSeats={session.bookedSeats}
              selected={selected}
              onSelect={selectSeat}
              busy={busy}
            />
          ) : (
            <p className="text-center text-red-400">
              Схема зала недоступна
            </p>
          )}

          <div className="mt-10 flex flex-wrap justify-center gap-6 text-sm">
            <span>🔵 Свободно</span>
            <span>🟡 Выбрано</span>
            <span>⚫ Занято</span>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-5 border-t border-white/10 pt-6">

            <div>
              <p className="text-gray-400">
                Выбранные места
              </p>

              <p className="mt-2 font-bold">
                {selected.join(", ") || "—"}
              </p>

              <h3 className="mt-3 text-4xl font-black text-amber-400">
                {selected.length * session.price} TJS
              </h3>
            </div>

            <button
              disabled={
                !session.layout ||
                !selected.length ||
                busy
              }
              onClick={bookTicket}
              className="flex items-center gap-3 rounded-full bg-amber-400 px-8 py-4 font-bold text-black transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Ticket size={22} />

              {busy
                ? "Бронирование..."
                : "Забронировать"}
            </button>
          </div>
        </div>
      )}

      {message && (
        <div
          className={`mt-8 rounded-2xl border p-6 text-center ${
            success
              ? "border-green-500/30 bg-green-500/10"
              : "border-red-500/30 bg-red-500/10"
          }`}
        >
          <p
            className={`font-bold ${
              success
                ? "text-green-400"
                : "text-red-400"
            }`}
          >
            {message}
          </p>

          {success && (
            <Link
              href="/tickets"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-amber-400 px-6 py-3 font-bold text-black"
            >
              <Ticket size={20} />
              Мои билеты
            </Link>
          )}
        </div>
      )}
    </section>
  );
}