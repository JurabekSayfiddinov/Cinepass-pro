import { Suspense } from "react";
import CinemaPage from "@/components/CinemaPage";

export default function Page() {
  return (
    <Suspense fallback={<p>Загрузка 3D-тура...</p>}>
      <CinemaPage tourOnly />
    </Suspense>
  );
}