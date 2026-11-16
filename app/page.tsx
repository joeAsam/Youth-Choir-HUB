import { Compare } from "@/components/Compare";
import { HeroWall } from "@/components/HeroWall";
import { HowItWorks, PickTemplate } from "@/components/HowItWorks";
import { MoneyScene } from "@/components/MoneyScene";
import { Motion } from "@/components/Motion";
import { Nav } from "@/components/Nav";
import { PromptDemo } from "@/components/PromptDemo";
import { Categories, Footer, Pricing, Reviews, Stack } from "@/components/Sections";
import { Sphere } from "@/components/Sphere";

/** The public landing page: the concept's full scroll choreography, told for a choir. */
export default function Landing() {
  return (
    <div className="landing" id="top">
      <div className="loader" aria-hidden="true">
        <span className="loader__logo">
          CHOIRHUB
          <svg viewBox="0 0 12 12">
            <path d="M1 5h2v6H1zM5 1h2v10H5zM9 3.5h2V11H9z" />
          </svg>
        </span>
      </div>
      <Nav />
      <main>
        <HeroWall />
        <div className="wall-exit" aria-hidden="true" />
        <MoneyScene />
        <HowItWorks />
        <PickTemplate />
        <PromptDemo />
        <Sphere />
        <Compare />
        <Stack variant={2} />
        <Categories />
        <Stack variant={3} />
        <Pricing />
        <Reviews />
      </main>
      <Footer />
      <Motion />
    </div>
  );
}
