"use client";

import { useEffect, useState } from "react";
import { Movie } from "@/types/movie";

import Header from "@/components/Header";
import HeroSlider from "@/components/HeroSlider";
import PosterMarquee from "@/components/PosterMarquee";
import PopularSlider from "@/components/PopularSlider";
import MovieSection from "@/components/MovieSection";
import GenreFilter from "@/components/GenreFilter";
import Cinemas from "@/components/Cinemas";
import Footer from "@/components/Footer";

export default function Page() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [nowPlaying, setNowPlaying] = useState<Movie[]>([]);
  const [upcoming, setUpcoming] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function getMovies() {
    try {
      const responses = await Promise.all([
        fetch("http://localhost:3010/tmdb/movies"),
        fetch("http://localhost:3010/tmdb/now-playing"),
        fetch("http://localhost:3010/tmdb/upcoming")
      ]);

      if (responses.some((res) => !res.ok)) {
        throw new Error("Failed to load movies");
      }

      const [popularData, nowData, upcomingData] =
        await Promise.all(
          responses.map((res) => res.json())
        );

      setMovies(popularData);
      setNowPlaying(nowData);
      setUpcoming(upcomingData);

    } catch (error) {
      console.log(error);
      setError("Не удалось загрузить фильмы");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    getMovies();
  }, []);

  const allMovies = Array.from(
    new Map(
      [...movies, ...nowPlaying, ...upcoming]
        .map((e) => [e.id, e])
    ).values()
  );

  return (
    <main className="min-h-screen bg-[#16172a] text-white">

      <Header />

      {loading && (
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-white/10 border-t-amber-400" />
        </div>
      )}

      {error && (
        <p className="py-20 text-center text-red-400">
          {error}
        </p>
      )}

      {movies.length > 0 && (
        <>
          <HeroSlider movies={movies} />

          <PosterMarquee movies={movies} />

          <MovieSection
            id="movies"
            title="Сейчас в кино"
            description="Актуальные фильмы по данным TMDB"
            movies={nowPlaying}
          />

          <PopularSlider movies={movies} />

          <MovieSection
            title="Новые фильмы"
            movies={nowPlaying.slice(0, 6)}
          />

          <MovieSection
            id="cartoons"
            title="Мультфильмы"
            movies={allMovies.filter(
              (e) => e.category === "cartoon"
            )}
          />

          <PosterMarquee movies={upcoming} />

          <MovieSection
            id="soon"
            title="Скоро в кино"
            description="Не пропустите будущие премьеры"
            movies={upcoming}
          />

          <GenreFilter movies={allMovies} />
        </>
      )}

      <Cinemas />

      <Footer />

    </main>
  );
}