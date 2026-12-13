"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import {
  CanvasTexture,
  MeshBasicMaterial,
  SRGBColorSpace,
  Euler
} from "three";

import {
  Armchair,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Monitor,
  Eye
} from "lucide-react";

interface Hall {
  cinemaId: number;
  hall: number;
  rows: string[];
  columns: number;
}

type Position = [number, number, number];

interface Seat {
  id: string;
  row: string;
  number: number;
  position: Position;
}

interface Geometry {
  width: number;
  depth: number;
  screenZ: number;
  screenWidth: number;
  screenHeight: number;
  screenY: number;
  seats: Seat[];
}

function getGeometry(hall: Hall): Geometry {
  const width = hall.columns * 0.92 + 4;
  const depth = hall.rows.length * 1.25 + 7;

  const screenZ = -depth / 2 + 0.25;
  const screenWidth = width - 2.4;
  const screenHeight = Math.min(5.4, screenWidth * 0.5);
  const screenY = screenHeight / 2 + 0.7;

  const seats: Seat[] = hall.rows.flatMap(
    (row, r) =>
      Array.from({ length: hall.columns }, (_, c) => {
        const aisle =
          c < Math.floor(hall.columns / 2)
            ? -0.55
            : 0.55;

        const x =
          (c - (hall.columns - 1) / 2) * 0.92 +
          aisle;

        return {
          id: `${row}${c + 1}`,
          row,
          number: c + 1,
          position: [
            x,
            r * 0.16 + 0.04,
            screenZ + 4 + r * 1.25
          ] as Position
        };
      })
  );

  return {
    width,
    depth,
    screenZ,
    screenWidth,
    screenHeight,
    screenY,
    seats
  };
}

// 3D OBJECT

function Block({
  position,
  size,
  color,
  glow = 0
}: {
  position: Position;
  size: Position;
  color: string;
  glow?: number;
}) {
  return (
    <mesh position={position} receiveShadow castShadow>
      <boxGeometry args={size} />

      <meshStandardMaterial
        color={color}
        roughness={0.65}
        emissive={color}
        emissiveIntensity={glow}
      />
    </mesh>
  );
}

// CINEMA SCREEN

