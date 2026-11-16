import Link from "next/link";
import { PlanCard, ROLES } from "./PlanCards";
import { Poster } from "./Poster";
import { Brand } from "./ui";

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

const SHELVES = ["Hymns", "Gospel", "Classical", "Folk", "Pop & film", "Christmas", "World", "Anthems", "Warm-ups"];

export function Categories() {
  return (
    <section className="cats" id="categories" data-live-zone aria-labelledby="cats-title">
      <h2 className="cats__title" id="cats-title">
        Nine shelves,
        <br />
        <em>one library.</em>
      </h2>
      <p className="cats__hint">From hymns to pop arrangements, sorted the way choirs think.</p>
      <ul className="cats__grid">
        {SHELVES.map((name, index) => (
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
    <section className="pricing" id="roles" data-live-zone aria-labelledby="roles-title">
      <p className="pricing__kicker">Who it&rsquo;s for</p>
      <h2 className="pricing__title" id="roles-title">
        The whole choir, <span>in tune.</span>
      </h2>
      <p className="pricing__intro">Free for every chorister. Leaders get the tools to run the term.</p>
      <div className="plan-grid">
        {ROLES.map((role) => (
          <PlanCard key={role.id} plan={role} idPrefix="role" live />
        ))}
      </div>
      <div className="custom" id="custom">
        <h3>Starting a new choir?</h3>
        <p>We&rsquo;ll help you set up your hub.</p>
        <a className="ghost" href="mailto:hi@choirhub.example">
          Get in touch
        </a>
      </div>
    </section>
  );
}

type Review = { quote: string; name: string; handle: string };

const REVIEWS: Review[][] = [
  [
    { quote: "I used to scroll back through three weeks of chat to find the rehearsal time. Now it's the first thing I see.", name: "Priya Anand", handle: "alto2, community choir" },
    { quote: "The alto track for Shenandoah is on my phone, so I practise on the bus. Our section has never been this solid.", name: "Tomás Reyes", handle: "tenor" },
    { quote: "I tap 'can't come' and that's it. No apologising to forty people in a group chat.", name: "Hana Sato", handle: "soprano" },
    { quote: "Taking the register used to eat the first ten minutes. It's one minute now, and we start on time.", name: "Idris Cole", handle: "section leader, basses" },
    { quote: "I joined in October and had every score and recording by my second rehearsal.", name: "Wren Okafor", handle: "new member, soprano" },
    { quote: "Seeing my own attendance actually made me come more often. A bit embarrassing, but true.", name: "Mika Lund", handle: "baritone" },
  ],
  [
    { quote: "We finally know before Tuesday whether we have enough tenors. That changes how I plan the evening.", name: "Calla Brandt", handle: "music director" },
    { quote: "The notes on each song are gold. 'Breathe after sound, not before' saved me in the concert.", name: "Dev Raman", handle: "tenor" },
    { quote: "Concert dress code, venue and call time in one notice. Nobody turned up in blue this year.", name: "Sol Navarro", handle: "alto" },
    { quote: "I'm not technical at all and it took me two minutes to sign up and pick my part.", name: "Ines Ferreira", handle: "soprano" },
    { quote: "Cancelled rehearsals show up straight away. No more standing outside a locked hall.", name: "Kofi Mensah", handle: "bass" },
    { quote: "It looks lovely too, which matters more than you'd think for a bunch of singers.", name: "Rue Albright", handle: "alto" },
  ],
  [
    { quote: "Everything in one place. That's all we ever wanted.", name: "Otis Park", handle: "bass" },
    { quote: "The set list on my home screen is my favourite thing.", name: "Lena Voss", handle: "soprano" },
    { quote: "Our secretary says it gave her Tuesdays back.", name: "Bram Keller", handle: "choir committee" },
    { quote: "Attendance by part showed us the basses needed a sectional, and it worked.", name: "Yara Haddad", handle: "assistant director" },
    { quote: "I check in on my way through the door and grab a coffee. Done.", name: "Noor Jensen", handle: "alto" },
    { quote: "We moved the whole choir over in one weekend. Nobody wants to go back.", name: "Eli Marsh", handle: "chair" },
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
        <figure key={review.name} className="review">
          <blockquote>{review.quote}</blockquote>
          <figcaption>
            <span className="review__avatar" aria-hidden="true">
              {initials(review.name)}
            </span>
            <span className="review__who">
              <strong>{review.name}</strong>
              <span>{review.handle}</span>
            </span>
            <span className="review__mark" aria-hidden="true">
              ♪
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
        Choristers keep it open.
      </h2>
      <p className="reviews__note">Sample content · placeholder names and quotes</p>
      <div className="reviews__viewport">
        <div className="reviews__grid">
          {REVIEWS.map((column, index) => (
            <div key={index} className="reviews__col" tabIndex={0} aria-label={`Quotes, column ${index + 1}`}>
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
            <h2>See you on Tuesday.</h2>
            <p>Join the choir to get rehearsal times, songs and your part tracks.</p>
            <Link className="cta" href="/signup">
              Join the choir <span aria-hidden="true">→</span>
            </Link>
          </div>
          <nav className="foot__nav" aria-label="Footer">
            <div className="foot__col">
              <h3>Hub</h3>
              <Link href="/login">Sign in</Link>
              <Link href="/signup">Create an account</Link>
              <a href="#how">How it works</a>
            </div>
            <div className="foot__col">
              <h3>Inside</h3>
              <Link href="/songs">Songs</Link>
              <Link href="/rehearsals">Rehearsals</Link>
              <Link href="/announcements">Notices</Link>
            </div>
            <div className="foot__col">
              <h3>Contact</h3>
              <a className="foot__mail" href="mailto:hi@choirhub.example">
                hi@choirhub.example
              </a>
              <a href="#roles">For leaders</a>
            </div>
          </nav>
        </div>
        <div className="foot__bottom">
          <p>© 2026 ChoirHub</p>
          <div>
            <a href="#top">Back to top ↑</a>
          </div>
        </div>
      </div>
      <div className="foot__wordmark" aria-hidden="true">
        CHOIRHUB
      </div>
    </footer>
  );
}
