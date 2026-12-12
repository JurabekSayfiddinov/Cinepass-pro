"use client";

import { Movie } from "@/types/movie";
import { Swiper, SwiperSlide } from "swiper/react";
import { EffectCoverflow, Navigation } from "swiper/modules";

import "swiper/css";
import "swiper/css/effect-coverflow";
import "swiper/css/navigation";

export default function PopularSlider({
  movies,
}: {
  movies: Movie[];
}) {
  return (
    <section className="mx-auto max-w-7xl px-6 py-20">
      <h2 className="text-4xl font-bold">
        Популярные
      </h2>

      <p className="mt-3 text-gray-400">
        Самые популярные фильмы
      </p>

      <Swiper
        modules={[EffectCoverflow, Navigation]}
        effect="coverflow"
        centeredSlides
        grabCursor
        slidesPerView="auto"
        initialSlide={Math.min(3, movies.length - 1)}
        navigation
        coverflowEffect={{
          rotate: 25,
          stretch: 25,
          depth: 180,
          modifier: 1.5,
          slideShadows: true,
        }}
        className="popular-swiper !py-16"
      >
        {movies.map((movie) => (
          <SwiperSlide
            key={movie.id}
            className="!w-[260px]"
          >
            <img
              src={movie.poster || "/placeholder.jpg"}
              alt={movie.title}
              className="aspect-[2/3] w-full rounded-2xl object-cover"
            />

            <h3 className="mt-4 text-center font-semibold">
              {movie.title}
            </h3>
          </SwiperSlide>
        ))}
      </Swiper>
    </section>
  );
}