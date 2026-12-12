"use client";

import { Movie } from "@/types/movie";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination, Navigation, EffectFade } from "swiper/modules";
import { Ticket, Info, Star } from "lucide-react";
import Link from "next/link";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";
import "swiper/css/effect-fade";

export default function HeroSlider({ movies }: { movies: Movie[] }) {
  return (
    <Swiper
      modules={[Autoplay, Pagination, Navigation, EffectFade]}
      effect="fade"
      autoplay={{
        delay: 6000,
        disableOnInteraction: false,
      }}
      pagination={{ clickable: true }}
      navigation
      loop={movies.length > 1}
      className="hero-swiper"
    >
      {movies.slice(0, 6).map((movie) => (
        <SwiperSlide key={movie.id}>
          <section className="relative isolate min-h-[650px] overflow-hidden">

        
            <div
              className="absolute inset-0 -z-20 scale-110 bg-cover bg-center opacity-25 blur-2xl"
              style={{
                backgroundImage: `url(${movie.backdrop || movie.poster})`,
              }}
            />

            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#10111f] via-[#10111f]/80 to-transparent" />

            <div className="mx-auto grid min-h-[650px] max-w-7xl items-center gap-12 px-8 py-16 lg:grid-cols-[1.5fr_1fr]">

              {/* Left side */}
              <div>
                <div className="mb-6 flex items-center gap-3 text-amber-400">
                  <span className="h-[2px] w-8 bg-amber-400" />
                  Популярные фильмы
                </div>

                <h1 className="max-w-3xl text-5xl font-black leading-tight md:text-7xl">
                  {movie.title}
                </h1>

                <div className="mt-6 flex flex-wrap items-center gap-3 text-sm">
                  <span className="rounded-full border border-white/15 px-4 py-2">
                    {movie.category === "cartoon"
                      ? "Мультфильм"
                      : "Фильм"}
                  </span>

                  <span className="rounded-full border border-white/15 px-4 py-2">
                    {movie.year}
                  </span>

                  <span className="flex items-center gap-2 rounded-full border border-white/15 px-4 py-2">
                    <Star
                      size={15}
                      className="fill-amber-400 text-amber-400"
                    />
                    {movie.rating.toFixed(1)}
                  </span>
                </div>

                <p className="mt-6 line-clamp-3 max-w-xl text-lg leading-relaxed text-gray-300">
                  {movie.description}
                </p>

                <div className="mt-8 flex flex-wrap gap-4">
                 <Link
  href={`/movies/${movie.id}#sessions`}
  className="flex items-center gap-2 rounded-full bg-amber-400 px-7 py-4 font-bold text-black transition hover:bg-amber-300"
>
  <Ticket size={20} />
  Выбрать сеанс
</Link>

                 <Link
  href={`/movies/${movie.id}`}
  className="flex items-center gap-2 rounded-full border border-white/20 px-7 py-4 transition hover:bg-white/10"
>
  <Info size={20} />
  Подробнее
</Link>
                </div>
              </div>

              {/* Right side */}
              <div className="hidden justify-center lg:flex">
                <img
                  src={movie.poster || "/placeholder.jpg"}
                  alt={movie.title}
                  className="aspect-[2/3] w-[340px] rotate-3 rounded-3xl border border-white/15 object-cover shadow-2xl transition duration-700 hover:rotate-0"
                />
              </div>

            </div>
          </section>
        </SwiperSlide>
      ))}
    </Swiper>
  );
}