"use client";
import React, { useRef } from "react";
import styles from "./Cat.module.css";
import { Mood, useCatMood } from "./useCatMood";

interface Props {
  className?: string;
  initialMood?: Mood;
}

// Capas recortadas de gato.png, con su posición en el dibujo original.
const LAYERS = {
  tail: { href: "/img/cat/cola.webp", x: 923, y: 504, width: 101, height: 129 },
  scene: { href: "/img/cat/escena.webp", x: 0, y: 255, width: 958, height: 516 },
  pawLeft: { href: "/img/cat/pata-izq.webp", x: 675, y: 592, width: 74, height: 46 },
  pawRight: { href: "/img/cat/pata-der.webp", x: 790, y: 586, width: 82, height: 66 },
  head: { href: "/img/cat/cabeza.webp", x: 624, y: 304, width: 325, height: 245 },
  eyes: { href: "/img/cat/ojos.webp", x: 708, y: 428, width: 119, height: 38 },
};

const CLOSED_EYES = {
  happy: "M699 455 Q715 432 731 455 M801 457 Q817 434 833 457",
  sleeping: "M699 446 Q715 464 731 446 M801 448 Q817 466 833 448",
};

const HEART =
  "M0 12 C-22 -4 -12 -20 0 -9 C12 -20 22 -4 0 12 Z";

const Cat = ({ className = "", initialMood = "idle" }: Props) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const eyesRef = useRef<SVGGElement>(null);
  const { mood, visible, startPetting, stopPetting, pet } = useCatMood(
    rootRef,
    eyesRef,
    initialMood
  );

  return (
    <div
      ref={rootRef}
      data-mood={mood}
      className={`relative aspect-square ${styles[mood] ?? ""} ${
        visible ? "" : styles.paused
      } ${className}`}
    >
      <svg
        viewBox="0 0 1024 1024"
        aria-hidden="true"
        className="block h-full w-full overflow-visible"
      >
        <g className={styles.cat}>
          <image {...LAYERS.tail} className={styles.tail} />
          <image {...LAYERS.scene} />
          <image {...LAYERS.pawLeft} className={styles.pawLeft} />
          <image {...LAYERS.pawRight} className={styles.pawRight} />
          <g className={styles.head}>
            <image {...LAYERS.head} />
            {mood === "happy" || mood === "sleeping" ? (
              <path
                d={CLOSED_EYES[mood]}
                className="fill-none stroke-custom-brown-5"
                strokeWidth={8}
                strokeLinecap="round"
              />
            ) : (
              <g ref={eyesRef} className={styles.gaze}>
                <image {...LAYERS.eyes} className={styles.eyes} />
              </g>
            )}
          </g>
          {mood === "happy" && (
            <g className="fill-custom-brown-4 text-[56px]">
              <text x={800} y={270}>
                prrr…
              </text>
              {[660, 740, 960].map((x, index) => (
                <g key={x} transform={`translate(${x} 270) scale(1.4)`}>
                  <path
                    d={HEART}
                    className={styles.float}
                    style={{ animationDelay: `${index * -0.6}s` }}
                  />
                </g>
              ))}
            </g>
          )}
          {mood === "sleeping" && (
            <g className="fill-custom-brown-5">
              {[40, 54, 70].map((size, index) => (
                <text
                  key={size}
                  x={880 + index * 38}
                  y={310 - index * 40}
                  fontSize={size}
                  className={styles.float}
                  style={{ animationDelay: `${index * 0.35}s` }}
                >
                  Z
                </text>
              ))}
            </g>
          )}
          {mood === "surprised" && (
            <text
              x={775}
              y={300}
              className="fill-custom-brown-5 text-[90px]"
            >
              !
            </text>
          )}
        </g>
      </svg>
      <button
        type="button"
        aria-label="Acariciar al gato"
        onClick={pet}
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") startPetting();
        }}
        onPointerLeave={(event) => {
          if (event.pointerType === "mouse") stopPetting();
        }}
        className="absolute top-[29%] left-[61%] h-[35%] w-[39%] cursor-pointer rounded-lg focus-visible:outline-3 focus-visible:outline-custom-brown-5"
      />
    </div>
  );
};

export default Cat;
