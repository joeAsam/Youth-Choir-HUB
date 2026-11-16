"use client";

import { useEffect, useRef } from "react";
import { MARK_PATH } from "./ui";

/*
 * "How much should a website be?" — a scroll-scrubbed WebGL scene, staged like the
 * original's money/paper section:
 *   intro (first 1.6 viewports): the question fades, the note's mark glows, the note
 *     is revealed full-frame, then tumbles back into the scene.
 *   stage (the rest, p 0→1): notes fall and burn with embers ("Studios charge"),
 *     "$5,000", the notes come back as curling shredded ribbons ("while you / spend
 *     1% of it", "for a finished Website"), then dust and the closing line.
 * The note art is drawn on a canvas at runtime; nothing is loaded from elsewhere.
 */

type Three = typeof import("three");

const smooth = (a: number, b: number, v: number) => {
  const x = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return x * x * (3 - 2 * x);
};
const window01 = (v: number, a: number, b: number, fade = 0.04) =>
  Math.min(smooth(a, a + fade, v), 1 - smooth(b - fade, b, v));

/* ---------------------------------------------------------------- note art -- */

const NOTE_W = 2048;
const NOTE_H = 872;
const INK = "#2e4a37";

function rand(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function drawMark(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number, color: string) {
  const path = new Path2D(MARK_PATH);
  ctx.save();
  ctx.translate(cx - size / 2, cy - size / 2);
  ctx.scale(size / 12, size / 12);
  ctx.fillStyle = color;
  ctx.fill(path);
  ctx.restore();
}

function guillocheBand(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, waves: number) {
  ctx.save();
  ctx.strokeStyle = INK;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 1.4;
  for (let k = 0; k < 7; k += 1) {
    ctx.beginPath();
    for (let i = 0; i <= w; i += 4) {
      const t = (i / w) * Math.PI * 2 * waves;
      const yy = y + h / 2 + Math.sin(t + k * 0.9) * (h / 2 - 3) * Math.cos(t * 0.13 + k);
      if (i === 0) ctx.moveTo(x + i, yy);
      else ctx.lineTo(x + i, yy);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function rosette(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.3;
  ctx.globalAlpha = 0.8;
  for (let k = 0; k < 48; k += 1) {
    ctx.rotate(Math.PI / 24);
    ctx.beginPath();
    ctx.ellipse(r * 0.45, 0, r * 0.55, r * 0.22, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function fitText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number) {
  const w = ctx.measureText(text).width;
  ctx.save();
  ctx.translate(x, y);
  if (w > maxWidth) ctx.scale(maxWidth / w, 1);
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

function drawNote(ctx: CanvasRenderingContext2D) {
  const r = rand(49);
  const paper = ctx.createLinearGradient(0, 0, NOTE_W, NOTE_H);
  paper.addColorStop(0, "#ece6d1");
  paper.addColorStop(0.5, "#e2dcc4");
  paper.addColorStop(1, "#d6cfb4");
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, NOTE_W, NOTE_H);
  for (let i = 0; i < 18; i += 1) {
    const g = ctx.createRadialGradient(r() * NOTE_W, r() * NOTE_H, 0, r() * NOTE_W, r() * NOTE_H, 120 + r() * 260);
    g.addColorStop(0, "rgba(120,96,40,0.10)");
    g.addColorStop(1, "rgba(120,96,40,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, NOTE_W, NOTE_H);
  }
  ctx.strokeStyle = "rgba(90,80,50,0.08)";
  for (let i = 0; i < 2600; i += 1) {
    const x = r() * NOTE_W;
    const y = r() * NOTE_H;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (r() - 0.5) * 16, y + (r() - 0.5) * 6);
    ctx.stroke();
  }

  ctx.strokeStyle = INK;
  ctx.lineWidth = 16;
  ctx.strokeRect(34, 34, NOTE_W - 68, NOTE_H - 68);
  ctx.lineWidth = 3;
  ctx.strokeRect(64, 64, NOTE_W - 128, NOTE_H - 128);
  guillocheBand(ctx, 70, 70, NOTE_W - 140, 46, 46);
  guillocheBand(ctx, 70, NOTE_H - 116, NOTE_W - 140, 46, 46);

  ctx.fillStyle = INK;
  ctx.textAlign = "center";
  ctx.font = "700 112px Georgia, serif";
  fitText(ctx, "PROMPTFOUNDRY BUILD CREDIT", NOTE_W / 2, 238, 1560);
  ctx.font = "600 34px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText("GOOD FOR ONE FINISHED WEBSITE,", 150, 318);
  ctx.fillText("SOURCE CODE INCLUDED", 230, 360);

  rosette(ctx, 420, 520, 140, INK);
  ctx.fillStyle = INK;
  ctx.textAlign = "center";
  ctx.font = "700 120px Georgia, serif";
  ctx.fillText("P", 420, 562);

  ctx.font = "500 70px 'Courier New', monospace";
  ctx.fillStyle = "#7a6630";
  ctx.textAlign = "right";
  ctx.fillText("PF 2026 0049 A", NOTE_W - 150, 340);
  ctx.textAlign = "left";
  ctx.fillText("PF 2026 0049 A", 120, 690);

  ctx.save();
  ctx.lineWidth = 7;
  ctx.strokeStyle = INK;
  ctx.globalAlpha = 0.85;
  ctx.font = "700 330px Georgia, serif";
  ctx.textAlign = "center";
  ctx.strokeText("5K", NOTE_W - 400, 640);
  ctx.restore();
  rosette(ctx, NOTE_W - 400, 520, 118, "#2f7d4f");

  const ox = NOTE_W / 2;
  const oy = 505;
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(ox, oy, 230, 300, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#efeadb";
  ctx.fill();
  ctx.lineWidth = 22;
  ctx.strokeStyle = INK;
  ctx.globalAlpha = 0.9;
  ctx.stroke();
  ctx.lineWidth = 2;
  for (let k = 0; k < 6; k += 1) {
    ctx.beginPath();
    ctx.ellipse(ox, oy, 246 + k * 5, 316 + k * 5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  drawMark(ctx, ox, oy, 300, "#5b3fd6");

  ctx.fillStyle = INK;
  ctx.font = "700 92px Georgia, serif";
  ctx.textAlign = "center";
  fitText(ctx, "FIVE THOUSAND IN STUDIO FEES", NOTE_W / 2, NOTE_H - 150, 1380);

  ctx.strokeStyle = "#1d2a22";
  ctx.lineWidth = 4;
  for (const [sx, label] of [
    [470, "Head of Studio"],
    [NOTE_W - 560, "Keeper of Prompts"],
  ] as const) {
    ctx.beginPath();
    ctx.moveTo(sx - 150, 640);
    for (let i = 0; i < 9; i += 1) ctx.quadraticCurveTo(sx - 120 + i * 32, 600 + (i % 2) * 70, sx - 100 + i * 34, 640);
    ctx.stroke();
    ctx.font = "italic 30px Georgia, serif";
    ctx.fillStyle = "#1d2a22";
    ctx.fillText(label, sx, 692);
  }

  ctx.font = "700 64px Georgia, serif";
  ctx.fillStyle = INK;
  for (const [x, y] of [
    [150, 170],
    [NOTE_W - 150, 170],
    [150, NOTE_H - 150],
    [NOTE_W - 150, NOTE_H - 150],
  ]) {
    ctx.strokeRect(x - 66, y - 62, 132, 86);
    ctx.fillText("5K", x, y);
  }
}

function makeCanvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

/* ----------------------------------------------------------------- shaders -- */

const NOISE = /* glsl */ `
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p); vec2 f = fract(p); vec2 u = f*f*(3.0-2.0*f);
  return mix(mix(hash(i), hash(i+vec2(1.0,0.0)), u.x), mix(hash(i+vec2(0.0,1.0)), hash(i+vec2(1.0,1.0)), u.x), u.y);
}
float fbm(vec2 p){ float v = 0.0; float a = 0.5; for(int i=0;i<5;i++){ v += a*noise(p); p *= 2.03; a *= 0.5; } return v; }
`;

const NOTE_VERT = /* glsl */ `
uniform float uCurl; uniform float uFlutter; uniform float uTime; uniform float uPhase;
varying vec2 vUv; varying float vShade;
void main(){
  vUv = uv;
  vec3 p = position;
  float bend = sin(uv.x * 3.14159) * uCurl;
  float wave = sin(uv.x * 6.0 + uTime * 3.1 + uPhase) * uFlutter * (0.4 + uv.y);
  p.z += bend + wave;
  vShade = 0.86 + 0.14 * cos(uv.x * 6.0 + uTime * 3.1 + uPhase) * sign(uFlutter + 0.0001);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;

const NOTE_FRAG = /* glsl */ `
uniform sampler2D uMap; uniform float uBurn; uniform float uReveal; uniform float uAlpha; uniform float uSeed;
varying vec2 vUv; varying float vShade;
${NOISE}
void main(){
  vec4 tex = texture2D(uMap, vUv);
  vec3 col = tex.rgb * vShade;
  col = mix(col * vec3(0.55, 0.38, 0.7) + vec3(0.08, 0.02, 0.12), col, uReveal);
  float n = fbm(vUv * vec2(4.0, 2.0) + uSeed);
  float edgeDist = min(min(vUv.x, 1.0 - vUv.x) * 2.35, min(vUv.y, 1.0 - vUv.y));
  float burnField = n * 0.75 + edgeDist * 0.9;
  float front = uBurn * 1.15 - burnField;
  if (front > 0.0) discard;
  float glow = smoothstep(-0.07, 0.0, front);
  float char = smoothstep(-0.2, -0.05, front);
  col = mix(col, vec3(0.16, 0.1, 0.06), char * 0.85);
  col += vec3(1.0, 0.52, 0.14) * glow * 2.2;
  gl_FragColor = vec4(col, tex.a * uAlpha);
  #include <colorspace_fragment>
}`;

const RIBBON_VERT = /* glsl */ `
uniform float uTime; uniform float uTurns; uniform float uRadius; uniform float uPhase; uniform float uSpeed;
varying vec2 vUv; varying float vShade;
void main(){
  vUv = uv;
  float u = uv.x;
  float a = u * uTurns * 6.28318 + uTime * uSpeed + uPhase;
  vec3 p = position;
  float r = uRadius * (0.35 + 0.65 * sin(u * 3.14159));
  p.y += sin(a) * r + sin(u * 9.0 + uTime * 1.3 + uPhase) * 0.05;
  p.z += cos(a) * r;
  vShade = 0.58 + 0.42 * abs(cos(a));
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;

const RIBBON_FRAG = /* glsl */ `
uniform sampler2D uMap; uniform vec4 uRegion; uniform vec3 uTint; uniform float uAlpha; uniform float uTeeth;
varying vec2 vUv; varying float vShade;
void main(){
  vec2 st = vec2(uRegion.x + vUv.x * uRegion.z, uRegion.y + vUv.y * uRegion.w);
  vec3 col = texture2D(uMap, st).rgb;
  col = mix(col, uTint, 0.42) * vShade;
  float teeth = abs(fract(vUv.x * 90.0) - 0.5) * 2.0;
  if (uTeeth > 0.5 && vUv.y > 0.82 + teeth * 0.18) discard;
  gl_FragColor = vec4(col, uAlpha);
  #include <colorspace_fragment>
}`;

const POINT_VERT = /* glsl */ `
attribute float aSize; attribute float aSeed;
uniform float uTime; uniform float uRise; uniform float uPixel;
varying float vFlicker;
void main(){
  vec3 p = position;
  p.y = mod(p.y + uTime * uRise * (0.4 + aSeed) + 6.0, 12.0) - 6.0;
  p.x += sin(uTime * 0.6 + aSeed * 30.0) * 0.18;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = aSize * uPixel * (8.0 / -mv.z);
  vFlicker = 0.6 + 0.4 * sin(uTime * (3.0 + aSeed * 5.0) + aSeed * 40.0);
  gl_Position = projectionMatrix * mv;
}`;

const POINT_FRAG = /* glsl */ `
uniform vec3 uColor; uniform float uAlpha;
varying float vFlicker;
void main(){
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d);
  gl_FragColor = vec4(uColor * (0.8 + vFlicker * 0.4), a * uAlpha * vFlicker);
}`;

/* ------------------------------------------------------------------- scene -- */

async function mountScene(canvas: HTMLCanvasElement, section: HTMLElement, signal: AbortSignal) {
  const THREE: Three = await import("three");
  if (signal.aborted) return () => {};

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(window.innerWidth <= 768 ? 40 : 30, 1, 0.1, 60);
  camera.position.set(0, 0, 10);

  const noteCanvas = makeCanvas(NOTE_W, NOTE_H);
  drawNote(noteCanvas.getContext("2d")!);
  const noteTex = new THREE.CanvasTexture(noteCanvas);
  noteTex.colorSpace = THREE.SRGBColorSpace;
  noteTex.anisotropy = 8;
  const markCanvas = makeCanvas(NOTE_W, NOTE_H);
  drawMark(markCanvas.getContext("2d")!, NOTE_W / 2, 505, 300, "#b490ff");
  const markTex = new THREE.CanvasTexture(markCanvas);
  markTex.colorSpace = THREE.SRGBColorSpace;

  const NW = 4;
  const NH = NW * (NOTE_H / NOTE_W);
  const noteGeo = new THREE.PlaneGeometry(NW, NH, 48, 18);

  type Note = {
    mesh: InstanceType<Three["Mesh"]>;
    mat: InstanceType<Three["ShaderMaterial"]>;
    x: number;
    z: number;
    spin: number;
    tilt: number;
    delay: number;
    scale: number;
  };
  const notes: Note[] = [];
  const NOTE_SPECS = [
    { x: 0.1, z: 1.2, spin: -0.5, tilt: 0.45, delay: 0, scale: 1.5 },
    { x: -2.7, z: 0.4, spin: 1.5, tilt: -0.3, delay: 0.04, scale: 1.25 },
    { x: 2.6, z: 0.6, spin: -1.4, tilt: 0.2, delay: 0.08, scale: 1.3 },
    { x: -1.1, z: -1.2, spin: 0.3, tilt: 0.7, delay: 0.14, scale: 1.05 },
    { x: 1.9, z: -1.6, spin: 2.6, tilt: -0.6, delay: 0.2, scale: 1.05 },
    { x: 0.5, z: 3.6, spin: 0.06, tilt: -0.2, delay: 0.0, scale: 1.7 },
  ];
  NOTE_SPECS.forEach((spec, i) => {
    const mat = new THREE.ShaderMaterial({
      vertexShader: NOTE_VERT,
      fragmentShader: NOTE_FRAG,
      transparent: true,
      side: THREE.DoubleSide,
      uniforms: {
        uMap: { value: noteTex },
        uBurn: { value: 0 },
        uReveal: { value: 1 },
        uAlpha: { value: 1 },
        uSeed: { value: i * 3.7 },
        uCurl: { value: 0 },
        uFlutter: { value: 0 },
        uTime: { value: 0 },
        uPhase: { value: i * 1.9 },
      },
    });
    const mesh = new THREE.Mesh(noteGeo, mat);
    scene.add(mesh);
    notes.push({ mesh, mat, ...spec });
  });

  const markMat = new THREE.MeshBasicMaterial({ map: markTex, transparent: true, depthWrite: false });
  const markMesh = new THREE.Mesh(new THREE.PlaneGeometry(NW, NH), markMat);
  scene.add(markMesh);

  // Shredded ribbons
  type Ribbon = {
    mesh: InstanceType<Three["Mesh"]>;
    mat: InstanceType<Three["ShaderMaterial"]>;
    home: InstanceType<Three["Vector3"]>;
    rot: InstanceType<Three["Euler"]>;
    drift: number;
  };
  const ribbons: Ribbon[] = [];
  const rr = rand(7);
  const tints = [new THREE.Color("#a9b8a2"), new THREE.Color("#d5dccf"), new THREE.Color("#8ea18a"), new THREE.Color("#bfcab8")];
  const clumps = [
    [-2.3, 1.1],
    [0.3, 0.7],
    [2.1, -0.7],
    [-0.7, -1.5],
    [2.6, 1.6],
  ];
  for (let i = 0; i < 38; i += 1) {
    const len = 0.9 + rr() * 1.6;
    const width = 0.11 + rr() * 0.17;
    const geo = new THREE.PlaneGeometry(len, width, 90, 1);
    const mat = new THREE.ShaderMaterial({
      vertexShader: RIBBON_VERT,
      fragmentShader: RIBBON_FRAG,
      side: THREE.DoubleSide,
      transparent: true,
      uniforms: {
        uMap: { value: noteTex },
        uRegion: { value: new THREE.Vector4(rr() * 0.5, 0.05 + rr() * 0.8, 0.3 + rr() * 0.3, 0.06 + rr() * 0.08) },
        uTint: { value: tints[i % tints.length] },
        uAlpha: { value: 0 },
        uTeeth: { value: rr() > 0.65 ? 1 : 0 },
        uTime: { value: 0 },
        uTurns: { value: 0.6 + rr() * 1.4 },
        uRadius: { value: 0.1 + rr() * 0.2 },
        uPhase: { value: rr() * 6.28 },
        uSpeed: { value: 0.4 + rr() * 0.9 },
      },
    });
    const mesh = new THREE.Mesh(geo, mat);
    const [cx, cy] = clumps[i % clumps.length];
    const angle = rr() * Math.PI * 2;
    const radius = rr() * 1.1;
    const home = new THREE.Vector3(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius * 0.8, -2 + rr() * 4.5);
    const rot = new THREE.Euler(rr() * 6.28, rr() * 6.28, rr() * 6.28);
    mesh.visible = false;
    scene.add(mesh);
    ribbons.push({ mesh, mat, home, rot, drift: rr() });
  }

  // Embers and dust
  const makePoints = (count: number, color: string, rise: number, spread: number, size: [number, number], seed: number) => {
    const r = rand(seed);
    const pos = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const seeds = new Float32Array(count);
    for (let i = 0; i < count; i += 1) {
      pos[i * 3] = (r() - 0.5) * spread * 1.6;
      pos[i * 3 + 1] = (r() - 0.5) * 12;
      pos[i * 3 + 2] = (r() - 0.5) * spread - 1;
      sizes[i] = size[0] + r() * (size[1] - size[0]);
      seeds[i] = r();
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
    const mat = new THREE.ShaderMaterial({
      vertexShader: POINT_VERT,
      fragmentShader: POINT_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uRise: { value: rise },
        uPixel: { value: renderer.getPixelRatio() },
        uColor: { value: new THREE.Color(color) },
        uAlpha: { value: 0 },
      },
    });
    const pts = new THREE.Points(geo, mat);
    scene.add(pts);
    return mat;
  };
  const embers = makePoints(420, "#ff9a3c", 0.9, 9, [3, 9], 11);
  const dust = makePoints(130, "#ffffff", 0.08, 11, [3, 10], 23);

  const resize = () => {
    const w = section.clientWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w <= 768 ? 40 : 30;
    camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener("resize", resize);

  // Distance at which the note fills the frame width.
  const fillDistance = () => {
    const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    // About 80% of the note across and 85% of it down, like the original close-up.
    return NW / (1.25 * 2 * halfH * camera.aspect);
  };

  let inView = false;
  let frame = 0;
  let time = 0;
  let revealed = 0;
  let last = performance.now();
  canvas.classList.add("is-ready");

  const render = () => {
    frame = 0;
    if (signal.aborted || !inView || document.hidden) return;
    const now = performance.now();
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    time += dt;

    const rect = section.getBoundingClientRect();
    const vh = window.innerHeight;
    const scroll = Math.max(0, -rect.top);
    const introDistance = vh * 1.6;
    const intro = Math.min(1, scroll / introDistance);
    revealed += ((intro > 0.05 ? 1 : 0) - revealed) * (1 - Math.exp(-dt * 3.2));
    const reveal = smooth(0, 1, revealed);
    const handoff = smooth(0.72, 1, intro);
    const p = Math.min(1, Math.max(0, (scroll - introDistance) / Math.max(1, section.offsetHeight - vh - introDistance)));
    section.style.setProperty("--mp-intro", intro.toFixed(4));
    section.style.setProperty("--mp-p", p.toFixed(4));
    canvas.style.visibility = rect.top >= vh ? "hidden" : "visible";

    camera.position.set(Math.sin(time * 0.21) * 0.08, Math.cos(time * 0.17) * 0.06, 10 - smooth(0.4, 0.9, p) * 2.4);
    camera.lookAt(0, 0, 0);

    // Notes: intro framing, then a burning fall.
    const fill = fillDistance();
    notes.forEach((n, i) => {
      const local = Math.min(1, Math.max(0, (p - n.delay * 0.35) / 0.36));
      const fallY = i === 5 ? -2.9 + local * 0.9 - smooth(0.7, 1, local) * 3 : 3.4 - local * 7.6;
      const burn = smooth(0.04 + n.delay * 0.3, 0.3 + n.delay * 0.25, p);
      n.mat.uniforms.uTime.value = time;
      n.mat.uniforms.uBurn.value = burn;
      n.mat.uniforms.uCurl.value = 0.25 + local * 0.5;
      n.mat.uniforms.uFlutter.value = 0.12 + local * 0.08;
      const pos = new THREE.Vector3(n.x + Math.sin(time * 0.8 + i) * 0.2 * local, fallY, n.z);
      const rot = new THREE.Euler(n.tilt + local * 1.1, Math.sin(time * 0.5 + i) * 0.4, n.spin + local * 1.4 * (i % 2 ? 1 : -1));
      let scale = n.scale * (camera.aspect < 1 ? 0.55 : 0.82);
      let alpha = p > 0 || i === 0 ? 1 : 0;
      if (i === 0) {
        const introPos = new THREE.Vector3(0, 0, 10 - fill);
        const introRot = new THREE.Euler(0, 0, 0);
        const k = p > 0 ? 1 : handoff;
        pos.lerpVectors(introPos, p > 0 ? pos : new THREE.Vector3(0.6, 1.4, -0.5), k);
        rot.set(
          THREE.MathUtils.lerp(introRot.x, rot.x, k),
          THREE.MathUtils.lerp(introRot.y, rot.y, k),
          THREE.MathUtils.lerp(introRot.z, rot.z, k),
        );
        scale = THREE.MathUtils.lerp(1, n.scale * (camera.aspect < 1 ? 0.55 : 0.82), k);
        n.mat.uniforms.uReveal.value = reveal;
        n.mat.uniforms.uCurl.value = THREE.MathUtils.lerp(0, n.mat.uniforms.uCurl.value, k);
        n.mat.uniforms.uFlutter.value = THREE.MathUtils.lerp(0.015, n.mat.uniforms.uFlutter.value, k);
        alpha = Math.max(reveal, 0.0001);
        markMesh.position.copy(introPos);
        markMat.opacity = (1 - reveal) * (1 - handoff);
        markMesh.visible = markMat.opacity > 0.002;
      } else if (p <= 0) {
        alpha = 0;
      }
      n.mat.uniforms.uAlpha.value = alpha;
      n.mesh.visible = alpha > 0.001 && burn < 0.999 && local < 1;
      n.mesh.position.copy(pos);
      n.mesh.rotation.copy(rot);
      n.mesh.scale.setScalar(scale);
    });

    embers.uniforms.uTime.value = time;
    embers.uniforms.uAlpha.value = Math.min(smooth(0.03, 0.08, p), 1 - smooth(0.3, 0.4, p));
    dust.uniforms.uTime.value = time;
    dust.uniforms.uAlpha.value = smooth(0.32, 0.45, p) * 0.75;

    // Ribbons burst out of the centre, swirl, then fall away.
    const show = smooth(0.4, 0.5, p);
    const leave = smooth(0.84, 0.94, p);
    ribbons.forEach((rb, i) => {
      rb.mat.uniforms.uTime.value = time;
      rb.mat.uniforms.uAlpha.value = show * (1 - leave);
      rb.mesh.visible = show > 0.001 && leave < 0.999;
      if (!rb.mesh.visible) return;
      const burst = 0.25 + 0.75 * show;
      rb.mesh.position.set(
        rb.home.x * burst + Math.sin(time * 0.3 + i) * 0.15,
        rb.home.y * burst + Math.cos(time * 0.25 + i * 1.3) * 0.15 - leave * (3 + rb.drift * 3),
        rb.home.z + smooth(0.5, 0.86, p) * (1.5 + rb.drift * 2),
      );
      rb.mesh.rotation.set(rb.rot.x + time * 0.12 * (rb.drift - 0.5), rb.rot.y + time * 0.08, rb.rot.z + time * 0.1 * (0.5 - rb.drift));
    });

    renderer.render(scene, camera);
    frame = requestAnimationFrame(render);
  };

  const sync = () => {
    if (signal.aborted) return;
    if (inView && !document.hidden) {
      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(render);
      }
    } else if (frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  };
  const io = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    sync();
  });
  io.observe(section);
  document.addEventListener("visibilitychange", sync);

  return () => {
    io.disconnect();
    document.removeEventListener("visibilitychange", sync);
    window.removeEventListener("resize", resize);
    if (frame) cancelAnimationFrame(frame);
    scene.traverse((o) => {
      const m = o as InstanceType<Three["Mesh"]>;
      m.geometry?.dispose?.();
      const mats = Array.isArray(m.material) ? m.material : [m.material];
      mats.forEach((mt) => mt?.dispose?.());
    });
    noteTex.dispose();
    markTex.dispose();
    renderer.dispose();
  };
}

export function MoneyScene() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = section.current;
    const cv = canvas.current;
    if (!el || !cv || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const controller = new AbortController();
    let dispose: (() => void) | undefined;
    const near = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        near.disconnect();
        mountScene(cv, el, controller.signal)
          .then((d) => {
            if (controller.signal.aborted) d();
            else dispose = d;
          })
          .catch((error) => {
            el.dataset.renderError = "true";
            console.error("Money scene failed", error);
          });
      },
      { rootMargin: "75% 0px" },
    );
    near.observe(el);
    return () => {
      controller.abort();
      near.disconnect();
      dispose?.();
    };
  }, []);

  return (
    <section ref={section} className="money" aria-label="What a website costs">
      <div className="money__stage">
        <canvas ref={canvas} className="money__canvas" aria-hidden="true" />
        <div className="money__q" aria-hidden="true">
          <p>How much should</p>
          <h2>a website be?</h2>
        </div>
        <div className="money__lines" aria-hidden="true">
          <p className="ml ml--1">
            <span className="ml__serif">Studios</span>
            <span className="ml__accent">charge</span>
          </p>
          <p className="ml ml--2">
            <span className="ml__accent">$5,000</span>
          </p>
          <p className="ml ml--3a">
            <span className="ml__serif ml__sm">while</span>
            <span className="ml__serif">you</span>
          </p>
          <p className="ml ml--3b">
            <span className="ml__serif ml__sm">spend</span>
            <span className="ml__accent">1% of it</span>
          </p>
          <p className="ml ml--4a">
            <span className="ml__serif ml__sm">for a</span>
            <span className="ml__serif">finished</span>
          </p>
          <p className="ml ml--4b">
            <span className="ml__accent">Website</span>
          </p>
          <p className="ml ml--5a">
            <span className="ml__serif">and that&rsquo;s</span>
          </p>
          <p className="ml ml--5b">
            <span className="ml__accent">PromptFoundry</span>
          </p>
        </div>
        <p className="sr-only">
          Studios charge $5,000 for a website. With PromptFoundry you spend about 1% of that
          for a finished site.
        </p>
      </div>
    </section>
  );
}
