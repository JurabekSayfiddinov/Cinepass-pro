"use client";

import { useState } from "react";
import { Armchair, Box, Grid2X2 } from "lucide-react";

interface Props {
  rows: string[];
  columns: number;
  bookedSeats: string[];
  selected: string[];
  onSelect: (seat: string) => void;
  busy: boolean;
}

export default function Hall3D({
  rows,
  columns,
  bookedSeats,
  selected,
  onSelect,
  busy
}: Props) {
  const [is3D, setIs3D] = useState(true);

  return (
    <div className="rounded-3xl bg-[#0b0d17] p-5">

      <div className="mb-8 flex items-center justify-between">

        <p className="text-sm text-gray-400">
          Всего мест: {rows.length * columns}
        </p>

        <div className="flex gap-2">
          <button
            onClick={() => setIs3D(false)}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 ${
              !is3D
                ? "bg-amber-400 text-black"
                : "bg-white/10"
            }`}
          >
            <Grid2X2 size={18} />
            2D
          </button>

          <button
            onClick={() => setIs3D(true)}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 ${
              is3D
                ? "bg-amber-400 text-black"
                : "bg-white/10"
            }`}
          >
            <Box size={18} />
            3D
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">

        <div
          className="min-w-max px-6 pb-16 pt-6"
          style={{ perspective: "1200px" }}
        >

          <div
            className="mx-auto w-max rounded-3xl border border-white/10 bg-gradient-to-b from-[#292e43] to-[#141624] p-8 transition-transform duration-700"
            style={{
              transform: is3D
                ? "rotateX(35deg)"
                : "rotateX(0deg)",
              transformStyle: "preserve-3d"
            }}
          >

            {/* SCREEN */}

            <div className="mb-16 flex h-16 items-center justify-center rounded-t-[50%] bg-gradient-to-b from-white to-gray-400 font-bold tracking-[10px] text-black shadow-[0_10px_60px_#ffffff30]">
              ЭКРАН
            </div>

            {/* SEATS */}

            <div className="space-y-4">
              {rows.map((row) => (
                <div
                  key={row}
                  className="flex items-center justify-center gap-3"
                >
                  <span className="w-6 text-gray-400">
                    {row}
                  </span>

                  {Array.from(
                    { length: columns },
                    (_, i) => {
                      const seat = row + (i + 1);
                      const booked = bookedSeats.includes(seat);
                      const active = selected.includes(seat);

                      return (
                        <button
                          key={seat}
                          title={`Место ${seat}`}
                          aria-label={`Место ${seat}`}
                          aria-pressed={active}
                          disabled={booked || busy}
                          onClick={() => onSelect(seat)}
                          className={`relative flex h-12 w-11 flex-col items-center justify-center rounded-t-xl rounded-b-md border-t-4 border-white/20 text-xs transition
                            ${i === Math.floor(columns / 2)
                              ? "ml-5"
                              : ""
                            }
                            ${booked
                              ? "cursor-not-allowed bg-gray-800 text-gray-600"
                              : active
                              ? "bg-amber-400 text-black shadow-[0_5px_0_#a16207]"
                              : "bg-[#35677c] text-white shadow-[0_5px_0_#193746] hover:-translate-y-1 hover:bg-amber-400 hover:text-black"
                            }`}
                        >
                          <Armchair size={24} />
                          {i + 1}
                        </button>
                      );
                    }
                  )}

                  <span className="w-6 text-gray-400">
                    {row}
                  </span>
                </div>
              ))}
            </div>

            <p className="mt-10 text-center text-xs tracking-[6px] text-gray-500">
              ВХОД / ВЫХОД
            </p>

          </div>
        </div>
      </div>
    </div>
  );
}