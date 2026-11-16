import type { CSSProperties } from "react";
import { PLANS, PlanCard } from "./PlanCards";
import { Poster } from "./Poster";
import { Brand, LocalePill } from "./ui";

/**
 * A tunnel of 27 cards stacked in one grid cell. Motion flies them from deep
 * behind the screen to past the viewer while they spin (variant 2: sine, -130° to
 * 360°; variant 3: power1, 10° to 280° with a tilt).
 */
export function Stack({ variant }: { variant: 2 | 3 }) {
  const count = 27;
  const offset = variant === 2 ? 0 : 9;
  return (
    <div className={`wrap wrap--${variant}`} aria-hidden="true">
      <div className="wrap__inner" data-stack={variant}>
        <div className="content">
          {Array.from({ length: count }, (_, index) => (
            <div key={index} className="card">
              <div className="card__img">
                <Poster n={index * 2 + offset} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const CATEGORIES = [
  "Heroes",
  "Landing Pages",
  "Templates",
  "Shaders",
  "UI Systems",
  "Components",
  "Portfolios",
  "Animations",
  "3D & Games",
];

export function Categories() {
  return (
    <section className="cats" id="categories" data-live-zone aria-labelledby="cats-title">
      <h2 className="cats__title" id="cats-title">
        Not a looping
        <br />
        <em>video in disguise.</em>
      </h2>
      <p className="cats__hint">
        Every scene renders live in 3D. Nothing is a recording.
      </p>
      <ul className="cats__grid">
        {CATEGORIES.map((name, index) => (
          <li key={name} className="cat">
            <div className="cat__img">
              <Poster n={index * 2 + 5} live />
            </div>
            <span className="cat__name">{name}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Pricing() {
  return (
    <section className="pricing" id="pricing" data-live-zone aria-labelledby="pricing-title">
      <p className="pricing__kicker">Plans</p>
      <h2 className="pricing__title" id="pricing-title">
        Everything, <span>unlocked.</span>
      </h2>
      <p className="pricing__intro">
        Pick how long you want in. Prices are in USD.
      </p>
      <div className="plan-grid">
        {PLANS.map((plan, index) => (
          <PlanCard key={plan.id} plan={plan} index={index} idPrefix="plan" live />
        ))}
      </div>
      <div className="custom" id="custom">
        <h3>Want one made just for you?</h3>
        <p>We&rsquo;ll build it with you.</p>
        <a className="ghost" href="#custom">
          Start a project
        </a>
      </div>
    </section>
  );
}

type Review = { quote: string; name: string; handle: string };

const REVIEWS: Review[][] = [
  [
    { quote: "We had a product and no idea how to show it. Two evenings later the site looked like we'd hired someone.", name: "Priya Anand", handle: "priyaships" },
    { quote: "Good bones, tasteful motion, and nothing stopped us from rewriting every section in our own words.", name: "Tomás Reyes", handle: "tomasmakes" },
    { quote: "I expected a template. I got a starting point I was proud to post.", name: "Hana Sato", handle: "hanabuilds" },
    { quote: "Our copy stayed ours. The page around it finally matched how we talk about the product.", name: "Idris Cole", handle: "idriscole" },
    { quote: "Each section leads into the next one. That continuity is what I couldn't get on my own.", name: "Wren Okafor", handle: "wrenstudio" },
    { quote: "Structured enough to trust, loose enough to bend. I changed half of it and it held together.", name: "Mika Lund", handle: "mikalund" },
  ],
  [
    { quote: "We needed a different angle for a relaunch. The first screen alone settled an argument we'd had for weeks.", name: "Calla Brandt", handle: "callabrandt" },
    { quote: "The motion sells it, and the source is clean enough that we kept building on top the same day.", name: "Dev Raman", handle: "devraman" },
    { quote: "Browsing it made a redesign feel like a fun afternoon instead of a quarter-long project.", name: "Sol Navarro", handle: "solnavarro" },
    { quote: "Came looking for one layout idea, left with a notebook full of small interaction details.", name: "Ines Ferreira", handle: "inesmakes" },
    { quote: "Pointing at a real page beat describing one. The team agreed in a single meeting.", name: "Kofi Mensah", handle: "kofim" },
    { quote: "Tidy layouts with one surprise each. That was the brief I couldn't put into words.", name: "Rue Albright", handle: "ruealbright" },
  ],
  [
    { quote: "A great place to begin when the idea is still new.", name: "Otis Park", handle: "otispark" },
    { quote: "Careful work. You can tell someone sweated the small stuff.", name: "Lena Voss", handle: "lenavoss" },
    { quote: "This is the site I'd been trying to make for a year.", name: "Bram Keller", handle: "bramkeller" },
    { quote: "So much range. We found a look that fit the brand without drawing a single frame ourselves.", name: "Yara Haddad", handle: "yarahaddad" },
    { quote: "The previews show how the whole page moves, which made choosing between two directions easy.", name: "Noor Jensen", handle: "noorjensen" },
    { quote: "Solid base, plenty of room to play. I'm already planning the next one.", name: "Eli Marsh", handle: "elimarsh" },
  ],
];

const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

function ReviewGroup({ items, hidden }: { items: Review[]; hidden?: boolean }) {
  return (
    <div className="reviews__group" aria-hidden={hidden || undefined}>
      {items.map((review) => (
        <figure key={review.handle} className="review">
          <blockquote>{review.quote}</blockquote>
          <figcaption>
            <span className="review__avatar" aria-hidden="true">
              {initials(review.name)}
            </span>
            <span className="review__who">
              <strong>{review.name}</strong>
              <span>@{review.handle}</span>
            </span>
            <span className="review__mark" aria-hidden="true">
              𝕏
            </span>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

export function Reviews() {
  return (
    <section className="reviews" data-testimonials aria-labelledby="reviews-title">
      <h2 className="reviews__title" id="reviews-title">
        Founders and small teams keep it open.
      </h2>
      <p className="reviews__note">
        Sample content · placeholder profiles and quotes
      </p>
      <div className="reviews__viewport">
        <div className="reviews__grid">
          {REVIEWS.map((column, index) => (
            <div key={index} className="reviews__col" tabIndex={0} aria-label={`Reviews, column ${index + 1}`}>
              <div className="reviews__track">
                <ReviewGroup items={column} />
                <ReviewGroup items={column} hidden />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="foot">
      <div className="foot__horizon" aria-hidden="true" />
      <div className="foot__card">
        <div className="foot__top">
          <div className="foot__brand">
            <Brand />
            <h2>The Foundry Letter</h2>
            <p>New builds, sent to your inbox as they land.</p>
            <a className="cta" href="#top">
              Read the newsletter <span aria-hidden="true">→</span>
            </a>
            <div className="foot__socials">
              <a href="#top" aria-label="PromptFoundry on Instagram">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" />
                </svg>
              </a>
              <a href="#top" aria-label="PromptFoundry on X">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M4 4l16 16M20 4 4 20" strokeLinecap="round" />
                </svg>
              </a>
              <a href="#top" aria-label="PromptFoundry on TikTok">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M14 4v10.5a3.5 3.5 0 1 1-3.5-3.5M14 4c.4 2.6 2 4.200 4.500 4.500" strokeLinecap="round" />
                </svg>
              </a>
            </div>
          </div>
          <nav className="foot__nav" aria-label="Footer">
            <div className="foot__col">
              <h3>Product</h3>
              <a href="#top">Home</a>
              <a href="#categories">Gallery</a>
              <a href="#pricing">Pricing</a>
            </div>
            <div className="foot__col">
              <h3>Legal</h3>
              <a href="#top">License</a>
              <a href="#top">Terms</a>
              <a href="#top">Refunds</a>
              <a href="#top">Privacy</a>
            </div>
            <div className="foot__col">
              <h3>Support</h3>
              <a className="foot__mail" href="mailto:hi@promptfoundry.example">
                hi@promptfoundry.example
              </a>
              <a href="#top">Account</a>
              <a href="#top">Affiliates</a>
              <LocalePill />
            </div>
          </nav>
        </div>
        <div className="foot__bottom">
          <p>© 2026 PromptFoundry</p>
          <div>
            <a href="#cookie-notice">Cookie settings</a>
            <a href="#top">Back to top ↑</a>
          </div>
        </div>
      </div>
      <div className="foot__wordmark" aria-hidden="true">
        PROMPTFOUNDRY
      </div>
    </footer>
  );
}
