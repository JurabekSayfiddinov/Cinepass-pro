"use client";

import { useEffect, useRef, useState } from "react";
import {
  Canvas,
  useFrame,
  useThree
} from "@react-three/fiber";

import {
  OrbitControls,
  PointerLockControls
} from "@react-three/drei";

import {
  Vector3,
  CanvasTexture,
  SRGBColorSpace
} from "three";

import type {
  Sprite,
  SpriteMaterial
} from "three";

import {
  Box as BoxIcon,
  Building2,
  Footprints,
  Maximize,
  Map,
  Armchair,
  ArrowLeft
} from "lucide-react";

import CinemaHallView from "./CinemaHallView";

export interface Hall {
  cinemaId: number;
  hall: number;
  rows: string[];
  columns: number;
}

interface Props {
  name: string;
  halls: Hall[];
}

type Mode =
  | "outside"
  | "inside"
  | "first"
  | "plan"
  | "hall";

type Position = [number, number, number];

interface BlockProps {
  position: Position;
  size: Position;
  color: string;
  onClick?: () => void;
}

// ==============================
// 3D OBJECT
// ==============================

function Block({
  position,
  size,
  color,
  onClick
}: BlockProps) {
  return (
    <mesh
      position={position}
      castShadow
      receiveShadow
      onClick={
        onClick
          ? (e) => {
              e.stopPropagation();
              onClick();
            }
          : undefined
      }
    >
      <boxGeometry args={size} />

      <meshStandardMaterial
        color={color}
        roughness={0.7}
      />
    </mesh>
  );
}

// ==============================
// 3D LABEL
// ==============================

function Label({
  position,
  text,
  size = 0.4,
  color = "#ffffff",
  onClick
}: {
  position: Position;
  text: string;
  size?: number;
  color?: string;
  onClick?: () => void;
}) {
  const sprite = useRef<Sprite>(null);
  const material = useRef<SpriteMaterial>(null);

  useEffect(() => {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    const mat = material.current;
    const object = sprite.current;

    if (!ctx || !mat || !object) return;

    ctx.font = "bold 64px Arial";

    canvas.width = Math.ceil(
      ctx.measureText(text).width + 40
    );

    canvas.height = 100;

    ctx.font = "bold 64px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = color;

    ctx.fillText(
      text,
      canvas.width / 2,
      canvas.height / 2
    );

    const texture = new CanvasTexture(canvas);

    texture.colorSpace = SRGBColorSpace;

    mat.map = texture;
    mat.needsUpdate = true;

    object.scale.set(
      size * canvas.width / canvas.height,
      size,
      1
    );

    return () => {
      mat.map = null;
      mat.needsUpdate = true;
      texture.dispose();
    };
  }, [text, color, size]);

  return (
    <sprite
      ref={sprite}
      position={position}
      onClick={
        onClick
          ? (e) => {
              e.stopPropagation();
              onClick();
            }
          : undefined
      }
    >
      <spriteMaterial
        ref={material}
        transparent
        depthWrite={false}
        toneMapped={false}
      />
    </sprite>
  );
}

// ==============================
// EXTERIOR
// ==============================

function Exterior({
  name,
  enter
}: {
  name: string;
  enter: () => void;
}) {
  return (
    <group>

      {/* Ground */}

      <Block
        position={[0, -0.4, 0]}
        size={[70, 0.5, 70]}
        color="#171923"
      />

      {/* Pavement */}

      <Block
        position={[0, -0.1, 0]}
        size={[28, 0.3, 22]}
        color="#555565"
      />

      {/* Cinema building */}

      <Block
        position={[0, 2.5, 0]}
        size={[20, 5, 14]}
        color="#303448"
      />

      {/* Roof */}

      <Block
        position={[0, 5.2, 0]}
        size={[21, 0.4, 15]}
        color="#111321"
      />

      {/* Gold decoration */}

      <Block
        position={[0, 4.2, 7.1]}
        size={[20, 0.15, 0.2]}
        color="#fbbf24"
      />

      {/* Cinema name */}

      <Label
        position={[0, 5.9, 7]}
        text={name}
        size={1.2}
        color="#fbbf24"
      />

      {/* Entrance */}

      <Block
        position={[0, 1.4, 7.15]}
        size={[3.5, 2.8, 0.3]}
        color="#fbbf24"
        onClick={enter}
      />

      <Block
        position={[0, 3.1, 7.8]}
        size={[5, 0.25, 2]}
        color="#10111d"
      />

      <pointLight
        position={[0, 3, 8]}
        intensity={25}
        color="#ffcc66"
      />

      <Label
        position={[0, 1.5, 7.6]}
        text="Войти внутрь"
        size={0.5}
        color="#111321"
        onClick={enter}
      />

      {/* Windows */}

      {[-7, -4, 4, 7].map((x) => (
        <Block
          key={x}
          position={[x, 2.2, 7.05]}
          size={[2, 2, 0.15]}
          color="#5989a5"
        />
      ))}

      {/* Trees */}

      {[-12, 12].map((x) => (
        <group
          key={x}
          position={[x, 0, 8]}
        >
          <Block
            position={[0, 0.8, 0]}
            size={[0.3, 1.6, 0.3]}
            color="#684632"
          />

          <mesh position={[0, 2.5, 0]}>
            <sphereGeometry args={[1.3, 16, 16]} />

            <meshStandardMaterial color="#365d42" />
          </mesh>
        </group>
      ))}

    </group>
  );
}

