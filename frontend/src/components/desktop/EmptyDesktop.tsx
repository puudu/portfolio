"use client";
import React from "react";
import Cat from "../cat/Cat";
import { useDesktop } from "./WindowManager";

interface Props {
  ids: string[];
}

const EmptyDesktop = ({ ids }: Props) => {
  const { entries, tech, statusOf, reopen } = useDesktop();
  const statuses = ids.map(statusOf);

  // Con un filtro activo, TechFilter ya avisa de las ventanas que faltan.
  if (tech) return null;
  if (statuses.some((status) => status === "open" || status === "maximized")) {
    return null;
  }
  if (statuses.includes("minimized")) {
    return (
      <p className="mx-2 my-12 text-center text-2xl text-custom-brown-5">
        Tus ventanas te esperan en la barra de tareas.
      </p>
    );
  }
  return (
    <div className="mx-2 my-6 flex flex-col items-center text-custom-brown-5">
      <p className="rounded-lg border-3 border-custom-brown-4 px-4 py-2 text-3xl">
        ¿Y ahora qué hago yo?
      </p>
      <Cat className="w-[300px]" initialMood="surprised" />
      <button
        type="button"
        onClick={() => reopen(entries.map((entry) => entry.id))}
        className="cursor-pointer rounded-md border-3 border-custom-brown-4 bg-custom-brown-5 px-4 py-2 text-2xl text-custom-brown-1 hover:bg-custom-brown-4 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-custom-brown-5"
      >
        Reiniciar PuduOS
      </button>
    </div>
  );
};

export default EmptyDesktop;
