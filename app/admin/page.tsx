"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import {
  ShieldCheck,
  Film,
  Plus,
  Pencil,
  Trash2,
  LogOut,
  LayoutDashboard,
  Mail,
  Lock,
  ArrowLeft
} from "lucide-react";

import Link from "next/link";

const api = "http://localhost:3010";

interface Movie {
  id: number;
  title: string;
  description: string;
  poster: string;
  year: string;
  rating: number;
  category: string;
}

const initialForm = {
  title: "",
  description: "",
  poster: "",
  year: "",
  rating: 0,
  category: "movie"
};

export default function Page() {
  const [token, setToken] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [movies, setMovies] = useState<Movie[]>([]);
  const [form, setForm] = useState(initialForm);

  const [editId, setEditId] = useState<number | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // CHECK ADMIN SESSION

  useEffect(() => {
    async function checkSession() {
      try {
        const savedToken = sessionStorage.getItem("adminToken");

        if (!savedToken) return;

        const res = await fetch(`${api}/admin/me`, {
          headers: {
            Authorization: `Bearer ${savedToken}`
          }
        });

        if (res.ok) {
          setToken(savedToken);
        } else {
          sessionStorage.removeItem("adminToken");
        }
      } catch {
        setError("Сервер недоступен");
      } finally {
        setLoading(false);
      }
    }

    checkSession();
  }, []);

  // GET MOVIES

  async function getMovies() {
    try {
      const res = await fetch(`${api}/movies`, {
        cache: "no-store"
      });

      if (!res.ok) {
        throw new Error();
      }

      const data = await res.json();

      setMovies(data);
    } catch {
      setError("Не удалось загрузить фильмы");
    }
  }

  useEffect(() => {
    if (token) {
      getMovies();
    }
  }, [token]);

  // LOGIN

  async function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setBusy(true);
    setError("");

    try {
      const res = await fetch(`${api}/admin/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email,
          password
        })
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message);
        return;
      }

      sessionStorage.setItem(
        "adminToken",
        data.token
      );

      setToken(data.token);
      setPassword("");

    } catch {
      setError("Ошибка подключения к серверу");

    } finally {
      setBusy(false);
    }
  }

  // LOGOUT

  async function handleLogout() {
    try {
      await fetch(`${api}/admin/logout`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
    } finally {
      sessionStorage.removeItem("adminToken");
      setToken("");
      setMovies([]);
      setForm(initialForm);
      setEditId(null);
      setShowForm(false);
      setError("");
    }
  }

  // ADD & EDIT

  async function handleSave(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setBusy(true);
    setError("");

    try {
      const url = editId
        ? `${api}/movies/${editId}`
        : `${api}/movies`;

      const res = await fetch(url, {
        method: editId ? "PUT" : "POST",

        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },

        body: JSON.stringify(form)
      });

      if (!res.ok) {
        throw new Error();
      }

      setForm(initialForm);
      setEditId(null);
      setShowForm(false);

      await getMovies();

    } catch {
      setError("Не удалось сохранить фильм");

    } finally {
      setBusy(false);
    }
  }

  // EDIT

  function handleEdit(movie: Movie) {
    setEditId(movie.id);

    setForm({
      title: movie.title || "",
      description: movie.description || "",
      poster: movie.poster || "",
      year: String(movie.year || ""),
      rating: Number(movie.rating || 0),
      category: movie.category || "movie"
    });

    setShowForm(true);
    setError("");
  }

  // DELETE

  async function handleDelete(id: number) {
    if (!confirm("Удалить этот фильм?")) return;

    setBusy(true);
    setError("");

    try {
      const res = await fetch(`${api}/movies/${id}`, {
        method: "DELETE",

        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (!res.ok) {
        throw new Error();
      }

      await getMovies();

    } catch {
      setError("Не удалось удалить фильм");

    } finally {
      setBusy(false);
    }
  }

  // LOADING

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#111321]">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-white/10 border-t-amber-400" />
      </main>
    );
  }

  // ADMIN LOGIN PAGE

  if (!token) {
    return (
      <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#111321] px-6 text-white">

        <div className="absolute left-0 top-0 h-96 w-96 rounded-full bg-amber-400/10 blur-[150px]" />

        <div className="relative w-full max-w-md rounded-3xl border border-white/10 bg-[#1e2035] p-8 shadow-2xl">

          <Link
            href="/"
            className="mb-8 flex items-center gap-2 text-sm text-gray-400 hover:text-amber-400"
          >
            <ArrowLeft size={18} />
            На главную
          </Link>

          <div className="mb-8 text-center">

            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-amber-400/10">
              <ShieldCheck
                size={40}
                className="text-amber-400"
              />
            </div>

            <h1 className="text-3xl font-black">
              CINE<span className="text-amber-400">PASS</span>
            </h1>

            <h2 className="mt-3 text-xl font-bold">
              Admin Panel
            </h2>

            <p className="mt-2 text-sm text-gray-400">
              Вход для администратора
            </p>
          </div>

          <form
            onSubmit={handleLogin}
            className="space-y-5"
          >

            <div>
              <label className="mb-2 block text-sm text-gray-400">
                Email
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#111321] px-4">
                <Mail
                  size={20}
                  className="text-gray-500"
                />

                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@cinepass.tj"
                  className="w-full bg-transparent py-4 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm text-gray-400">
                Пароль
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#111321] px-4">
                <Lock
                  size={20}
                  className="text-gray-500"
                />

                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Введите пароль"
                  className="w-full bg-transparent py-4 outline-none"
                />
              </div>
            </div>

            {error && (
              <p className="rounded-xl bg-red-500/10 p-3 text-sm text-red-400">
                {error}
              </p>
            )}

            <button
              disabled={busy}
              className="w-full rounded-xl bg-amber-400 py-4 font-bold text-black transition hover:bg-amber-300 disabled:opacity-50"
            >
              {busy ? "Вход..." : "Войти в систему"}
            </button>

          </form>
        </div>
      </main>
    );
  }

  // ADMIN DASHBOARD

  return (
    <main className="min-h-screen bg-[#111321] text-white md:flex">

      {/* SIDEBAR */}

      <aside className="border-r border-white/10 bg-[#191b2e] p-6 md:sticky md:top-0 md:h-screen md:w-64">

        <h1 className="text-2xl font-black">
          CINE<span className="text-amber-400">PASS</span>
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Administration
        </p>

        <nav className="mt-10 space-y-4">

          <a
            href="#dashboard"
            className="flex items-center gap-3 rounded-xl bg-amber-400/10 p-4 text-amber-400"
          >
            <LayoutDashboard size={20} />
            Dashboard
          </a>

          <a
            href="#movies"
            className="flex items-center gap-3 rounded-xl p-4 text-gray-400 hover:bg-white/5"
          >
            <Film size={20} />
            Фильмы
          </a>

          <Link
            href="/"
            className="flex items-center gap-3 rounded-xl p-4 text-gray-400 hover:bg-white/5"
          >
            <ArrowLeft size={20} />
            На сайт
          </Link>

          <button
            disabled={busy}
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl p-4 text-red-400 hover:bg-red-500/10"
          >
            <LogOut size={20} />
            Выйти
          </button>
        </nav>
      </aside>

      {/* MAIN CONTENT */}

      <section
        id="dashboard"
        className="min-w-0 flex-1 p-6 md:p-10"
      >

        <p className="text-sm font-bold uppercase tracking-widest text-amber-400">
          Admin workspace
        </p>

        <h1 className="mt-3 text-4xl font-black">
          Панель управления
        </h1>

        <p className="mt-3 text-gray-400">
          Управляйте каталогом CINEPASS
        </p>

        {/* STATISTICS */}

        <div className="mt-10 grid gap-5 sm:grid-cols-3">

          <div className="rounded-3xl border border-white/10 bg-[#1e2035] p-6">
            <Film className="mb-5 text-amber-400" />

            <h2 className="text-4xl font-black">
              {movies.length}
            </h2>

            <p className="mt-2 text-gray-400">
              Всего в каталоге
            </p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-[#1e2035] p-6">
            <Film className="mb-5 text-blue-400" />

            <h2 className="text-4xl font-black">
              {movies.filter((e) => e.category === "movie").length}
            </h2>

            <p className="mt-2 text-gray-400">
              Фильмы
            </p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-[#1e2035] p-6">
            <Film className="mb-5 text-purple-400" />

            <h2 className="text-4xl font-black">
              {movies.filter((e) => e.category === "cartoon").length}
            </h2>

            <p className="mt-2 text-gray-400">
              Мультфильмы
            </p>
          </div>
        </div>

        {/* MOVIES HEADER */}

        <div
          id="movies"
          className="mb-6 mt-12 flex flex-wrap items-center justify-between gap-4"
        >

          <h2 className="text-3xl font-black">
            Управление фильмами
          </h2>

          <button
            disabled={busy}
            onClick={() => {
              setForm(initialForm);
              setEditId(null);
              setShowForm(true);
              setError("");
            }}
            className="flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-3 font-bold text-black"
          >
            <Plus size={20} />
            Добавить фильм
          </button>
        </div>

        {error && (
          <p className="mb-6 rounded-xl bg-red-500/10 p-4 text-red-400">
            {error}
          </p>
        )}

        {/* ADD & EDIT FORM */}

        {showForm && (
          <form
            onSubmit={handleSave}
            className="mb-8 space-y-5 rounded-3xl border border-white/10 bg-[#1e2035] p-6"
          >

            <h2 className="text-2xl font-bold">
              {editId ? "Редактировать фильм" : "Новый фильм"}
            </h2>

            <input
              required
              placeholder="Название фильма"
              value={form.title}
              onChange={(e) =>
                setForm({ ...form, title: e.target.value })
              }
              className="w-full rounded-xl bg-[#111321] p-4 outline-none"
            />

            <textarea
              required
              placeholder="Описание фильма"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              className="min-h-28 w-full rounded-xl bg-[#111321] p-4 outline-none"
            />

            <input
              placeholder="Ссылка на постер"
              value={form.poster}
              onChange={(e) =>
                setForm({ ...form, poster: e.target.value })
              }
              className="w-full rounded-xl bg-[#111321] p-4 outline-none"
            />

            <div className="grid gap-4 md:grid-cols-3">

              <input
                required
                placeholder="Год выпуска"
                value={form.year}
                onChange={(e) =>
                  setForm({ ...form, year: e.target.value })
                }
                className="rounded-xl bg-[#111321] p-4 outline-none"
              />

              <input
                type="number"
                min="0"
                max="10"
                step="0.1"
                required
                placeholder="Рейтинг"
                value={form.rating}
                onChange={(e) =>
                  setForm({
                    ...form,
                    rating: Number(e.target.value)
                  })
                }
                className="rounded-xl bg-[#111321] p-4 outline-none"
              />

              <select
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value })
                }
                className="rounded-xl bg-[#111321] p-4 outline-none"
              >
                <option value="movie">Фильм</option>
                <option value="cartoon">Мультфильм</option>
              </select>

            </div>

            <div className="flex gap-3">

              <button
                disabled={busy}
                className="rounded-xl bg-amber-400 px-6 py-3 font-bold text-black disabled:opacity-50"
              >
                {busy ? "Сохранение..." : "Сохранить"}
              </button>

              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  setShowForm(false);
                  setEditId(null);
                  setForm(initialForm);
                }}
                className="rounded-xl border border-white/10 px-6 py-3"
              >
                Отмена
              </button>

            </div>
          </form>
        )}

        {/* MOVIES TABLE */}

        <div className="overflow-x-auto rounded-3xl border border-white/10 bg-[#1e2035]">

          <table className="w-full min-w-[700px] text-left">

            <thead className="bg-white/5 text-sm text-gray-400">

              <tr>
                <th className="p-5">Постер</th>
                <th className="p-5">Название</th>
                <th className="p-5">Год</th>
                <th className="p-5">Рейтинг</th>
                <th className="p-5">Категория</th>
                <th className="p-5">Действия</th>
              </tr>

            </thead>

            <tbody>
              {movies.map((movie) => (
                <tr
                  key={movie.id}
                  className="border-t border-white/5 hover:bg-white/5"
                >

                  <td className="p-5">
                    {movie.poster ? (
                      <img
                        src={movie.poster}
                        alt={movie.title}
                        className="h-20 w-14 rounded-lg object-cover"
                      />
                    ) : (
                      <Film className="text-gray-500" />
                    )}
                  </td>

                  <td className="p-5 font-bold">
                    {movie.title}
                  </td>

                  <td className="p-5 text-gray-400">
                    {movie.year}
                  </td>

                  <td className="p-5 text-amber-400">
                    ★ {movie.rating}
                  </td>

                  <td className="p-5 text-gray-400">
                    {movie.category === "cartoon"
                      ? "Мультфильм"
                      : "Фильм"}
                  </td>

                  <td className="p-5">
                    <div className="flex gap-3">

                      <button
                        disabled={busy}
                        title="Редактировать"
                        onClick={() => handleEdit(movie)}
                        className="rounded-lg bg-blue-500/10 p-3 text-blue-400 hover:bg-blue-500/20"
                      >
                        <Pencil size={18} />
                      </button>

                      <button
                        disabled={busy}
                        title="Удалить"
                        onClick={() => handleDelete(movie.id)}
                        className="rounded-lg bg-red-500/10 p-3 text-red-400 hover:bg-red-500/20"
                      >
                        <Trash2 size={18} />
                      </button>

                    </div>
                  </td>
                </tr>
              ))}

              {!movies.length && (
                <tr>
                  <td
                    colSpan={6}
                    className="py-16 text-center text-gray-400"
                  >
                    В каталоге пока нет фильмов
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}