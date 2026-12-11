import { Color, MeshPhysicalMaterial } from "three";

/* ------------------------------------------------------------------ */
/* "Lit-from-within" instanced glass material for the PIVOT cube.      */
/*                                                                     */
/* One shared MeshPhysicalMaterial drives every slab and satellite via */
/* per-instance attributes (aHalf, aColA, aColB, aDir, aParams),       */
/* cutting ~36 materials & 2 shader compiles down to 1 single program. */
/* ------------------------------------------------------------------ */

const VERT_PARS = /* glsl */ `
attribute vec3 aHalf;
attribute vec3 aColA;
attribute vec3 aColB;
attribute vec3 aDir;
attribute vec3 aParams;
varying vec3 vObjPos;
varying vec3 vObjNormal;
varying vec3 vHalf;
varying vec3 vColA;
varying vec3 vColB;
varying vec4 vParamsGrad;
`;

const VERT_BEGIN = /* glsl */ `
#include <begin_vertex>
vObjPos = position * aHalf * 2.0;
vObjNormal = normal;
vHalf = aHalf;
vColA = aColA;
vColB = aColB;
vParamsGrad = vec4(aParams, dot(position, aDir) + 0.5);
`;

const FRAG_PARS = /* glsl */ `
varying vec3 vObjPos;
varying vec3 vObjNormal;
varying vec3 vHalf;
varying vec3 vColA;
varying vec3 vColB;
varying vec4 vParamsGrad;

// Precomputed linear RGB constants (avoids 5 pow() calls per pixel)
const vec3 G_CREAM       = vec3(1.0000, 0.8933, 0.7549);
const vec3 G_RIM_TOP     = vec3(1.0000, 0.9141, 1.0000);
const vec3 G_RIM_SIDE    = vec3(1.0000, 0.7931, 0.8933);
const vec3 G_RIM_BOT     = vec3(1.0000, 0.2684, 0.3502);
const vec3 G_BOT_EDGE    = vec3(0.8323, 0.0029, 0.0230);
const vec3 G_BOT_CENTRE  = vec3(1.0000, 0.0815, 0.0933);
const vec3 G_FRESNEL_COL = vec3(0.8524, 0.6121, 1.0000);
`;

const FRAG_COLOR = /* glsl */ `
vec3 gN = vObjNormal;
vec3 gA = abs(gN);
vec3 gD = vHalf - abs(vObjPos);
bool gTop = gN.y > 0.5;
bool gBottom = gN.y < -0.5;

// distance to the nearest edge of the current face
float gEdge = gA.x > 0.5 ? min(gD.y, gD.z) : (gA.y > 0.5 ? min(gD.x, gD.z) : min(gD.x, gD.y));

// height inside this slab (0 bottom … 1 top)
float gLy = clamp(vObjPos.y / vHalf.y * 0.5 + 0.5, 0.0, 1.0);

// per-slab two-tone gradient (dot computed linearly in vertex shader)
float gT = smoothstep(0.0, 1.0, clamp(vParamsGrad.w, 0.0, 1.0));
vec3 gSlab = mix(vColA, vColB, gT);
vec3 gBase;
vec3 gRimCol;

if (gTop) {
  float centre = smoothstep(0.0, 0.5, gEdge);
  gBase = mix(gSlab, G_CREAM, 0.06 + 0.12 * centre);
  gRimCol = G_RIM_TOP;
} else if (gBottom) {
  float centre = smoothstep(0.0, 0.45, gEdge);
  gBase = mix(G_BOT_EDGE, G_BOT_CENTRE, centre * 0.7);
  gBase = mix(gBase, gSlab, 0.3);
  gRimCol = G_RIM_BOT;
} else {
  gBase = mix(gSlab, G_CREAM, smoothstep(0.55, 1.0, gLy) * 0.12);
  float u = gA.x > 0.5 ? vObjPos.z : vObjPos.x;
  float seed = vParamsGrad.y;
  float s = 0.5 + 0.5 * sin(u * 9.0 + seed * 6.2831);
  s *= 0.5 + 0.5 * sin(u * 3.7 - seed * 4.0);
  gBase = mix(gBase, G_CREAM, s * s * vParamsGrad.x * 0.7);
  gRimCol = G_RIM_SIDE;
}

float gRim = 1.0 - smoothstep(0.003, 0.022, gEdge);
float gBand = 1.0 - smoothstep(0.02, 0.12, gEdge);

diffuseColor.rgb = gBase;
vec3 gEmit = gBase * vParamsGrad.z * (gTop ? 1.15 : 1.12) + gRimCol * (gRim * 0.8 + gBand * 0.07);
`;

const FRAG_EMIT = /* glsl */ `
float gFres = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), 3.0);
totalEmissiveRadiance += gEmit + G_FRESNEL_COL * gFres * 0.35;
`;

/** Convert an sRGB hex string to Three.js linear RGB components. */
export function hexToLinear(hex: string, target: Color): [number, number, number] {
  target.set(hex);
  return [target.r, target.g, target.b];
}

export function createInstancedGlassMaterial() {
  const material = new MeshPhysicalMaterial({
    roughness: 0.14,
    metalness: 0,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    specularIntensity: 0.45,
    envMapIntensity: 0.4,
  });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>\n${VERT_PARS}`)
      .replace("#include <begin_vertex>", VERT_BEGIN);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${FRAG_PARS}`)
      .replace("#include <color_fragment>", `#include <color_fragment>\n${FRAG_COLOR}`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>\n${FRAG_EMIT}`);
  };
  material.customProgramCacheKey = () => "vaec-glass-instanced-v5";
  return material;
}
