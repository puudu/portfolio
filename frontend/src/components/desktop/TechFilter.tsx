"use client";
import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faXmark } from "@fortawesome/free-solid-svg-icons";
import { plural } from "./text";
import { useDesktop } from "./WindowManager";

interface Props {
  projects: { title: string; technologies: string[] }[];
}

const BUTTON =
  "cursor-pointer rounded-md border-3 border-custom-brown-4 bg-custom-brown-1 px-3 py-1 text-xl hover:bg-custom-brown-4 hover:text-custom-brown-1 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-custom-brown-5";

const TechFilter = ({ projects }: Props) => {
  const { tech, statusOf, reopen, filterBy } = useDesktop();
  if (!tech) return null;

  const matching = projects.filter((project) =>
    project.technologies.includes(tech)
  );
  const away = matching
    .map((project) => project.title)
    .filter((title) => ["minimized", "closed"].includes(statusOf(title)));

  return (
    <div className="mx-2 my-3 flex flex-wrap items-center justify-center gap-3 text-custom-brown-5">
      <p className="text-2xl">
        {tech}: {plural(matching.length, "proyecto")}
      </p>
      <button
        type="button"
        data-clear-filter
        className={BUTTON}
        onClick={() => filterBy(null)}
      >
        <FontAwesomeIcon icon={faXmark} widthAuto className="mr-2" />
        Quitar filtro
      </button>
      {away.length > 0 && (
        <button type="button" className={BUTTON} onClick={() => reopen(away)}>
          Restaurar {plural(away.length, "ventana")} que no{" "}
          {away.length === 1 ? "está abierta" : "están abiertas"}
        </button>
      )}
    </div>
  );
};

export default TechFilter;
