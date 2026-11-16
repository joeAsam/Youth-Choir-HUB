import type { CSSProperties } from "react";

/**
 * Generated stand-ins for template previews: a flat colour field, one shape
 * and a line of type. Sized with container units so one component serves
 * 60px sphere tiles and 900px hero cards alike.
 */
type Shape = "orb" | "pill" | "ring" | "slab" | "disc" | "bars" | "arch";
type Face = "serif" | "sans" | "mono" | "accent";

type PosterSpec = {
  bg: string;
  ink: string;
  hue: string;
  shape: Shape;
  face: Face;
  title: string;
};

export const POSTERS: PosterSpec[] = [
  { bg: "linear-gradient(160deg,#d3262f,#a3141d)", ink: "#fff3ea", hue: "#6fd3df", shape: "pill", face: "sans", title: "Brine" },
  { bg: "linear-gradient(140deg,#5b3df0,#b79bff 70%,#efe6ff)", ink: "#ffffff", hue: "#d9c8ff", shape: "orb", face: "serif", title: "Lumen folio" },
  { bg: "#f2ecdc", ink: "#191512", hue: "#6a3b1f", shape: "disc", face: "sans", title: "EVERY POUR." },
  { bg: "linear-gradient(180deg,#f3f3f1,#cfcfcc)", ink: "#111111", hue: "#9b9b9b", shape: "ring", face: "sans", title: "MONO/NO" },
  { bg: "#0b0b0d", ink: "#f4f4f0", hue: "#f4f4f0", shape: "bars", face: "accent", title: "Night Service" },
  { bg: "#f6c21c", ink: "#1a1205", hue: "#e23b2e", shape: "disc", face: "sans", title: "TALLY" },
  { bg: "linear-gradient(150deg,#1b46c9,#e9eef8 62%)", ink: "#0b1d55", hue: "#f0f3fb", shape: "slab", face: "sans", title: "Design with Verge" },
  { bg: "radial-gradient(circle at 50% 55%,#0f3d33,#04100d 70%)", ink: "#8ff7cf", hue: "#27e3a4", shape: "ring", face: "mono", title: "quill.sys" },
  { bg: "linear-gradient(160deg,#150012,#b0128f 80%)", ink: "#ffe6fb", hue: "#16090f", shape: "pill", face: "sans", title: "SABLE" },
  { bg: "linear-gradient(180deg,#2a1a6a,#e0621d 58%,#f09a3a)", ink: "#fff4e2", hue: "#ffd76a", shape: "bars", face: "mono", title: "COURT 01" },
  { bg: "linear-gradient(180deg,#8b8b8b,#e4e2df)", ink: "#141414", hue: "#b7b2aa", shape: "orb", face: "serif", title: "Pylon" },
  { bg: "radial-gradient(circle at 70% 80%,#2a63c9,#050a18 60%)", ink: "#ffffff", hue: "#6fa6ff", shape: "orb", face: "sans", title: "ORBIT FREIGHT" },
  { bg: "#f4eedd", ink: "#1b1612", hue: "#b3262c", shape: "disc", face: "accent", title: "Table for two" },
  { bg: "#111014", ink: "#e9d9b8", hue: "#c9a35c", shape: "ring", face: "serif", title: "Fable & Co." },
  { bg: "linear-gradient(150deg,#ece6ff,#bfa9ff)", ink: "#2a1a66", hue: "#7c5cff", shape: "arch", face: "serif", title: "Nook" },
  { bg: "#fafaf7", ink: "#0e0e0e", hue: "#0e0e0e", shape: "slab", face: "sans", title: "DRIFT®" },
  { bg: "linear-gradient(170deg,#0e2f1f,#3f7d4d)", ink: "#eaf7df", hue: "#d6f27a", shape: "arch", face: "accent", title: "First Light" },
  { bg: "linear-gradient(140deg,#2b2b33,#0c0c10)", ink: "#f4f4f0", hue: "#ff7a3d", shape: "pill", face: "mono", title: "echo/01" },
];

/**
 * `live` stands in for the original's looping preview videos: the shape keeps
 * moving. Animation pauses whenever its section is off screen (see Motion).
 */
export function Poster({
  n,
  className = "",
  style,
  live = false,
}: {
  n: number;
  className?: string;
  style?: CSSProperties;
  live?: boolean;
}) {
  const index = ((n % POSTERS.length) + POSTERS.length) % POSTERS.length;
  const spec = POSTERS[index];
  return (
    <div
      className={`poster poster--${spec.shape} poster--${spec.face}${live ? " poster--live" : ""} ${className}`}
      style={
        {
          "--poster-bg": spec.bg,
          "--poster-ink": spec.ink,
          "--poster-hue": spec.hue,
          "--live-delay": `${((n * 7) % 11) * -0.37}s`,
          ...style,
        } as CSSProperties
      }
      aria-hidden="true"
    >
      <i className="poster__bar" />
      <i className="poster__shape" />
      <span className="poster__title">{spec.title}</span>
    </div>
  );
}
