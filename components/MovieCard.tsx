import { Movie } from "@/types/movie";
import { Ticket, Star } from "lucide-react";
import Link from "next/link";
export default function MovieCard({ movie }: { movie: Movie }) {
  return (
   <Link href={`/movies/${movie.id}`} className="group block">
      <div className="relative aspect-[2/3] overflow-hidden rounded-2xl bg-[#1b1d2b]">

        <img
          src={movie.poster || "/placeholder.jpg"}
          alt={movie.title}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
        />

        <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-black/70 px-3 py-1 text-xs">
          <Star size={14} className="fill-amber-400 text-amber-400" />
          {movie.rating.toFixed(1)}
        </span>

        <div className="absolute inset-0 bg-gradient-to-t from-black/90 to-transparent opacity-0 transition group-hover:opacity-100" />

        <button className="absolute bottom-4 left-4 right-4 flex items-center justify-center gap-2 rounded-xl bg-amber-400 py-3 font-semibold text-black opacity-0 transition group-hover:opacity-100">
          <Ticket size={18} />
          Выбрать сеанс
        </button>

      </div>

      <h2 className="mt-3 font-semibold">
        {movie.title}
      </h2>

      <p className="mt-1 text-sm text-gray-400">
        {movie.category === "cartoon" ? "Мультфильм" : "Фильм"} · {movie.year}
      </p>
    </Link>
  );
}