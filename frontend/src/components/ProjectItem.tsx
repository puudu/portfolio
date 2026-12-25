"use client";
import React from "react";
import Window from "./Window";
import Image from "next/image";
import RedirectButtom from "./RedirectButtom";
import { faGithub, faGooglePlay } from "@fortawesome/free-brands-svg-icons";
import { faGlobe } from "@fortawesome/free-solid-svg-icons";

interface Props {
  title: string;
  description: string;
  screenshotPath: string;
  techs: string[];
  gitHubUrl: string | null;
  deployUrl: string | null;
  playStoreUrl: string | null;
}

const ProjectItem = ({
  title,
  description,
  screenshotPath,
  techs,
  gitHubUrl,
  deployUrl,
  playStoreUrl,
}: Props) => {
  return (
    <Window title={title} className="flex flex-col">
      <div className="p-2 grow flex flex-col">
        <div className="group overflow-hidden rounded-xs shrink-0">
          <Image
            src={screenshotPath}
            width={1000}
            height={507}
            alt={`Captura de ${title}`}
            className="w-full h-auto motion-safe:transition-transform duration-500 motion-safe:group-hover:scale-105"
          />
        </div>
        <div className="grow mb-4">
          <ul className="flex flex-wrap gap-2 my-2">
            {techs.map((tech, index) => (
              <li
                key={index}
                className="bg-custom-brown-4 text-custom-brown-1 rounded-md px-3 text-lg"
              >
                {tech}
              </li>
            ))}
          </ul>
          <p className="text-lg ">{description}</p>
        </div>

        <div className="flex flex-wrap justify-end gap-2">
          {playStoreUrl != "" && playStoreUrl != null && (
            <RedirectButtom
              className=""
              title="Play Store"
              icon={faGooglePlay}
              url={playStoreUrl}
            />
          )}
          {deployUrl != "" && deployUrl != null && (
            <RedirectButtom
              className=""
              title="Despliegue"
              icon={faGlobe}
              url={deployUrl}
            />
          )}
          {gitHubUrl != "" && gitHubUrl != null && (
            <RedirectButtom
              className=""
              title="Repositorio"
              icon={faGithub}
              url={gitHubUrl}
            />
          )}
        </div>
      </div>
    </Window>
  );
};

export default ProjectItem;
