"use client";

import { useEffect, useState } from "react";
import { MapPin, Clapperboard } from "lucide-react";
import Link from "next/link";
interface Cinema {
  id: number;
  name: string;
  address: string;
  image: string | null;
}

export default function Cinemas() {
  const [cinemas, setCinemas] = useState<Cinema[]>([]);

  useEffect(() => {
    fetch("http://localhost:3010/cinemas")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load cinemas");
        return res.json();
      })
      .then((data) => setCinemas(data))
      .catch(console.error);
  }, []);

  return (
    <section
      id="cinemas"
      className="mx-auto max-w-7xl scroll-mt-24 px-6 py-16"
    >
      <h2 className="mb-8 text-4xl font-bold">
        Все кинотеатры Душанбе
      </h2>

      <div className="grid gap-6 md:grid-cols-3">
        {cinemas.map((e) => (
          <div
            key={e.id}
            className="group overflow-hidden rounded-3xl border border-white/10 bg-[#1e2035] transition hover:border-amber-400/50"
          >
            <div className="flex h-52 items-center justify-center bg-gradient-to-br from-[#30334e] to-[#171827]">
              {e.image ? (
                <img
                  src={e.image}
                  alt={e.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <Clapperboard
                  size={75}
                  className="text-amber-400"
                />
              )}
            </div>

            <div className="p-6">
              <h3 className="text-2xl font-bold">
                {e.name}
              </h3>

              <p className="mt-3 flex gap-2 text-sm text-gray-400">
                <MapPin size={18} className="shrink-0" />
                {e.address}
              </p>

            <div className="mt-6 flex flex-wrap gap-3">

  <Link
    href={`/cinemas/${e.id}`}
    className="rounded-xl bg-amber-400 px-5 py-3 font-bold text-black transition hover:bg-amber-300"
  >
    Подробнее
  </Link>

  <Link
    href={`/cinemas/${e.id}/tour`}
    className="rounded-xl border border-white/20 px-5 py-3 font-bold transition hover:border-amber-400 hover:text-amber-400"
  >
    3D-тур
  </Link>

</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}