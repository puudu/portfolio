import type { Metadata } from "next";
import { VT323 } from "next/font/google";
import { promises as fs } from "fs";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Taskbar from "@/components/desktop/Taskbar";
import WindowManager from "@/components/desktop/WindowManager";

const font = VT323({
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: "Portafolio Luis Donoso",
  description: "Portafolio Luis Donoso",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const file = await fs.readFile(
    process.cwd() + "/src/data/data.json",
    "utf-8"
  );
  const techs: string[] = Array.from(
    new Set(
      JSON.parse(file).projects.flatMap(
        (project: { technologies: string[] }) => project.technologies
      )
    )
  );

  return (
    <html lang="es" className="bg-custom-brown-1">
      <body className={font.className}>
        <WindowManager techs={techs}>
          <Navbar />
          {children}
          <Footer />
          <Taskbar />
        </WindowManager>
      </body>
    </html>
  );
}