function Screen({
  name,
  title,
  geometry
}: {
  name: string;
  title: string;
  geometry: Geometry;
}) {
  const material = useRef<MeshBasicMaterial>(null);

  useEffect(() => {
    const canvas = document.createElement("canvas");

    canvas.width = 1024;
    canvas.height = 512;

    const ctx = canvas.getContext("2d");
    const mat = material.current;

    if (!ctx || !mat) return;

    const gradient = ctx.createLinearGradient(
      0, 0, 1024, 512
    );

    gradient.addColorStop(0, "#102c70");
    gradient.addColorStop(0.5, "#34317c");
    gradient.addColorStop(1, "#521c70");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1024, 512);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 78px Arial";
    ctx.fillText(title, 512, 225);

    ctx.fillStyle = "#c4c6eb";
    ctx.font = "38px Arial";
    ctx.fillText(name, 512, 310);

    const texture = new CanvasTexture(canvas);

    texture.colorSpace = SRGBColorSpace;

    mat.map = texture;
    mat.needsUpdate = true;

    return () => {
      mat.map = null;
      mat.needsUpdate = true;
      texture.dispose();
    };
  }, [name, title]);

  return (
    <group
      position={[
        0,
        geometry.screenY,
        geometry.screenZ
      ]}
    >
      <Block
        position={[0, 0, 0]}
        size={[
          geometry.screenWidth + 0.3,
          geometry.screenHeight + 0.3,
          0.18
        ]}
        color="#08080e"
      />

      <mesh position={[0, 0, 0.11]}>
        <planeGeometry
          args={[
            geometry.screenWidth,
            geometry.screenHeight
          ]}
        />

        <meshBasicMaterial
          ref={material}
          color="#ffffff"
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

// GOLDEN CINEMA CHAIR

function Chair({
  seat,
  active,
  onSelect
}: {
  seat: Seat;
  active: boolean;
  onSelect: () => void;
}) {
  const [hovered, setHovered] = useState(false);

  const color = active
    ? "#fff0a3"
    : hovered
    ? "#ffd76a"
    : "#d4a520";

  return (
    <group
      position={seat.position}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      {/* Base */}

      <Block
        position={[0, 0.18, 0]}
        size={[0.55, 0.35, 0.6]}
        color="#352711"
      />

      {/* Seat cushion */}

      <Block
        position={[0, 0.43, -0.04]}
        size={[0.72, 0.2, 0.7]}
        color={color}
      />

      {/* Backrest */}

      <mesh
        position={[0, 0.87, 0.29]}
        rotation={[0.1, 0, 0]}
        castShadow
      >
        <boxGeometry args={[0.74, 0.76, 0.22]} />

        <meshStandardMaterial
          color={color}
          roughness={0.85}
        />
      </mesh>

      {/* Armrests */}

      {[-0.4, 0.4].map((x) => (
        <group key={x}>
          <Block
            position={[x, 0.42, 0]}
            size={[0.13, 0.7, 0.63]}
            color="#95721a"
          />

          <Block
            position={[x, 0.79, -0.03]}
            size={[0.15, 0.12, 0.7]}
            color={color}
          />
        </group>
      ))}
    </group>
  );
}

// CINEMA INTERIOR

function HallScene({
  name,
  title,
  hall,
  geometry,
  selected,
  onSelect
}: {
  name: string;
  title: string;
  hall: Hall;
  geometry: Geometry;
  selected: Seat | null;
  onSelect: (seat: Seat) => void;
}) {
  const { width, depth, seats } = geometry;

  return (
    <group>
      {/* Floor */}

      <Block
        position={[0, -0.22, 0]}
        size={[width, 0.4, depth]}
        color="#350f20"
      />

      {/* Front wall */}

      <Block
        position={[0, 3, -depth / 2]}
        size={[width, 6, 0.3]}
        color="#160d1d"
      />

      {/* Side walls */}

      {[-width / 2, width / 2].map((x) => (
        <Block
          key={x}
          position={[x, 2.5, 0]}
          size={[0.25, 5, depth]}
          color="#211322"
        />
      ))}

      {/* Stepped platforms */}

      {hall.rows.map((row, index) => {
        const height = index * 0.16 + 0.04;

        return (
          <Block
            key={row}
            position={[
              0,
              height / 2,
              geometry.screenZ + 4 + index * 1.25
            ]}
            size={[width - 0.5, height, 1.25]}
            color="#451225"
          />
        );
      })}

      {/* Screen */}

      <Screen
        name={name}
        title={title}
        geometry={geometry}
      />

      {/* Seats */}

      {seats.map((seat) => (
        <Chair
          key={seat.id}
          seat={seat}
          active={selected?.id === seat.id}
          onSelect={() => onSelect(seat)}
        />
      ))}

      {/* Wall lamps */}

      {Array.from({ length: 5 }, (_, i) => {
        const z = -depth / 2 + 2 + i * (depth - 4) / 4;

        return (
          <group key={i}>
            {[-1, 1].map((side) => (
              <group
                key={side}
                position={[
                  side * (width / 2 - 0.3),
                  2.1,
                  z
                ]}
              >
                <Block
                  position={[0, 0, 0]}
                  size={[0.15, 0.5, 0.3]}
                  color="#ffe9a4"
                  glow={2}
                />

                <pointLight
                  color="#ffd591"
                  intensity={5}
                  distance={5}
                />
              </group>
            ))}
          </group>
        );
      })}

      {/* Screen illumination */}

      <pointLight
        position={[0, 3, geometry.screenZ + 1.5]}
        color="#8888ff"
        intensity={40}
        distance={18}
      />
    </group>
  );
}
// CAMERA CONTROLLER

function CameraView({
  seat,
  geometry
}: {
  seat: Seat | null;
  geometry: Geometry;
}) {
  const { camera, gl } = useThree();

  useEffect(() => {
    if (!seat) {
      camera.position.set(
        geometry.width * 0.28,
        9,
        geometry.depth * 0.65
      );

      camera.lookAt(0, 1, -geometry.depth * 0.15);

      return;
    }

    // View from selected seat

    camera.position.set(
      seat.position[0],
      seat.position[1] + 1.25,
      seat.position[2] - 0.15
    );

    camera.lookAt(
      0,
      geometry.screenY,
      geometry.screenZ
    );

    camera.rotation.order = "YXZ";

    const initial = new Euler().setFromQuaternion(
      camera.quaternion,
      "YXZ"
    );

    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    let yaw = initial.y;
    let pitch = initial.x;

    const element = gl.domElement;

    function pointerDown(e: PointerEvent) {
      if (e.button !== 0) return;

      dragging = true;

      lastX = e.clientX;
      lastY = e.clientY;

      element.setPointerCapture(e.pointerId);
    }

    function pointerMove(e: PointerEvent) {
      if (!dragging) return;

      yaw -= (e.clientX - lastX) * 0.003;
      pitch -= (e.clientY - lastY) * 0.003;

      yaw = Math.max(
        initial.y - 0.8,
        Math.min(initial.y + 0.8, yaw)
      );

      pitch = Math.max(
        -1.2,
        Math.min(1.2, pitch)
      );

      camera.rotation.set(pitch, yaw, 0, "YXZ");

      lastX = e.clientX;
      lastY = e.clientY;
    }

    function pointerUp() {
      dragging = false;
    }

    element.addEventListener("pointerdown", pointerDown);
    element.addEventListener("pointermove", pointerMove);
    element.addEventListener("pointerup", pointerUp);
    element.addEventListener("pointercancel", pointerUp);
    element.addEventListener("lostpointercapture", pointerUp);

    return () => {
      element.removeEventListener("pointerdown", pointerDown);
      element.removeEventListener("pointermove", pointerMove);
      element.removeEventListener("pointerup", pointerUp);
      element.removeEventListener("pointercancel", pointerUp);
      element.removeEventListener("lostpointercapture", pointerUp);
    };
  }, [seat, geometry, camera, gl]);

  if (seat) return null;

  return (
    <OrbitControls
      makeDefault
      enableDamping
      enablePan={false}
      target={[0, 1, -geometry.depth * 0.15]}
      minDistance={4}
      maxDistance={40}
      maxPolarAngle={Math.PI / 2.05}
    />
  );
}

// MAIN HALL COMPONENT

export default function CinemaHallView({
  name,
  hall
}: {
  name: string;
  hall: Hall;
}) {
  const geometry = useMemo(
    () => getGeometry(hall),
    [hall]
  );

  const [selectedId, setSelectedId] =
    useState<string | null>(null);

  const selected =
    geometry.seats.find(
      (seat) => seat.id === selectedId
    ) || null;

  const index = geometry.seats.findIndex(
    (seat) => seat.id === selectedId
  );

  const title = `Зал ${hall.hall}`;

  const screenDistance = selected
    ? selected.position[2] - geometry.screenZ - 0.15
    : 0;

  const eyeY = selected
    ? selected.position[1] + 1.25
    : 0;

  const distance = selected
    ? Math.hypot(
        selected.position[0],
        screenDistance,
        geometry.screenY - eyeY
      )
    : 0;

  const horizontalAngle = selected
    ? Math.atan2(
        Math.abs(selected.position[0]),
        screenDistance
      ) * 180 / Math.PI
    : 0;

  const verticalAngle = selected
    ? Math.atan2(
        geometry.screenY - eyeY,
        Math.hypot(selected.position[0], screenDistance)
      ) * 180 / Math.PI
    : 0;

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setSelectedId(null);
      }
    }

    window.addEventListener("keydown", handleKey);

    return () => {
      window.removeEventListener("keydown", handleKey);
    };
  }, []);

  function nextSeat() {
    if (index < geometry.seats.length - 1) {
      setSelectedId(geometry.seats[index + 1].id);
    }
  }

  function previousSeat() {
    if (index > 0) {
      setSelectedId(geometry.seats[index - 1].id);
    }
  }

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#0c0912] text-white">

      {/* 3D WORLD */}

      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{
          position: [4, 9, 15],
          fov: 65,
          near: 0.05,
          far: 100
        }}
        fallback={
          <p className="p-8">
            WebGL недоступен в вашем браузере.
          </p>
        }
      >
        <color attach="background" args={["#0c0912"]} />

        <ambientLight intensity={1.4} />

        <directionalLight
          position={[0, 10, 5]}
          intensity={2}
        />

        <HallScene
          name={name}
          title={title}
          hall={hall}
          geometry={geometry}
          selected={selected}
          onSelect={(seat) => setSelectedId(seat.id)}
        />

        <CameraView
          seat={selected}
          geometry={geometry}
        />
      </Canvas>

      {/* TOP LEFT INFORMATION */}

      <div className="pointer-events-none absolute left-4 top-4 max-w-[320px] space-y-3">

        <div className="inline-flex items-center gap-2 rounded-full bg-black/70 px-4 py-3 text-sm font-bold">
          <Armchair size={18} className="text-amber-400" />

          {name} · {title}
        </div>

        <div className="w-max rounded-full bg-amber-400 px-3 py-1 text-xs font-black text-black">
          DEMO 3D MODEL
        </div>

        <p className="hidden rounded-xl border border-amber-400/20 bg-[#392511]/90 p-4 text-xs leading-relaxed text-amber-100 md:block">
          Иллюстративная модель кинозала.
          Реальная планировка, кресла и вид с места
          могут отличаться.
        </p>

      </div>

      {/* SEAT INFORMATION */}

      {selected && (
        <aside className="absolute right-3 top-4 z-10 w-[220px] space-y-4 rounded-2xl border border-white/10 bg-[#111321]/95 p-4 shadow-2xl backdrop-blur-xl md:w-72 md:p-5">

          <div className="flex items-center gap-3">

            <div className="rounded-xl bg-amber-400/10 p-3">
              <Armchair
                size={25}
                className="text-amber-400"
              />
            </div>

            <div>
              <p className="text-xs text-gray-400">
                Выбранное место
              </p>

              <h3 className="text-2xl font-black">
                {selected.id}
              </h3>
            </div>

          </div>

          <div className="space-y-4 border-t border-white/10 pt-4 text-sm">

            <div className="flex justify-between">
              <span className="text-gray-400">Ряд</span>
              <b>{selected.row}</b>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-400">Место</span>
              <b>{selected.number}</b>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-400">До экрана</span>
              <b>{distance.toFixed(1)} м</b>
            </div>

            <div className="flex justify-between gap-2">
              <span className="text-gray-400">
                Угол по горизонтали
              </span>

              <b>{horizontalAngle.toFixed(0)}°</b>
            </div>

            <div className="flex justify-between gap-2">
              <span className="text-gray-400">
                Угол по вертикали
              </span>

              <b>{verticalAngle.toFixed(0)}°</b>
            </div>

          </div>

          <p className="text-xs leading-relaxed text-gray-500">
            Расстояния и углы рассчитаны по условной
            модели, а не по реальным замерам.
          </p>

          <div className="grid grid-cols-2 gap-2">

            <button
              disabled={index <= 0}
              onClick={previousSeat}
              className="flex items-center justify-center gap-1 rounded-xl border border-white/10 py-3 text-xs disabled:opacity-30"
            >
              <ChevronLeft size={16} />
              Назад
            </button>

            <button
              disabled={index >= geometry.seats.length - 1}
              onClick={nextSeat}
              className="flex items-center justify-center gap-1 rounded-xl border border-white/10 py-3 text-xs disabled:opacity-30"
            >
              Далее
              <ChevronRight size={16} />
            </button>

          </div>

          <button
            onClick={() => setSelectedId(null)}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 py-3 text-sm font-bold text-black"
          >
            <RotateCcw size={17} />
            Общий вид
          </button>

        </aside>
      )}

      {/* BOTTOM CONTROLS */}

      <div className="absolute bottom-5 left-1/2 w-max max-w-[95%] -translate-x-1/2">

        <p className="mb-3 rounded-full bg-black/70 px-4 py-2 text-center text-xs text-gray-300">
          {selected
            ? "Перетаскивайте для обзора · ESC — общий вид"
            : "Нажмите на кресло, чтобы посмотреть вид с места"}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 rounded-full border border-white/10 bg-[#111321]/95 p-2">

          <button
            onClick={() => setSelectedId(null)}
            className={`flex items-center gap-2 rounded-full px-4 py-3 text-sm font-bold ${
              !selected
                ? "bg-amber-400 text-black"
                : "bg-white/5 text-white"
            }`}
          >
            <Monitor size={17} />
            Общий вид
          </button>

          <div className="flex items-center gap-2 px-3">

            <Eye size={17} className="text-amber-400" />

            <select
              value={selectedId || ""}
              onChange={(e) =>
                setSelectedId(e.target.value || null)
              }
              className="max-w-[170px] bg-[#111321] py-3 text-sm text-white outline-none"
            >
              <option value="">
                Выбрать место...
              </option>

              {geometry.seats.map((seat) => (
                <option key={seat.id} value={seat.id}>
                  Ряд {seat.row}, место {seat.number}
                </option>
              ))}
            </select>

          </div>
        </div>
      </div>
    </div>
  );
}