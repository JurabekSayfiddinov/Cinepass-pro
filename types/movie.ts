export interface Movie {
  id: number;
  title: string;
  description: string;
  poster: string | null;
  backdrop: string | null;
  rating: number;
  year: string;
  category: string;
  releaseDate: string;
  genreIds: number[];
}