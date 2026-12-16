import { MAX_LIGHTS, MAX_FLASHES } from './options.js';
const SLOTS = MAX_LIGHTS + MAX_FLASHES;

// World space is in art pixels: x right, y up the screen, z towards you.
// The camera is oblique (screenY = y + z), so you see the top AND the front,
// and one texel on the top face is always exactly one pixel.

export const VERT = `#version 300 es
void main(){ gl_Position = vec4(vec2((gl_VertexID << 1) & 2, gl_VertexID & 2) * 2. - 1., 0., 1.); }`;

const SCENE = `#version 300 es
precision highp float;
precision highp int;
uniform vec4 uBase;   // housing footprint: centre, half size
uniform vec4 uHole;   // the recess cut into the housing
uniform vec4 uCap;    // the moving part
uniform vec3 uRadii;  // corner radii: housing, recess, cap
uniform vec2 uBaseZ;  // housing height, recess floor height
uniform float uTop;   // current height of the cap's top face
uniform float uZ;     // just above the tallest the shape ever gets
const float BEVEL = 1.6;
const vec3 RAY = vec3(0., .70710678, -.70710678);

float roundRect(vec2 p, vec2 b, float r){
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r;
}
float slab(float d, float dz, float r){
  vec2 q = vec2(d, dz) + r;
  return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r;
}
float capDist(vec3 p){
  return slab(roundRect(p.xy - uCap.xy, uCap.zw, uRadii.z), p.z - uTop, BEVEL);
}
float baseDist(vec3 p){
  float outer = slab(roundRect(p.xy - uBase.xy, uBase.zw, uRadii.x), p.z - uBaseZ.x, .8);
  float hole = roundRect(p.xy - uHole.xy, uHole.zw, uRadii.y);
  return max(outer, -max(hole, uBaseZ.y - p.z));
}
float scene(vec3 p){ return min(capDist(p), baseDist(p)); }
`;

export const GEOMETRY = SCENE + `
layout(location=0) out vec4 oNormal;  // xyz normal, a = part id
layout(location=1) out vec4 oDepth;   // rg depth, b = occlusion
vec3 normalAt(vec3 p){
  vec2 e = vec2(.15, -.15);
  return normalize(e.xyy*scene(p+e.xyy) + e.yyx*scene(p+e.yyx) + e.yxy*scene(p+e.yxy) + e.xxx*scene(p+e.xxx));
}
void main(){
  vec3 ro = vec3(gl_FragCoord.x, gl_FragCoord.y - uZ, uZ);
  float t = 0.; bool hit = false;
  for (int i = 0; i < 56; i++){
    float d = scene(ro + RAY * t);
    if (d < .01) { hit = true; break; }
    t += d;
    if (t > (uZ * 1.41421356)) break;
  }
  hit = hit && t < (uZ * 1.41421356);
  if (!hit) t = (uZ * 1.41421356);
  vec3 p = ro + RAY * t;
  vec3 n = hit ? normalAt(p) : vec3(0., 0., 1.);
  float id = hit ? (capDist(p) < baseDist(p) ? 2. : 1.) : 0.;
  float occ = 0., w = .5;
  for (int i = 1; i <= 5; i++){
    float h = float(i) * .8;
    occ += max(0., h - min(scene(p + n * h), h)) * w;
    w *= .7;
  }
  float d16 = floor(t / (uZ * 1.41421356) * 65535. + .5);
  oNormal = vec4(n * .5 + .5, id / 255.);
  oDepth = vec4(floor(d16 / 256.) / 255., mod(d16, 256.) / 255., clamp(1. - occ * .3, 0., 1.), 1.);
}`;

