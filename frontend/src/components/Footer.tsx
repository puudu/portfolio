import React from "react";
import { promises as fs } from "fs";

export default async function Footer() {
  const file = await fs.readFile(
    process.cwd() + "/src/data/data.json",
    "utf-8"
  );
  const data = JSON.parse(file);

  return (
    <div>
      <p className="text-custom-brown-5 text-center text-xl my-3">
        Construido desde cero con ♥ by{" "}
        <a href={data.url_github} className="hover:underline">
          puudu
        </a>
      </p>
    </div>
  );
}
