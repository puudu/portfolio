"use client";
import React, { useEffect, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTrashCan } from "@fortawesome/free-regular-svg-icons";
import { useDesktop } from "./WindowManager";

const ITEM =
  "w-full cursor-pointer rounded-md px-2 py-1 text-left text-xl hover:bg-custom-brown-4 hover:text-custom-brown-1 focus-visible:outline-3 focus-visible:outline-custom-brown-5";

const Trash = () => {
  const { entries, reopen } = useDesktop();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const closed = entries
    .filter((entry) => entry.status === "closed")
    .map((entry) => entry.id);
  const expanded = open && closed.length > 0;

  useEffect(() => {
    if (!expanded) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [expanded]);

  const restore = (ids: string[]) => {
    setOpen(false);
    reopen(ids);
  };

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        ref={buttonRef}
        type="button"
        data-trash
        aria-expanded={expanded}
        aria-label={`Papelera: ${closed.length} ${
          closed.length === 1 ? "ventana" : "ventanas"
        }`}
        disabled={closed.length === 0}
        onClick={() => setOpen(!expanded)}
        className="flex h-10 cursor-pointer items-center gap-2 rounded-md border-3 border-custom-brown-4 bg-custom-brown-1 px-3 text-xl text-custom-brown-5 hover:bg-custom-brown-4 hover:text-custom-brown-1 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-custom-brown-5 disabled:pointer-events-none disabled:opacity-60"
      >
        <FontAwesomeIcon icon={faTrashCan} widthAuto />
        <span className="hidden sm:inline">Papelera</span>
        <span>{closed.length}</span>
      </button>
      {expanded && (
        <div className="absolute right-0 bottom-full mb-3 max-h-[60vh] w-72 max-w-[calc(100vw-1rem)] overflow-auto rounded-lg border-3 border-custom-brown-4 bg-custom-brown-1 p-2 text-custom-brown-5">
          <p className="px-2 text-lg">Pulsa una ventana para restaurarla</p>
          <ul>
            {closed.map((id) => (
              <li key={id}>
                <button
                  type="button"
                  className={ITEM}
                  onClick={() => restore([id])}
                >
                  {id}
                </button>
              </li>
            ))}
          </ul>
          {closed.length > 1 && (
            <button
              type="button"
              className={`${ITEM} mt-1 border-2 border-custom-brown-4 text-center!`}
              onClick={() => restore(closed)}
            >
              Restaurar todas
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default Trash;
