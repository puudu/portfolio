"use client";
import React from "react";
import Trash from "./Trash";
import { useDesktop } from "./WindowManager";

// Va al final de la página y se queda pegada abajo: así reserva su propio
// espacio y no tapa el contacto ni el pie.
const Taskbar = () => {
  const { entries, setStatus, taskbarRef } = useDesktop();
  const minimized = entries.filter((entry) => entry.status === "minimized");
  const closed = entries.some((entry) => entry.status === "closed");

  if (minimized.length === 0 && !closed) return null;

  return (
    <div
      ref={taskbarRef}
      role="region"
      aria-label="Barra de tareas"
      className="sticky bottom-0 z-40 flex items-center gap-2 border-t-3 border-custom-brown-4 bg-custom-brown-2 p-2"
    >
      <span className="hidden shrink-0 rounded-md bg-custom-brown-5 px-3 py-1 text-xl text-custom-brown-1 sm:block">
        PuduOS
      </span>
      <ul className="flex min-w-0 grow gap-2 overflow-x-auto p-1">
        {minimized.map(({ id }) => (
          <li key={id} className="shrink-0">
            <button
              type="button"
              data-task={id}
              title={`Restaurar ${id}`}
              aria-label={`Restaurar ${id}`}
              onClick={() => setStatus(id, "open")}
              className="h-10 max-w-40 cursor-pointer truncate rounded-md border-3 border-custom-brown-4 bg-custom-brown-1 px-3 text-xl text-custom-brown-5 hover:bg-custom-brown-4 hover:text-custom-brown-1 focus-visible:outline-3 focus-visible:outline-custom-brown-5 sm:max-w-56"
            >
              {id}
            </button>
          </li>
        ))}
      </ul>
      <Trash />
    </div>
  );
};

export default Taskbar;
