function oklchToSrgb(L, C, H) {
  const hr = (H * Math.PI) / 180;
  const a = C * Math.cos(hr), b = C * Math.sin(hr);
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.2914855480 * b;
  const l3 = l_ ** 3, m3 = m_ ** 3, s3 = s_ ** 3;
  let r = 4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3;
  let g = -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3;
  let bl = -0.0041960863 * l3 - 0.7034186147 * m3 + 1.7076147010 * s3;
  const f = (x) => (x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055);
  r = f(clamp(r)); g = f(clamp(g)); bl = f(clamp(bl));
  return [Math.round(r * 255), Math.round(g * 255), Math.round(bl * 255)];
}
function clamp(x) { return Math.max(0, Math.min(1, x)); }
function lum(rgb) {
  const [r, g, b] = rgb;
  const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
function ratio(fg, bg) {
  const a = lum(fg), b = lum(bg);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
const paper = [0.955, 0.006, 90];
const vals = {
  ink: [0.30, 0.012, 60],
  ink2: [0.47, 0.014, 62],
  teach: [0.55, 0.19, 30],
  research: [0.40, 0.12, 262],
  admin: [0.50, 0.13, 150],
  mentor: [0.63, 0.16, 55],
  personal: [0.57, 0.11, 235],
  ai: [0.62, 0.22, 350],
};
const pr = oklchToSrgb(...paper);
console.log("paper rgb:", pr.join(","));
console.log("ink  on paper :", ratio(oklchToSrgb(...vals.ink), pr).toFixed(2), "(正文需 >= 4.5)");
console.log("ink2 on paper :", ratio(oklchToSrgb(...vals.ink2), pr).toFixed(2), "(次级需 >= 4.5)");
for (const k of ["teach", "research", "admin", "mentor", "personal", "ai"]) {
  console.log(k.padEnd(9), "on paper :", ratio(oklchToSrgb(...vals[k]), pr).toFixed(2), "(大字号需 >= 3.0)");
}
console.log("--- 深品红文字候选（小字号需 >= 4.5）---");
for (const [L, C, H] of [[0.48,0.18,350],[0.46,0.18,350],[0.50,0.19,350],[0.44,0.17,350],[0.42,0.16,350]]) {
  const c = oklchToSrgb(L, C, H);
  console.log(`oklch(${L},${C},${H}) rgb ${c.join(",")} ratio ${ratio(c, pr).toFixed(2)}`);
}
