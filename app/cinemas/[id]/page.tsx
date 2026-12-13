import { Suspense } from "react";
import CinemaPage from "@/components/CinemaPage";

export default function Page() {
  return (
    <Suspense fallback={<p>Загрузка...</p>}>
      <CinemaPage />
    </Suspense>
  );
}