// ==============================
// CINEMA LOBBY
// ==============================

function Interior({
  halls,
  openHall
}: {
  halls: Hall[];
  openHall: (hall: Hall) => void;
}) {
  return (
    <group>

      {/* Floor */}

      <Block
        position={[0, -0.2, 0]}
        size={[20, 0.4, 14]}
        color="#39394d"
      />

      {/* Walls */}

      <Block
        position={[-10, 1.25, 0]}
        size={[0.3, 2.5, 14]}
        color="#55576b"
      />

      <Block
        position={[10, 1.25, 0]}
        size={[0.3, 2.5, 14]}
        color="#55576b"
      />

      <Block
        position={[0, 1.25, -7]}
        size={[20, 2.5, 0.3]}
        color="#55576b"
      />

      {/* Main carpet */}

      <Block
        position={[0, 0.03, 1]}
        size={[6, 0.06, 12]}
        color="#37274e"
      />

      {/* Entrance */}

      <Block
        position={[0, 0.05, 6]}
        size={[3.5, 0.1, 2]}
        color="#fbbf24"
      />

      <Label
        position={[0, 0.6, 6]}
        text="Вход"
      />

      <Label
        position={[0, 0.6, 1]}
        text="Холл"
      />

      {/* Ticket office */}

      <Block
        position={[6, 0.65, 3]}
        size={[5, 1.3, 1.4]}
        color="#234b69"
      />

      <Label
        position={[6, 1.9, 3]}
        text="Кассы"
        size={0.6}
      />

      {/* Cinema bar */}

      <Block
        position={[-6, 0.65, 3]}
        size={[5, 1.3, 1.4]}
        color="#925b38"
      />

      <Label
        position={[-6, 1.9, 3]}
        text="Кинобар"
        size={0.6}
      />

      {/* Waiting area */}

      {[-7, 7].map((x) => (
        <group key={x}>
          <Block
            position={[x, 0.35, -1]}
            size={[3, 0.7, 1.2]}
            color="#82464f"
          />

          <Block
            position={[x, 0.85, -1.5]}
            size={[3, 1, 0.3]}
            color="#82464f"
          />
        </group>
      ))}

      {/* Hall doors */}

      {halls.map((hall, index) => {
        const x =
          (index - (halls.length - 1) / 2) *
          (18 / Math.max(halls.length, 1));

        return (
          <group key={hall.hall}>

            <Block
              position={[x, 1.2, -6.7]}
              size={[2.2, 2.4, 0.4]}
              color="#fbbf24"
              onClick={() => openHall(hall)}
            />

            <Label
              position={[x, 2.9, -6.4]}
              text={`Зал ${hall.hall}`}
              size={0.65}
              color="#fbbf24"
              onClick={() => openHall(hall)}
            />

          </group>
        );
      })}

      {/* Lights */}

      {[-6, 0, 6].map((x) => (
        <pointLight
          key={x}
          position={[x, 4, 0]}
          intensity={18}
          color="#ffe4ac"
        />
      ))}

    </group>
  );
}

// ==============================
// FIRST PERSON MOVEMENT
// ==============================

