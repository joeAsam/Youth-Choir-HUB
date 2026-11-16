import { Compare } from "@/components/Compare";
import { CookieNotice } from "@/components/CookieNotice";
import { HeroWall } from "@/components/HeroWall";
import { HowItWorks, PickTemplate } from "@/components/HowItWorks";
import { Nav } from "@/components/Nav";
import { PromptDemo } from "@/components/PromptDemo";
import { MoneyScene } from "@/components/MoneyScene";
import { Motion } from "@/components/Motion";
import { Categories, Footer, Pricing, Reviews, Stack } from "@/components/Sections";
import { Sphere } from "@/components/Sphere";

export default function Concept() {
  return (
    <div className="page" id="top">
      <div className="loader" aria-hidden="true">
        <span className="loader__logo">
          PROMPTFOUNDRY
          <svg viewBox="0 0 12 12">
            <path d="M1 1h7l3 3H4zM1 8h7l3 3H4z" />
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
      <CookieNotice />
      <Motion />
    </div>
  );
}
