import { Movie } from "@/types/movie";
import MovieCard from "./MovieCard";

interface Props {
  title: string;
  description?: string;
  movies: Movie[];
  id?: string;
}

export default function MovieSection({
  title,
  description,
  movies,
  id
}: Props) {
  return (
    <section
      id={id}
      className="mx-auto max-w-7xl scroll-mt-24 px-6 py-14"
    >
      <h2 className="text-3xl font-bold md:text-4xl">
        {title}
      </h2>

      <p className="mt-3 text-gray-400">
        {description}
      </p>

      <div className="mt-8 grid grid-cols-2 gap-5 md:grid-cols-4 lg:grid-cols-6">
        {movies.slice(0, 12).map((movie) => (
          <MovieCard key={movie.id} movie={movie} />
        ))}
      </div>

      {movies.length === 0 && (
        <p className="mt-8 text-gray-400">
          Фильмы не найдены
        </p>
      )}
    </section>
  );
}