import { Movie } from "@/types/movie";

export default function PosterMarquee({
  movies,
}: {
  movies: Movie[];
}) {
  const posters = movies.filter((e) => e.poster);

  return (
    <section className="overflow-hidden py-10">
      <div className="poster-marquee flex w-max gap-5">
        {[...posters, ...posters].map((movie, i) => (
          <img
            key={`${movie.id}-${i}`}
            src={movie.poster!}
            alt={movie.title}
            className="h-64 w-44 rounded-2xl object-cover transition duration-300 hover:scale-105"
          />
        ))}
      </div>
    </section>
  );
}