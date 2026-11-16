import { Poster } from "./Poster";
import { Button, Check } from "./ui";

/** A tall card in the concept's "plan" style: art, big stat, action, value box, list. */
export type CardSpec = {
  id: string;
  edition: string;
  name: string;
  blurb: string;
  stat: string;
  statWas?: string;
  unit: string;
  badge?: string;
  saving: string;
  cta: string;
  href: string;
  valueTitle: string;
  valueBody: string;
  features: string[];
  posters: number[];
  featured?: boolean;
  flag?: string;
};

/** What the hub does — dealt out in "How it works", step one. */
export const FEATURES: CardSpec[] = [
  {
    id: "songs",
    edition: "01 / LIBRARY",
    name: "Songs",
    blurb: "Everything we sing, in one place.",
    stat: "12",
    unit: "songs this term",
    saving: "Lyrics, scores and part tracks",
    cta: "Browse songs",
    href: "/songs",
    valueTitle: "Your part comes first.",
    valueBody: "Practice tracks open on the part you sing.",
    features: ["Search by title or composer", "Sheet music on your phone", "Recordings for S, A, T and B", "Leaders' notes on the tricky bars"],
    posters: [0],
  },
  {
    id: "rehearsals",
    edition: "02 / SCHEDULE",
    name: "Rehearsals",
    blurb: "Know where to be and what to bring.",
    stat: "Tue",
    unit: "18:00 · St. Luke's Hall",
    badge: "One tap",
    saving: "Coming, maybe or can't",
    cta: "See the schedule",
    href: "/rehearsals",
    valueTitle: "No more “who's coming?”",
    valueBody: "Leaders see the numbers for every part.",
    features: ["Set list for each rehearsal", "Venue, times and what to bring", "Cancellations show straight away", "Sectionals and concerts too"],
    posters: [5, 12],
  },
  {
    id: "register",
    edition: "03 / ATTENDANCE",
    name: "Register",
    blurb: "Taken in a minute, kept all year.",
    stat: "94%",
    unit: "average attendance",
    saving: "Grouped by voice part",
    cta: "Take the register",
    href: "/rehearsals",
    valueTitle: "Spot who needs a call.",
    valueBody: "Attendance by member and by part, any time.",
    features: ["Present, late, absent or excused", "“Mark the rest present” in one tap", "Everyone sees their own record", "History for every rehearsal"],
    posters: [9, 3, 15],
    featured: true,
    flag: "Leaders",
  },
];

/** Who it's for — the "For leaders" section. */
export const ROLES: CardSpec[] = [
  {
    id: "chorister",
    edition: "01 / SINGERS",
    name: "Choristers",
    blurb: "For everyone who sings.",
    stat: "Free",
    unit: "for every member",
    saving: "Sign up with your voice part",
    cta: "Join the choir",
    href: "/signup",
    valueTitle: "Turn up ready.",
    valueBody: "The set list and your part track before Tuesday.",
    features: ["Next rehearsal on your home screen", "RSVP in one tap", "Lyrics, scores and part tracks", "Your own attendance record"],
    posters: [2],
  },
  {
    id: "section",
    edition: "02 / SECTIONS",
    name: "Section leaders",
    blurb: "For whoever keeps a part together.",
    stat: "S·A·T·B",
    unit: "one view per part",
    badge: "Leader role",
    saving: "Given by your director",
    cta: "Sign in",
    href: "/login",
    valueTitle: "Know your section.",
    valueBody: "Who's coming, who's been away, who to call.",
    features: ["RSVP counts before every rehearsal", "Take the register by part", "Attendance by member", "Post notices to everyone"],
    posters: [7, 13],
  },
  {
    id: "director",
    edition: "03 / DIRECTORS",
    name: "Directors",
    blurb: "For running the whole choir.",
    stat: "1",
    unit: "hub for the season",
    saving: "Songs, schedule, register, notices",
    cta: "Set up your choir",
    href: "/signup",
    valueTitle: "Everything in one place.",
    valueBody: "Plan the term, not the group chat.",
    features: ["Add songs with scores and tracks", "Schedule and cancel rehearsals", "See attendance trends by part", "Make members leaders"],
    posters: [10, 4, 16],
    featured: true,
    flag: "Leaders",
  },
];

function Browser({ n, live }: { n: number; live?: boolean }) {
  return (
    <div className="plan__browser">
      <div className="plan__chrome">
        <i />
        <i />
        <i />
        <span>choirhub</span>
      </div>
      <div className="plan__preview">
        <Poster n={n} live={live} />
      </div>
    </div>
  );
}

export function PlanCard({
  plan,
  headingLevel = "h3",
  idPrefix = "",
  live = false,
}: {
  plan: CardSpec;
  headingLevel?: "h3" | "h4";
  idPrefix?: string;
  live?: boolean;
}) {
  const Heading = headingLevel;
  return (
    <article className={`plan${plan.featured ? " plan--featured" : ""}`} id={idPrefix ? `${idPrefix}-${plan.id}` : undefined}>
      <div className="plan__topline">
        <span className="plan__edition">{plan.edition}</span>
        {plan.flag && <span className="plan__best">{plan.flag}</span>}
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
        {plan.statWas && <del>{plan.statWas}</del>}
        <strong>{plan.stat}</strong>
        <span>{plan.unit}</span>
      </div>
      <div className="plan__saving">
        {plan.badge && <span className="plan__badge">{plan.badge}</span>}
        <span>{plan.saving}</span>
      </div>
      <Button href={plan.href} arrow className={`plan__cta${plan.featured ? " btn--featured" : ""}`}>
        {plan.cta}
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