export const LIGHTING = SCENE + `
uniform highp sampler2D uG0, uG1, uLabel;
uniform int uLights;
uniform vec3 uLightPos[${SLOTS}], uLightCol[${SLOTS}];
uniform float uLightRange[${SLOTS}];
uniform float uAmbient, uShades, uDither, uDisabled, uPower;
uniform vec3 uColor, uAccent, uInk, uLit;
uniform vec4 uSurface;    // metal, rough, grain, bump
uniform float uWear;
uniform int uTexture, uText;
uniform float uTextDepth;
uniform vec2 uCapSize, uOrigin;
uniform float uDome;      // 1 = crowned like a key, 0 = flat like a panel
uniform vec2 uFill;       // lit stretch of the recess floor, left and right x
uniform int uCutout;       // 1 = only the letters are solid, the rest is see-through
uniform vec2 uLines;       // where the first line of letters starts, and the distance between lines
uniform int uWall;         // visible height of the letters' walls
uniform int uSkin;         // 1 = the housing is made of the material too
uniform float uSegment;   // width of one lit segment, 0 = continuous
uniform float uGlow;      // light spilled on the page around a lamp
out vec4 oColor;

float hash(vec2 p){
  vec3 q = fract(vec3(p.xyx) * .1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
}
// 0..1 surface pattern; also used as the bump height.
float pattern(vec2 p, int kind){
  if (kind == 1) return noise(vec2(p.x * .07, p.y * 1.7)) * .65 + noise(vec2(p.x * .3 + 9., p.y * 2.3)) * .35;
  if (kind == 2) {
    float a = noise(p * .16) * .5 + noise(p * .42 + 7.) * .3 + hash(p) * .2;
    float crack = smoothstep(.045, .0, abs(noise(p * .12 + 31.) - .5));
    return clamp(1. - a - .25 + crack * .55, 0., 1.);
  }
  if (kind == 3) {
    float y = p.y + noise(vec2(p.x * .05, p.y * .12)) * 5.;
    return clamp(pow(noise(vec2(p.x * .025, y * .55)), 1.6) * 1.1 + noise(vec2(p.x * .12, p.y * 2.1)) * .3 - .05, 0., 1.);
  }
  return noise(p * .35) * .5 + hash(p) * .5;
}

float shadow(vec3 p, vec3 l){
  float lit = 1., t = .4;
  for (int i = 0; i < 22; i++){
    vec3 q = p + l * t;
    if (q.z > uZ) break;
    float h = scene(q);
    if (h < .02) return 0.;
    lit = min(lit, 7. * h / t);
    t += clamp(h, .35, 5.);
  }
  return lit;
}

// A simple studio: dark floor, cool ceiling, one diagonal strip light.
vec3 studio(vec3 r, float rough){
  vec3 c = mix(vec3(.17, .15, .14), vec3(.36, .41, .5), smoothstep(-.3, 1., r.z));
  float band = abs(r.x * .8 + r.y * .55 - .52);
  return c + vec3(1., .97, .9) * (1. - smoothstep(0., .1 + rough * .7, band)) * mix(1.5, .25, rough);
}

float labelAt(ivec2 c){
  if (any(lessThan(c, ivec2(0))) || any(greaterThanEqual(c, ivec2(uCapSize)))) return 0.;
  return texelFetch(uLabel, c, 0).r;
}
float labelHeight(ivec2 c){ return labelAt(c) * (uText == 1 ? uTextDepth : -uTextDepth); }

// Letters shade each other and the face they sit on.
float letterShadow(ivec2 c, float from, vec3 l){
  float run = length(l.xy) + 1e-3;
  float rise = max(l.z / run, .75) * .7;    // a distant lamp would smear them
  for (int k = 1; k <= 7; k++){
    float need = from + float(k) * rise + .05;
    if (need > uTextDepth) break;
    if (labelHeight(c + ivec2(round(l.xy / run * float(k)))) > need) return .18;
  }
  return 1.;
}

const mat4 BAYER = mat4(0.,12.,3.,15., 8.,4.,11.,7., 2.,14.,1.,13., 10.,6.,9.,5.);

vec3 toLab(vec3 c){
  vec3 l = pow(max(vec3(
    dot(c, vec3(.4122214708,.5363325363,.0514459929)),
    dot(c, vec3(.2119034982,.6806995451,.1073969566)),
    dot(c, vec3(.0883024619,.2817188376,.6299787005))), 0.), vec3(1./3.));
  return vec3(dot(l, vec3(.2104542553,.7936177850,-.0040720468)),
              dot(l, vec3(1.9779984951,-2.4285922050,.4505937099)),
              dot(l, vec3(.0259040371,.7827717662,-.8086757660)));
}
vec3 fromLab(vec3 c){
  vec3 l = vec3(c.x + .3963377774*c.y + .2158037573*c.z,
                c.x - .1055613458*c.y - .0638541728*c.z,
                c.x - .0894841775*c.y - 1.2914855480*c.z);
  l = l*l*l;
  return vec3(dot(l, vec3(4.0767416621,-3.3077115913,.2309699292)),
              dot(l, vec3(-1.2684380046,2.6097574011,-.3413193965)),
              dot(l, vec3(-.0041960863,-.7034186147,1.7076147010)));
}
vec3 toSrgb(vec3 c){
  c = clamp(c, 0., 1.);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1./2.4)) - .055, step(.0031308, c));
}
float depthOf(vec4 g){ return (g.r * 65280. + g.g * 255.) / 65535. * (uZ * 1.41421356); }

void main(){
  vec2 frag = gl_FragCoord.xy - uOrigin;
  ivec2 px = ivec2(frag);
  vec4 g0 = texelFetch(uG0, px, 0), g1 = texelFetch(uG1, px, 0);
  int id = int(g0.a * 255. + .5);
  vec3 n = normalize(g0.xyz * 2. - 1.);
  vec3 ng = n;
  float t = depthOf(g1), ao = g1.b;
  vec3 p = vec3(frag.x, frag.y - uZ, uZ) + RAY * t;
  float bayer = (BAYER[px.x & 3][px.y & 3] + .5) / 16.;

  // ---- the page itself: only ever receives shadow
  if (id == 0 && uCutout == 1) { oColor = vec4(0.); return; }
  if (id == 0) {
    float full = .5 * uAmbient, got = full * (.35 + .65 * ao);
    for (int i = 0; i < uLights; i++){
      vec3 lv = uLightPos[i] - p; float d = length(lv); vec3 l = lv / d;
      float e = dot(uLightCol[i], vec3(.33)) * l.z / (1. + d * d / (uLightRange[i] * uLightRange[i]));
      full += e; got += e * shadow(p + vec3(0., 0., .05), l);
    }
    float away = max(min(roundRect(p.xy - uBase.xy, uBase.zw, uRadii.x), roundRect(p.xy - uCap.xy, uCap.zw, uRadii.z)), 0.);
    float a = (1. - got / max(full, 1e-3)) * .8 * (1. - smoothstep(1., 15., away));
    a = floor(a * 7. + mix(.5, bayer, uDither)) / 7.;
    vec4 o = vec4(vec3(.025, .02, .05) * a, a);
    if (uGlow > 0.) {
      float g = uGlow * exp(-away * .28) * .75;
      g = floor(g * 8. + mix(.5, bayer, uDither)) / 8.;
      o = o * (1. - g) + vec4(toSrgb(uInk) * g, g);
    }
    oColor = o;
    return;
  }

  // ---- curvature and silhouettes from neighbouring pixels
  float curve = 0., behind = 0.;
  ivec2 dirs[4] = ivec2[4](ivec2(1,0), ivec2(-1,0), ivec2(0,1), ivec2(0,-1));
  for (int i = 0; i < 4; i++){
    vec4 a0 = texelFetch(uG0, px + dirs[i], 0);
    float dt = t - depthOf(texelFetch(uG1, px + dirs[i], 0));
    if (int(a0.a * 255. + .5) == id && abs(dt) < 2.2)
      curve += dot((a0.xyz * 2. - 1.).xy - n.xy, vec2(dirs[i]));
    behind = max(behind, smoothstep(2., 3.5, dt));
  }
  float edge = clamp(curve, 0., 1.);

  // ---- surface
  bool cap = id == 2;
  bool top = n.z > .8;
  vec2 local = cap ? p.xy - uCap.xy : p.xy - uBase.xy;
  vec2 uv = floor(top ? vec2(local.x, frag.y - (cap ? uTop + uCap.y : uBaseZ.x + uBase.y))
                      : vec2(local.x, p.z - (cap ? uTop : uBaseZ.x) - uCapSize.y * .5 - 2.));
  bool well = id == 1 && p.z < uBaseZ.x - 1. && top;
  bool skin = cap || uSkin == 1;
  vec3 colA = skin ? uColor : vec3(.052, .056, .066);
  vec3 colB = skin ? uAccent : vec3(.026, .027, .032);
  vec4 surf = skin ? uSurface : vec4(.55, .5, .7, .1);
  int kind = skin ? uTexture : 0;
  surf.zw *= mix(.45, 1., uDome);   // calmer behind body text
  float pat = pattern(uv, kind);
  vec3 albedo = mix(colA, colB, clamp(pat * surf.z * 1.3, 0., 1.));
  float metal = surf.x, rough = surf.y;
  vec2 bump = vec2(pattern(uv + vec2(1, 0), kind), pattern(uv + vec2(0, 1), kind)) - pat;
  rough = clamp(rough + (pat - .5) * .25 * surf.z, .12, 1.);

  if (well) { albedo = vec3(.016, .017, .021); metal = 0.; rough = .8; bump = vec2(0.); }

  // paint rubbed off the corners, down to bare steel
  float wear = skin ? uWear : .55;
  float bare = wear * step(.62 - wear * .1, edge * .62 + noise(uv * .45 + 3.) * .55 - .12);
  if (!skin) bare *= .5;
  if (well) bare = 0.;
  albedo = mix(albedo, vec3(.36, .37, .39), bare);
  metal = mix(metal, 1., bare); rough = mix(rough, .4, bare);
  albedo *= mix(.55, 1., ao);   // grime collects in the corners

  if (top) n = normalize(n + vec3(bump * surf.w * 1.6 + (cap ? local / uCap.zw * vec2(.13, .10) * uDome : vec2(0.)), 0.));
  else n = normalize(n + vec3(bump.x, 0., bump.y) * surf.w);

  // ---- label
  ivec2 lc = ivec2(0); float wall = 0., bevel = 0., dropped = 1., letter = 0., here = 0., halo = 0.;
  bool labelled = cap && top;
  if (labelled) {
    lc = ivec2(floor(vec2(frag.x, frag.y - uTop) - (uCap.xy - uCap.zw)));
    letter = labelAt(lc);
    here = labelHeight(lc);
    halo = texelFetch(uLabel, clamp(lc, ivec2(0), ivec2(uCapSize) - 1), 0).g;
    vec2 slope = vec2(labelHeight(lc + ivec2(1,0)) - labelHeight(lc - ivec2(1,0)),
                      labelHeight(lc + ivec2(0,1)) - labelHeight(lc - ivec2(0,1)));
    // how squarely this bit of letter edge faces the lamp, -1..1
    vec2 key = uLights > 0 ? uLightPos[0].xy - p.xy : vec2(-5., 9.);
    key /= length(key) + 4.;
    bool rim = uText == 1 ? letter > .5 : letter < .5;
    if (rim && uText != 2) bevel = clamp(dot(-sign(slope), key), -1., 1.);
    bool upper = uText == 1 ? letter > .5 : letter < .5;   // the lip catches light
    n = normalize(n - vec3(sign(slope) * (upper ? (uText == 1 ? .6 : .95) : .15), 0.));
    if (uText != 2) {
      vec3 body = albedo;
      // each letter falls from bright at the top to deep at the foot, with a
      // hard horizon across the middle like polished sign lettering
      float v = 1. - mod(uCapSize.y - float(lc.y) - .5 - uLines.x, uLines.y) / (4.5 * float(uWall));
      float sheen = v > .12 ? mix(.95, 1.3, v) : mix(.82, .6, -v);
      if (uCutout == 1) {
        albedo = mix(albedo, uColor, .6) * 1.3;
      } else {
        albedo = mix(albedo, uInk, letter);
        metal *= 1. - letter; rough = mix(rough, .6, letter);
      }
      albedo *= mix(1., uCutout == 1 ? mix(1., sheen, .7) : sheen, letter);
      // the wall of each letter that faces the viewer
      for (int k = 1; k <= uWall; k++){
        float above = labelAt(lc + ivec2(0, k));
        if (uText == 0 && letter > above) { albedo = uWall > 1 ? body * .3 : uInk * .6 + body * .06; break; }
        if (uText == 1 && above > letter) {
          wall = 1.; albedo = uCutout == 1 ? body * .5 : body * .22 + uInk * .06; metal *= .5;
          n = normalize(vec3(0., -1., .45)); break;
        }
      }
    } else {
      albedo = mix(albedo, uInk * .3, letter); metal *= 1. - letter;
    }
  }

  // ---- free-standing letters: between them, only their shadow and glow
  if (uCutout == 1 && letter + wall < .5) {
    if (!labelled) { oColor = vec4(0.); return; }
    float full = .4 * uAmbient, got = full;
    for (int i = 0; i < uLights; i++){
      vec3 lv = uLightPos[i] - p; float d = length(lv); vec3 l = lv / d;
      float e = dot(uLightCol[i], vec3(.33)) * l.z / (1. + d * d / (uLightRange[i] * uLightRange[i]));
      full += e; got += e * letterShadow(lc, 0., l);
    }
    float a = floor((1. - got / max(full, 1e-3)) * .85 * 7. + mix(.5, bayer, uDither)) / 7.;
    vec4 o = vec4(vec3(.025, .02, .05) * a, a);
    if (uText == 2) {
      float g = floor(min(halo * 1.1 * uPower, .8) * 8. + mix(.5, bayer, uDither)) / 8.;
      o = o * (1. - g) + vec4(toSrgb(uInk) * g, g);
    }
    oColor = o;
    return;
  }

  // ---- light
  vec3 view = normalize(vec3(0., -.55, 1.));
  vec3 f0 = mix(vec3(.045), albedo, metal);
  vec3 diff = albedo * (1. - metal);
  float nv = max(dot(n, view), .05);
  float a2 = pow(rough, 4.);
  float sky = .5 + .5 * n.z;
  vec3 ambient = mix(vec3(.16, .14, .15), vec3(.42, .46, .56), sky) * uAmbient;
  vec3 refl = reflect(-view, n);
  refl.xy += (p.xy - uCap.xy) * vec2(.006, .012) * mix(.15, 1., uDome);
  vec3 fres = f0 + (max(vec3(1. - rough), f0) - f0) * pow(1. - nv, 5.);
  vec3 c = diff * ambient * ao + studio(refl, rough) * fres * ao * uAmbient * (metal > .5 ? 1.15 : .6);

  for (int i = 0; i < uLights; i++){
    vec3 lv = uLightPos[i] - p; float d = length(lv); vec3 l = lv / d;
    float nl = dot(n, l);
    if (nl <= 0.) continue;
    float s = shadow(p + ng * .35, l);
    if (labelled && wall < .5) {
      float ls = letterShadow(lc, here, l);
      if (i == 0) dropped = ls;
      s *= ls;
    }
    vec3 h = normalize(l + view);
    float nh = max(dot(n, h), 0.);
    float dd = nh * nh * (a2 - 1.) + 1.;
    float k = rough * rough * .5;
    float spec = a2 / (3.14159 * dd * dd) * .25 / ((nv * (1. - k) + k) * (nl * (1. - k) + k));
    vec3 fr = f0 + (1. - f0) * pow(1. - max(dot(h, view), 0.), 5.);
    vec3 e = uLightCol[i] * nl * s / (1. + d * d / (uLightRange[i] * uLightRange[i]));
    c += e * (diff + fr * min(spec, 9.) * (uCutout == 1 ? 1. : 1. - letter * .6));
  }

  c *= 1. + edge * .45;                 // crisp convex edges
  c *= 1. - behind * .45;               // dark line where a nearer part overlaps
  if (labelled && uCutout == 0) {
    // edges carry small letters, so they are drawn a little stronger than life
    if (letter < .5) c *= mix(.5, 1., dropped);
    c *= 1. + (bevel > 0. ? (uText == 1 ? .25 : 1.1) : (uText == 1 ? .42 : .6)) * bevel;
    c += max(bevel, 0.) * (uText == 1 ? .16 : .05) * vec3(1., .93, .82);
  }
  if (labelled && uText == 2) {
    c += uInk * (letter * 1.5 + halo * (.2 + albedo * 2.2) * (1. - letter)) * uPower;
  }

  if (well && frag.x > uFill.x && frag.x < uFill.y) {
    float gap = uSegment > 0. ? step(1., mod(frag.x - uHole.x + uHole.z, uSegment)) : 1.;
    c += uLit * mix(.12, 1.15, gap) * mix(.45, 1., ao) * uPower;
  }

  // ---- grade, then snap to a small palette in a perceptual space
  c = c * 1.15;
  c = (c * (2.51 * c + .03)) / (c * (2.43 * c + .59) + .14);
  vec3 lab = toLab(clamp(c, 0., 1.));
  lab.x = mix(lab.x, lab.x * .55 + .12, uDisabled);
  lab.yz *= 1. - uDisabled * .75;
  lab.x = floor(lab.x * uShades + mix(.5, bayer, uDither * (1. - letter * (uCutout == 1 && uWall > 1 ? .4 : .9)) * (well ? .35 : 1.))) / uShades;
  lab.yz += vec2(.004, .012) * (lab.x - .5);      // warm lights, cool darks
  float chroma = length(lab.yz);
  float hue = chroma > 1e-4 ? atan(lab.z, lab.y) : 0.;
  hue = floor(hue * 10. + .5) / 10.;
  lab.yz = floor(chroma * 50. + .5) / 50. * vec2(cos(hue), sin(hue));
  oColor = vec4(toSrgb(fromLab(lab)), 1.);
}`;
