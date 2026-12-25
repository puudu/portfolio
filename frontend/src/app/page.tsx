import About from "@/components/main/About";
import Contact from "@/components/main/Contact";
import Projects from "@/components/main/Projects";
import Tech from "@/components/main/Tech";

export default function Home() {
  return (
    <main className="[overflow-anchor:none]">
      <About />
      <Tech />
      <Projects />
      <Contact />
    </main>
  );
}
