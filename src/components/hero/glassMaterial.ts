import * as THREE from "three";

/* ------------------------------------------------------------------ */
/* "Lit-from-within" glass for the PIVOT cube.                         */
/*                                                                     */
/* The key visual's cube isn't shaded like painted plastic: every slab */
/* glows on its own in its own warm hue (cream, gold, amber, orange,  */
/* coral, red), and every edge catches a bright white-pink             */
/* bevel. We keep MeshPhysicalMaterial (for clearcoat reflections of   */
/* the studio environment) and patch its shader to:                    */
/*   - give every slab its own two-tone gradient                       */
/*   - add a self-illumination term so nothing goes dark/grey          */
/*   - add a fake bevel rim + soft inner glow along every box edge     */
/*   - add a lavender fresnel, like the light wrap in the posters      */
/* ------------------------------------------------------------------ */

export type GlassOptions = {
  /** the slab's own two-colour gradient (sRGB hex), from colors[0] to colors[1] along `dir` */
  colors: [string, string];
  /** gradient direction in object space (need not be normalised) */
  dir: [number, number, number];
  /** 0..1, how strong the vertical glass streaks are on this slab */
  streak?: number;
  /** box half-extents (object space) */
  half: [number, number, number];
  /** 0..1, varies the glass streak pattern per slab */
  seed: number;
  /** strength of the self-illumination */
  glow?: number;
  transparent?: boolean;
  opacity?: number;
};

const VERT_PARS = /* glsl */ `
varying vec3 vObjPos;
varying vec3 vObjNormal;
`;

const FRAG_PARS = /* glsl */ `
uniform vec3 uHalf;
uniform vec3 uColA;
uniform vec3 uColB;
uniform vec3 uDir;
uniform float uStreak;
uniform float uSeed;
uniform float uGlow;
varying vec3 vObjPos;
varying vec3 vObjNormal;

vec3 srgb(vec3 c) { return pow(c, vec3(2.2)); }

`;

const FRAG_COLOR = /* glsl */ `
vec3 gN = vObjNormal;
vec3 gA = abs(gN);
vec3 gD = uHalf - abs(vObjPos);
bool gTop = gN.y > 0.5;
bool gBottom = gN.y < -0.5;

// distance to the nearest edge of the current face
float gEdge = gA.x > 0.5 ? min(gD.y, gD.z) : (gA.y > 0.5 ? min(gD.x, gD.z) : min(gD.x, gD.y));

// height inside this slab (0 bottom … 1 top)
float gLy = clamp(vObjPos.y / uHalf.y * 0.5 + 0.5, 0.0, 1.0);

vec3 gCream = srgb(vec3(1.0, 0.95, 0.88));

// this slab's own gradient — the only source of colour, so every layer can hold any hue
float gT = smoothstep(0.0, 1.0, clamp(dot(vObjPos / uHalf, uDir) * 0.5 + 0.5, 0.0, 1.0));
vec3 gSlab = mix(uColA, uColB, gT);
vec3 gBase;
vec3 gRimCol;

if (gTop) {
  // tops keep the slab's own colour, just a little lifted towards the middle of the face
  float centre = smoothstep(0.0, 0.5, gEdge);
  gBase = mix(gSlab, gCream, 0.06 + 0.12 * centre);
  gRimCol = srgb(vec3(1.0, 0.96, 1.0));
} else if (gBottom) {
  // saturated, glowing red underside (lighter, pinker towards the middle)
  float centre = smoothstep(0.0, 0.45, gEdge);
  gBase = mix(srgb(vec3(0.92, 0.07, 0.18)), srgb(vec3(1.0, 0.32, 0.34)), centre * 0.7);
  gBase = mix(gBase, gSlab, 0.3); // patches of orange/coral in the red, like the poster
  gRimCol = srgb(vec3(1.0, 0.55, 0.62));
} else {
  // sides: the slab's own gradient, a touch lighter at the slab's own top
  gBase = mix(gSlab, gCream, smoothstep(0.55, 1.0, gLy) * 0.12);
  // vertical glass streaks (refraction bands) running along each slab
  float u = gA.x > 0.5 ? vObjPos.z : vObjPos.x;
  float s = 0.5 + 0.5 * sin(u * 9.0 + uSeed * 6.2831);
  s *= 0.5 + 0.5 * sin(u * 3.7 - uSeed * 4.0);
  gBase = mix(gBase, gCream, s * s * uStreak * 0.7);
  gRimCol = srgb(vec3(1.0, 0.9, 0.95));
}

float gRim = 1.0 - smoothstep(0.003, 0.022, gEdge);    // crisp bevel highlight
float gBand = 1.0 - smoothstep(0.02, 0.12, gEdge);     // soft inner glow along edges

diffuseColor.rgb = gBase;
vec3 gEmit = gBase * uGlow * (gTop ? 1.15 : 1.12) + gRimCol * (gRim * 0.8 + gBand * 0.07);
`;

const FRAG_EMIT = /* glsl */ `
float gFres = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), 3.0);
totalEmissiveRadiance += gEmit + srgb(vec3(0.93, 0.80, 1.0)) * gFres * 0.35;
`;

export function createGlassMaterial(o: GlassOptions) {
  const material = new THREE.MeshPhysicalMaterial({
    roughness: 0.14,
    metalness: 0,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    specularIntensity: 0.45,
    envMapIntensity: 0.4,
    transparent: o.transparent ?? false,
    opacity: o.opacity ?? 1,
  });
  const uniforms = {
    uHalf: { value: new THREE.Vector3(...o.half) },
    uColA: { value: new THREE.Color(o.colors[0]) },
    uColB: { value: new THREE.Color(o.colors[1]) },
    uDir: { value: new THREE.Vector3(...o.dir).normalize() },
    uStreak: { value: o.streak ?? 0.35 },
    uSeed: { value: o.seed },
    uGlow: { value: o.glow ?? 0.5 },
  };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>\n${VERT_PARS}`)
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvObjPos = position;\nvObjNormal = normal;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${FRAG_PARS}`)
      .replace("#include <color_fragment>", `#include <color_fragment>\n${FRAG_COLOR}`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>\n${FRAG_EMIT}`);
  };
  material.customProgramCacheKey = () => "vaec-glass-v4";
  return material;
}
