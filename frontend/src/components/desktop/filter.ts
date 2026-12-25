"use client";
import { useSyncExternalStore } from "react";

// El filtro vive en la URL (?tech=django), así se puede compartir el enlace.
const FILTER_EVENT = "puduos:filter";

const subscribe = (onChange: () => void) => {
  window.addEventListener("popstate", onChange);
  window.addEventListener(FILTER_EVENT, onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener(FILTER_EVENT, onChange);
  };
};

const read = () => new URLSearchParams(window.location.search).get("tech");

// Devuelve el nombre tal como está en `techs`, o null si no hay filtro válido.
export const useTechParam = (techs: string[]) => {
  const param = useSyncExternalStore(subscribe, read, () => null);
  if (!param) return null;
  return (
    techs.find((tech) => tech.toLowerCase() === param.toLowerCase()) ?? null
  );
};

export const writeTechParam = (tech: string | null) => {
  const url = new URL(window.location.href);
  if (tech) {
    url.searchParams.set("tech", tech.toLowerCase());
    url.hash = "targetProjects";
  } else {
    url.searchParams.delete("tech");
    url.hash = "";
  }
  window.history.replaceState(null, "", url);
  window.dispatchEvent(new Event(FILTER_EVENT));
};
