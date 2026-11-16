import { Poster } from "./Poster";
import { Button, Check } from "./ui";

type Plan = {
  id: string;
  name: string;
  blurb: string;
  price: string;
  was?: string;
  unit: string;
  badge?: string;
  saving: string;
  valueTitle: string;
  valueBody: string;
  features: string[];
  posters: number[];
  featured?: boolean;
};

export const PLANS: Plan[] = [
  {
    id: "monthly",
    name: "Monthly",
    blurb: "For the project in front of you.",
    price: "$19",
    unit: "USD / month",
    saving: "Charged each month",
    valueTitle: "Thirty days to build.",
    valueBody: "Site access lasts through the month you paid for.",
    features: [
      "The full prompt catalog",
      "Source code for every build",
      "Access ends with your paid month",
      "Charged each month",
    ],
    posters: [2],
  },
  {
    id: "yearly",
    name: "Yearly",
    blurb: "For twelve months of launches.",
    price: "$99",
    unit: "USD / year",
    badge: "Save 57%",
    saving: "compared with paying monthly",
    valueTitle: "A year of fresh builds.",
    valueBody: "New sites land every month while your year runs.",
    features: [
      "The full prompt catalog",
      "Source code for every build",
      "New sites every month",
      "Access for your whole paid year",
    ],
    posters: [1, 4],
  },
  {
    id: "lifetime",
    name: "Lifetime",
    blurb: "For whatever you make after this.",
    price: "$149",
    was: "$449",
    unit: "USD once",
    saving: "Launch pricing",
    valueTitle: "Pay once. Keep every release.",
    valueBody: "New sites every month, with no end date.",
    features: [
      "The full prompt catalog",
      "Source code for every build",
      "New sites every month",
      "Every future release is yours",
    ],
    posters: [10, 3, 11],
    featured: true,
  },
];

function Browser({ n, live }: { n: number; live?: boolean }) {
  return (
    <div className="plan__browser">
      <div className="plan__chrome">
        <i />
        <i />
        <i />
        <span>promptfoundry</span>
      </div>
      <div className="plan__preview">
        <Poster n={n} live={live} />
      </div>
    </div>
  );
}

export function PlanCard({
  plan,
  index,
  headingLevel = "h3",
  idPrefix = "",
  live = false,
}: {
  plan: Plan;
  index: number;
  headingLevel?: "h3" | "h4";
  idPrefix?: string;
  live?: boolean;
}) {
  const Heading = headingLevel;
  return (
    <article
      className={`plan${plan.featured ? " plan--featured" : ""}`}
      id={idPrefix ? `${idPrefix}-${plan.id}` : undefined}
    >
      <div className="plan__topline">
        <span className="plan__edition">0{index + 1} / ALL ACCESS</span>
        {plan.featured && <span className="plan__best">Best deal</span>}
      </div>
      <div className="plan__art" aria-hidden="true">
        <div className={`plan__universe plan__universe--${plan.posters.length}`}>
          {plan.posters.map((n) => (
            <Browser key={n} n={n} live={live} />
          ))}
        </div>
      </div>
      <Heading className="plan__name">{plan.name}</Heading>
      <p className="plan__blurb">{plan.blurb}</p>
      <div className="plan__price">
        {plan.was && (
          <del>
            <span className="sr-only">Was </span>
            {plan.was}
          </del>
        )}
        <strong>{plan.price}</strong>
        <span>{plan.unit}</span>
      </div>
      <div className="plan__saving">
        {plan.badge && <span className="plan__badge">{plan.badge}</span>}
        <span>{plan.saving}</span>
      </div>
      <Button
        href="#pricing"
        arrow
        className={`plan__cta${plan.featured ? " btn--featured" : ""}`}
      >
        Get {plan.name}
      </Button>
      <div className="plan__value">
        <strong>{plan.valueTitle}</strong>
        <span>{plan.valueBody}</span>
      </div>
      <ul className="plan__features">
        {plan.features.map((feature) => (
          <li key={feature}>
            <Check />
            {feature}
          </li>
        ))}
      </ul>
    </article>
  );
}
