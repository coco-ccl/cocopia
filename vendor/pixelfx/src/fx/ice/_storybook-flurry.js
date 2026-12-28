// Original animation for Starlight Magic School, based on the snowflake motif in
// frost-nova.js and the placement of ice-crystal.js from Pixelfx (MIT).
// Upstream: patch-gg/pixelfx, commit 5294518ce7c72e48b6100a744596e0acf57f2826.
import { fit, TAU } from '../../core/index.js';

export const meta = {
  name: 'Storybook frost flurry',
  desc: 'A small turning snowflake carried in soft cold light and drifting frost.',
  size: [96, 100], origin: [48, 92], duration: 3, loop: true, fps: 30,
  bg: 'ground',
  options: { palette: ['#151a3d', '#212f6b', '#2c58aa', '#3a8bd8', '#62c8f4', '#a6ecff', '#dcfbff', '#ffffff'], height: 26, seed: 21 },
};

export function draw(p, t, o) {
  const C = fit(o.palette, 8), Y = -o.height + Math.sin(t * TAU / 3) * 2.5;
  const spin = t * 0.7, pulse = 0.8 + 0.2 * Math.sin(t * TAU / 1.5);
  // A diffuse blue halo and separate motes keep the silhouette airy, not gem-like.
  p.glow(0, Y, 25, C[4], 0.26 * pulse);
  p.glow(0, Y, 12, C[6], 0.22 * pulse);
  for (let i = 0; i < 12; i++) {
    const a = i * 2.4 + t * (i % 2 ? 1.2 : -0.9);
    const radius = 13 + (i % 4) * 3;
    const x = Math.cos(a) * radius, y = Y + Math.sin(a) * radius * 0.62;
    const opacity = 0.4 + 0.3 * Math.sin(t * 2 + i) ** 2;
    p.glow(x, y, 4, C[5], opacity * 0.5);
    p.dot(x, y, i % 3 ? C[6] : C[7], opacity);
  }
  // Six delicate branching arms replace the faceted, outlined diamond.
  for (let i = 0; i < 6; i++) {
    const a = spin + i * TAU / 6, dx = Math.cos(a), dy = Math.sin(a);
    const length = 10 + Math.sin(t * 2 + i) * 0.7;
    p.line(dx * 2, Y + dy * 2, dx * length, Y + dy * length, C[6], 0.86);
    for (const side of [-1, 1]) {
      const b = a + side * 0.85, bx = dx * length * 0.62, by = Y + dy * length * 0.62;
      p.line(bx, by, bx + Math.cos(b) * 3.5, by + Math.sin(b) * 3.5, C[5], 0.8);
    }
  }
  p.glow(0, Y, 5, C[7], 0.45);
  p.dot(0, Y, C[7], 0.9);
}
