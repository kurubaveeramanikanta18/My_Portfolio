import { createFileRoute } from "@tanstack/react-router";
import { Navbar } from "@/components/portfolio/Navbar";
import { Hero } from "@/components/portfolio/Hero";
import { About } from "@/components/portfolio/About";
import { Skills } from "@/components/portfolio/Skills";
import { Projects } from "@/components/portfolio/Projects";
import { Certifications } from "@/components/portfolio/Certifications";
import { Education } from "@/components/portfolio/Education";
import { Resume } from "@/components/portfolio/Resume";
import { Contact } from "@/components/portfolio/Contact";
import { Footer } from "@/components/portfolio/Footer";
import { ScrollProgress, ScrollToTop, CursorGlow, LoadingScreen } from "@/components/portfolio/UIEffects";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Kuruba Veera Manikanta — Aspiring Software Developer" },
      { name: "description", content: "Personal portfolio of Kuruba Veera Manikanta — Computer Science Engineering student, web developer, and cloud & AI enthusiast." },
      { property: "og:title", content: "Kuruba Veera Manikanta — Aspiring Software Developer" },
      { property: "og:description", content: "Portfolio showcasing projects, skills, and certifications in software development, web, cloud, and AI." },
      { property: "og:url", content: "/" },
    ],
    links: [{ rel: "canonical", href: "/" }],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="relative min-h-screen text-foreground">
      <LoadingScreen />
      <CursorGlow />
      <ScrollProgress />
      <Navbar />
      <main className="relative z-10">
        <Hero />
        <About />
        <Skills />
        <Projects />
        <Certifications />
        <Education />
        <Resume />
        <Contact />
      </main>
      <Footer />
      <ScrollToTop />
    </div>
  );
}