function FirstPerson() {
  const { camera } = useThree();

  const keys = useRef<Record<string, boolean>>({});

  const forward = useRef(new Vector3());
  const right = useRef(new Vector3());
  const movement = useRef(new Vector3());

  useEffect(() => {
    camera.position.set(0, 1.7, 5.5);
    camera.lookAt(0, 1.7, -5);

    function keyDown(e: KeyboardEvent) {
      if (document.pointerLockElement) {
        keys.current[e.code] = true;
      }
    }

    function keyUp(e: KeyboardEvent) {
      keys.current[e.code] = false;
    }

    function resetKeys() {
      keys.current = {};
    }

    window.addEventListener(
      "keydown",
      keyDown
    );

    window.addEventListener(
      "keyup",
      keyUp
    );

    window.addEventListener(
      "blur",
      resetKeys
    );

    document.addEventListener(
      "pointerlockchange",
      resetKeys
    );

    return () => {
      window.removeEventListener(
        "keydown",
        keyDown
      );

      window.removeEventListener(
        "keyup",
        keyUp
      );

      window.removeEventListener(
        "blur",
        resetKeys
      );

      document.removeEventListener(
        "pointerlockchange",
        resetKeys
      );

      if (document.pointerLockElement) {
        document.exitPointerLock();
      }
    };
  }, [camera]);

  useFrame((_, delta) => {
    if (!document.pointerLockElement) return;

    const speed = Math.min(delta, 0.05) * 4;

    camera.getWorldDirection(forward.current);

    forward.current.y = 0;

    forward.current.normalize();

    right.current
      .crossVectors(forward.current, camera.up)
      .normalize();

    movement.current.set(0, 0, 0);

    if (keys.current.KeyW) {
      movement.current.add(forward.current);
    }

    if (keys.current.KeyS) {
      movement.current.sub(forward.current);
    }

    if (keys.current.KeyA) {
      movement.current.sub(right.current);
    }

    if (keys.current.KeyD) {
      movement.current.add(right.current);
    }

    movement.current.normalize();

    camera.position.addScaledVector(
      movement.current,
      speed
    );

    camera.position.x = Math.max(
      -9,
      Math.min(9, camera.position.x)
    );

    camera.position.z = Math.max(
      -6,
      Math.min(6, camera.position.z)
    );

    camera.position.y = 1.7;
  });

  return (
    <PointerLockControls selector="#cinepass-walk" />
  );
}

// ==============================
// MAIN COMPONENT
// ==============================

export default function CinemaTour({
  name,
  halls
}: Props) {
  const [mode, setMode] =
    useState<Mode>("outside");

  const [activeHall, setActiveHall] =
    useState<Hall | null>(null);

  const container = useRef<HTMLDivElement>(null);

  function changeMode(value: Mode) {
    if (document.pointerLockElement) {
      document.exitPointerLock();
    }

    setMode(value);
  }

  function openHall(hall: Hall) {
    setActiveHall(hall);
    changeMode("hall");
  }

  async function fullscreen() {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await container.current?.requestFullscreen();
      }
    } catch (error) {
      console.log(error);
    }
  }

  const cameraPosition: Position =
    mode === "outside"
      ? [24, 15, 26]
      : mode === "plan"
      ? [0, 32, 0.01]
      : mode === "first"
      ? [0, 1.7, 5.5]
      : [17, 22, 24];

  const buttons = [
    {
      id: "outside",
      title: "Снаружи",
      icon: Building2
    },
    {
      id: "inside",
      title: "Внутри",
      icon: BoxIcon
    },
    {
      id: "first",
      title: "От первого лица",
      icon: Footprints
    },
    {
      id: "plan",
      title: "2D-схема",
      icon: Map
    }
  ] as const;

  return (
    <div
      ref={container}
      className="relative flex h-[85vh] min-h-[500px] flex-col overflow-hidden bg-[#0d0e17] text-white"
    >

      {/* TOP PANEL */}

      <div className="z-10 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 bg-[#16172a] p-4">

        <div className="flex items-center gap-4">

          {mode === "hall" && (
            <button
              onClick={() => changeMode("inside")}
              className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 transition hover:bg-amber-400 hover:text-black"
              aria-label="Вернуться в холл"
            >
              <ArrowLeft size={21} />
            </button>
          )}

          <div>
            <h2 className="text-xl font-black">
              {name}

              {mode === "hall" && activeHall
                ? ` — Зал ${activeHall.hall}`
                : " — 3D-тур"}
            </h2>

            <p className="mt-1 text-xs text-gray-400">
              Демонстрационная 3D-модель
            </p>
          </div>

        </div>

        <button
          onClick={fullscreen}
          className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-3 transition hover:bg-white/20"
        >
          <Maximize size={18} />

          Во весь экран
        </button>

      </div>

      {/* ============================== */}
      {/* 3D WORLD */}
      {/* ============================== */}

      <div className="relative min-h-0 flex-1">

        {/* NEW CINEMA HALL */}

        {mode === "hall" && activeHall ? (

          <CinemaHallView
            key={`${activeHall.cinemaId}-${activeHall.hall}`}
            name={name}
            hall={activeHall}
          />

        ) : (

          <Canvas
            key={mode}
            shadows
            dpr={[1, 1.5]}
            camera={{
              position: cameraPosition,
              fov: 50
            }}
            fallback={
              <p className="p-8">
                WebGL недоступен в вашем браузере.
              </p>
            }
          >

            <color
              attach="background"
              args={[
                mode === "outside"
                  ? "#343659"
                  : "#10111b"
              ]}
            />

            <ambientLight intensity={1.5} />

            <directionalLight
              position={[10, 20, 10]}
              intensity={2}
              castShadow
            />

            {/* EXTERIOR */}

            {mode === "outside" && (
              <Exterior
                name={name}
                enter={() => changeMode("inside")}
              />
            )}

            {/* INTERIOR */}

            {(mode === "inside" ||
              mode === "first" ||
              mode === "plan") && (
              <Interior
                halls={halls}
                openHall={openHall}
              />
            )}

            {/* CAMERA CONTROLS */}

            {mode === "first" ? (

              <FirstPerson />

            ) : (

              <OrbitControls
                makeDefault
                enableDamping
                enableRotate={mode !== "plan"}
                enablePan={mode !== "plan"}
                minDistance={6}
                maxDistance={60}
                minPolarAngle={
                  mode === "plan" ? 0 : 0.05
                }
                maxPolarAngle={
                  mode === "plan"
                    ? 0.01
                    : Math.PI / 2.05
                }
              />

            )}

          </Canvas>

        )}

        {/* HALL LIST */}

        {mode !== "outside" &&
          mode !== "hall" && (

          <div className="absolute left-4 top-4 z-10 max-h-[70%] overflow-y-auto rounded-2xl border border-white/10 bg-[#111321]/90 p-4 backdrop-blur-xl">

            <p className="mb-4 text-xs font-bold tracking-widest text-gray-400">
              КИНОЗАЛЫ
            </p>

            {!halls.length && (
              <p className="text-sm text-gray-500">
                Залы не добавлены
              </p>
            )}

            <div className="space-y-2">

              {halls.map((hall) => (
                <button
                  key={hall.hall}
                  onClick={() => openHall(hall)}
                  className="flex w-full items-center gap-3 rounded-xl border border-white/5 px-4 py-3 text-left text-sm transition hover:border-amber-400/30 hover:bg-amber-400/10 hover:text-amber-400"
                >

                  <Armchair
                    size={20}
                    className="text-amber-400"
                  />

                  <div>

                    <p className="font-bold">
                      Зал {hall.hall}
                    </p>

                    <p className="mt-1 text-xs text-gray-400">
                      {hall.rows.length * hall.columns} мест
                    </p>

                  </div>

                </button>
              ))}

            </div>
          </div>
        )}

        {/* EXTERIOR INSTRUCTIONS */}

        {mode === "outside" && (

          <div className="absolute bottom-5 left-1/2 w-max max-w-[90%] -translate-x-1/2 text-center">

            <p className="mb-3 rounded-full bg-black/70 px-5 py-3 text-xs text-gray-300">
              Вращайте здание и нажмите на вход
            </p>

            <button
              onClick={() => changeMode("inside")}
              className="rounded-full bg-amber-400 px-7 py-3 font-bold text-black transition hover:bg-amber-300"
            >
              Войти внутрь
            </button>

          </div>
        )}

        {/* FIRST PERSON INSTRUCTIONS */}

        {mode === "first" && (

          <div className="absolute bottom-5 left-1/2 w-max max-w-[90%] -translate-x-1/2 rounded-2xl bg-black/80 p-4 text-center">

            <button
              id="cinepass-walk"
              className="rounded-xl bg-amber-400 px-6 py-3 font-bold text-black"
            >
              Начать прогулку
            </button>

            <p className="mt-3 text-xs text-gray-300">
              WASD — движение · Мышь — обзор · ESC — выход
            </p>

          </div>

        )}

      </div>

      {/* ============================== */}
      {/* BOTTOM PANEL */}
      {/* ============================== */}

      <div className="flex flex-wrap justify-center gap-2 border-t border-white/10 bg-[#16172a] p-4">

        {mode === "hall" && (

          <button
            onClick={() => changeMode("inside")}
            className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-3 text-sm font-bold transition hover:bg-white/20"
          >
            <ArrowLeft size={18} />

            Вернуться в холл
          </button>

        )}

        {buttons.map((button) => (

          <button
            key={button.id}
            onClick={() => changeMode(button.id)}
            className={`flex items-center gap-2 rounded-full px-4 py-3 text-sm font-bold transition ${
              mode === button.id
                ? "bg-amber-400 text-black"
                : "bg-white/5 text-gray-300 hover:bg-white/10"
            }`}
          >

            <button.icon size={18} />

            {button.title}

          </button>

        ))}

      </div>

    </div>
  );
}