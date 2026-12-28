// Crumb (fictional): three order messages become one bake list, and the list becomes the night's oven plan.
import React from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, interpolateColors } from 'remotion';
import { approach, settle, accel, mix, clamp, fonts, Cursor, chain, softShadow } from '../../kit';

export const T = { m: [0, 17, 34], mark: 60, fly: 88, list: 94, plan: 170, press: 158, bars: 180, drag: 242, drop: 268, toast: 280, zoom: 290, close: 346, end: 420 } as const;
export const duration = T.end;
export const JOINS = [{ at: T.fly, len: 34 }, { at: T.plan, len: 30 }, { at: T.close, len: 24 }];

const BG = '#F3E3C7', INK = '#33180E', RED = '#C8391F', CARD = '#FFFBF2', MUTE = '#8C705C', LINE = '#E9D9BF';
const COL = ['#D98324', '#8A4B24', '#C8391F'];
const F = fonts.inter;
const MSG = [
  { who: 'Café Marlow', pre: 'Morning! Can we get ', key: '40 croissants', post: ' for Saturday?', w: 1010 },
  { who: 'Ines', pre: 'Two more please, so ', key: '8 sourdough', post: ' this week', w: 890 },
  { who: 'Tom, no. 12', pre: 'Picking up ', key: '12 cardamom buns', post: ' at 7:15', w: 910 },
];
const ROW = [{ n: 40, name: 'Croissants', for: 'Café Marlow', at: '7:00' }, { n: 8, name: 'Sourdough', for: 'Ines', at: '8:30' }, { n: 12, name: 'Cardamom buns', for: 'Tom', at: '7:15' }];
// where a thing sits in each scene, 1920x1080
const msgY = (i: number) => 190 + i * 250;
const rowY = (i: number) => 392 + i * 150;
const LANE = [404, 572, 740];
const X0 = 520, HR = 268; // plan: 3:00 at X0, px per hour
const X = (h: number) => X0 + (h - 3) * HR;

const Loaf: React.FC<{ kind: number; s?: number }> = ({ kind, s = 1 }) => (
  <svg width={84 * s} height={64 * s} viewBox="0 0 84 64">
    {kind === 0 && <g><path d="M6 50C2 26 20 6 42 6s40 20 36 44c-6 6-14 2-17-5-4-10-10-14-19-14s-15 4-19 14c-3 7-11 11-17 5Z" fill="#D98324" /><path d="M27 12l5 20M42 6v25M57 12l-5 20M13 28l11 14M71 28L60 42" stroke="#A85B12" strokeWidth="4" strokeLinecap="round" /></g>}
    {kind === 1 && <g><ellipse cx="42" cy="34" rx="37" ry="25" fill="#8A4B24" /><path d="M20 24c12 6 32 6 44 0M16 36c14 7 38 7 52 0" stroke="#F0D3A6" strokeWidth="4.5" fill="none" strokeLinecap="round" /></g>}
    {kind === 2 && <g><circle cx="42" cy="33" r="27" fill="#D9853B" /><path d="M42 33c0-5 8-5 8 1s-13 9-17 0 6-18 18-14 15 20 4 28-29 3-31-11" stroke="#8A3B12" strokeWidth="4.5" fill="none" strokeLinecap="round" /></g>}
  </svg>
);

const Messages: React.FC = () => {
  const f = useCurrentFrame(); if (f > T.fly + 30) return null;
  return <>{MSG.map((m, i) => {
    const p = approach(f, T.m[i] - 5, 4), q = accel(f, T.fly + 1 + i * 2, 11), hot = settle(f, T.mark + i * 7, 3);
    return <div key={i} style={{ position: 'absolute', left: 240 + i * 150, top: msgY(i), transform: `translate(${-q * 500}px, ${mix(p, 130, 0)}px) scale(${mix(p, .9, 1)})`, transformOrigin: '0% 100%', opacity: clamp(p * 2.4) * (1 - q) }}>
      <div style={{ fontSize: 30, color: MUTE, fontWeight: 520, margin: '0 0 12px 34px' }}>{m.who}</div>
      <div style={{ background: CARD, borderRadius: '46px 46px 46px 12px', padding: '34px 46px', fontSize: 52, fontWeight: 450, letterSpacing: '-.018em', color: INK, boxShadow: softShadow(3, BG), whiteSpace: 'pre' }}>
        {m.pre}<span style={{ position: 'relative', display: 'inline-block', margin: '0 8px', opacity: f >= T.fly + i * 5 ? 0 : 1 }}>
          <span style={{ position: 'absolute', inset: '-6px -12px', borderRadius: 14, background: COL[i], transform: `scaleX(${hot})`, transformOrigin: '0 50%' }} />
          <span style={{ position: 'relative', color: interpolateColors(hot, [0, 1], [INK, '#FFFBF2']), fontWeight: 560 }}>{m.key}</span></span>{m.post}
      </div></div>;
  })}</>;
};

// The one artefact. Each order is a single element from message to list to oven.
const START = [{ x: 748, y: 268 }, { x: 890, y: 518 }, { x: 815, y: 768 }];
const PLAN = [{ s: 5.5, d: .95, lane: 0 }, { s: 3.35, d: 1.5, lane: 1 }, { s: 5.05, d: .8, lane: 0 }];
const Orders: React.FC = () => {
  const f = useCurrentFrame(); if (f < T.fly) return null;
  return <>{ROW.map((r, i) => {
    if (f < T.fly + i * 5) return null; const p = settle(f, T.fly + i * 5, 5), b = settle(f, T.plan + 4 + i * 4, 5.5);
    // buns begin on top of the croissants' slot, then get dragged to the free oven
    const pl = PLAN[i], drag = i === 2 ? chain(f, [[T.drag, 0], [T.drop, 1]]) : 0;
    const bx = X(mix(drag, pl.s, i === 2 ? 5.75 : pl.s)), by = LANE[pl.lane] + (i === 2 ? drag * (LANE[2] - LANE[0]) : 0) + (i === 2 ? mix(drag, 26, 0) : 0);
    const x = mix(b, mix(p, START[i].x, 480), bx), y = mix(b, mix(p, START[i].y, rowY(i)), by), w = mix(b, mix(p, [350, 306, 440][i], 960), pl.d * HR - 10), h = mix(b, mix(p, 76, 132), 128);
    const lift = i === 2 ? Math.sin(Math.PI * clamp(drag)) : 0;
    const clash = i === 2 ? settle(f, T.bars + 32, 3) * (1 - clamp(drag * 3)) : 0;
    return <div key={i} style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, transform: `translate(${x}px,${y - lift * 14}px) rotate(${lift * -1.6}deg)`, borderRadius: mix(p, 14, 26), zIndex: i === 2 ? 5 : 1,
      background: interpolateColors(b, [0, 1], [interpolateColors(p, [0, 1], [COL[i], CARD]), COL[i]]), boxShadow: `${softShadow(lift > .05 ? 5 : 2, BG)}${clash > .01 ? `, 0 0 0 ${clash * 7}px ${INK}` : ''}`, overflow: 'hidden', color: interpolateColors(b, [0, 1], [interpolateColors(p, [0, .6], [CARD, INK]), '#FFFBF2']) }}>
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - clamp(b * 2.6), display: 'flex', alignItems: 'center', padding: `0 ${mix(p, 14, 40)}px`, gap: mix(p, 0, 30), whiteSpace: 'nowrap' }}>
        <div style={{ width: 84 * p, opacity: p, overflow: 'hidden' }}><Loaf kind={i} /></div>
        <div style={{ fontSize: 52, fontWeight: 600, letterSpacing: '-.02em', width: mix(p, [70, 40, 62][i], 78) }}>{r.n}</div>
        <div style={{ fontSize: 48, fontWeight: 480, letterSpacing: '-.018em', flex: 1 }}>{r.name}</div>
        <div style={{ fontSize: 34, color: MUTE, opacity: clamp(p * 3 - 2) }}>{r.for}, {r.at}</div>
      </div>
      <div style={{ position: 'absolute', inset: 0, opacity: clamp(b * 2.6 - 1.6), padding: '18px 24px', whiteSpace: 'nowrap' }}>
        <div style={{ fontSize: 37, fontWeight: 580, letterSpacing: '-.02em' }}>{i === 2 ? 'Buns' : r.name}</div><div style={{ fontSize: 31, fontWeight: 480, marginTop: 2, opacity: .88 }}>{r.n} pieces</div></div>
    </div>;
  })}</>;
};

const List: React.FC = () => {
  const f = useCurrentFrame(); if (f < T.list) return null; const p = approach(f, T.list + 9, 5), q = accel(f, T.plan, 8), m = settle(f, T.plan + 2, 5.5); const press = Math.max(0, 1 - Math.abs(f - T.press) / 4);
  return <div style={{ opacity: clamp(p * 2) }}>
    <div style={{ position: 'absolute', left: 0, top: 0, fontSize: 104, lineHeight: 1.1, fontWeight: 560, letterSpacing: '-.035em', color: INK, whiteSpace: 'nowrap', transformOrigin: '0 0', transform: `translate(${mix(m, 480, 150)}px,${mix(m, 208, 150) + mix(p, 50, 0)}px) scale(${mix(m, 1, .82)})` }}>Saturday<span style={{ opacity: clamp(m * 2.5 - 1.2) }}>, ready by 7:00</span></div>
    <div style={{ position: 'absolute', left: 1106, top: 238, width: 334, height: 92, borderRadius: 46, background: RED, color: '#FFF6E6', fontSize: 40, fontWeight: 560, display: 'grid', placeItems: 'center', letterSpacing: '-.01em', opacity: 1 - q, transform: `translateY(${mix(p, 50, 0)}px) scale(${1 - press * .06})` }}>Plan the ovens</div>
  </div>;
};

const Plan: React.FC = () => {
  const f = useCurrentFrame(); if (f < T.plan) return null; const p = approach(f, T.plan + 4, 6);
  return <div style={{ opacity: clamp(p * 1.8) }}>
    {['Deck oven', 'Stone oven', 'Small oven'].map((n, i) => <React.Fragment key={n}>
      <div style={{ position: 'absolute', left: 150, top: LANE[i] + 40, fontSize: 40, fontWeight: 520, letterSpacing: '-.015em', color: INK }}>{n}</div>
      <div style={{ position: 'absolute', left: X0 - 14, top: LANE[i] - 12, width: mix(p, 0, 1260), height: 152, borderRadius: 32, background: '#E9D3AE' }} /></React.Fragment>)}
    {[3, 4, 5, 6, 7].map((h) => <div key={h} style={{ position: 'absolute', left: X(h) - 4, top: 330, fontSize: 34, fontWeight: 480, color: MUTE }}>{h}:00</div>)}
    <div style={{ position: 'absolute', left: X(7), top: 384, width: 5, height: 524 * p, background: RED, borderRadius: 3 }} />
  </div>;
};

const Alarm: React.FC = () => {
  const f = useCurrentFrame(); const p = approach(f, T.toast, 5); if (f < T.toast) return null;
  return <div style={{ position: 'absolute', left: 520, top: 938, opacity: clamp(p * 2.5), transform: `translateY(${mix(p, 80, 0)}px)`, display: 'flex', alignItems: 'center', gap: 22, fontSize: 46, fontWeight: 540, letterSpacing: '-.02em', color: INK, whiteSpace: 'nowrap' }}>
    <Loaf kind={1} s={.86} /> Everything fits. Feed the starter at 9:40 tonight.</div>;
};

const Close: React.FC = () => {
  const f = useCurrentFrame(); if (f < T.close) return null; const p = settle(f, T.close, 6), w = approach(f, T.close + 15, 6), s = approach(f, T.close + 30, 6);
  // the sourdough bar grows into the whole frame, then the loaf rises out of it
  const l = mix(p, X(3.35), 0), t = mix(p, LANE[1], 0), wd = mix(p, 1.5 * HR - 10, 1920), h = mix(p, 128, 1080);
  return <><div style={{ position: 'absolute', left: 0, top: 0, width: wd, height: h, transform: `translate(${l}px,${t}px)`, borderRadius: mix(p, 26, 0), background: COL[1] }} />
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', color: '#FBE9CB' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 44, opacity: clamp(w * 2), transform: `translateY(${mix(w, 90, -40)}px)` }}>
        <svg width="190" height="170" viewBox="0 0 84 74"><path d="M6 44C6 20 22 8 42 8s36 12 36 36c0 12-6 20-14 20H20C12 64 6 56 6 44Z" fill="#FBE9CB" /><path d={`M24 22c4 ${10 * s} 4 18 0 30M42 18c4 12 4 22 0 36M60 22c4 10 4 18 0 30`} stroke={COL[1]} strokeWidth="5.5" fill="none" strokeLinecap="round" /></svg>
        <div style={{ fontSize: 250, fontWeight: 600, letterSpacing: '-.055em', lineHeight: 1 }}>Crumb</div></div>
      <div style={{ fontSize: 62, fontWeight: 440, letterSpacing: '-.02em', opacity: clamp(s * 1.6), transform: `translateY(${mix(s, 40, 6)}px)` }}>Orders in. Ovens sorted. Go to bed.</div>
    </AbsoluteFill></>;
};

export const Film: React.FC = () => {
  const f = useCurrentFrame();
  // the frame leans toward whatever is happening
  const z = chain(f, [[0, 1.07], [50, 1.0], [T.list + 10, 1.0], [T.press - 6, 1.045], [T.plan, 1.0], [T.plan + 40, 1], [T.drag, 1.055], [T.drop, 1.055], [T.zoom + 24, 1.0], [T.close, 1.015]]);
  const px = chain(f, [[T.plan + 40, 0], [T.drag, 10], [T.drop, 10], [T.zoom + 24, 0]]), py = chain(f, [[0, 26], [50, 0], [T.plan + 40, 0], [T.drag, -10], [T.drop, -44], [T.zoom + 24, 0]]);
  const from = { x: X(5.05) + 120, y: LANE[0] + 100 }, to = { x: X(5.75) + 120, y: LANE[2] + 74 };
  return <AbsoluteFill style={{ background: BG, fontFamily: F, fontFeatureSettings: '"tnum"' }}>
    <AbsoluteFill style={{ transform: `scale(${z}) translate(${px}px,${py}px)` }}>
      <Messages /><List /><Plan /><Orders /><Alarm />
      <div style={{ position: 'absolute', inset: 0, zIndex: 9 }}>
      {f > T.press - 34 && f < T.plan + 8 && <Cursor size={62} start={T.press - 34} keys={[{ f: T.press - 34, x: 1560, y: 900 }, { f: T.press - 5, x: 1300, y: 296 }]} clicks={[T.press]} />}
      {f > T.drag - 30 && f < T.zoom + 26 && <Cursor size={62} start={T.drag - 30} keys={[{ f: T.drag - 30, x: 1560, y: 1010 }, { f: T.drag - 4, x: from.x, y: from.y }, { f: T.drag, x: from.x, y: from.y }, { f: T.drop, x: to.x, y: to.y }]} clicks={[T.drag]} follow={{ from: T.drag, to: T.drop, at: (k: number) => { const d = chain(k, [[T.drag, 0], [T.drop, 1]]); return { x: mix(d, from.x, to.x), y: mix(d, from.y, to.y) }; } }} exitAt={T.drop + 10} />}
      </div>
    </AbsoluteFill><Close />
    <Audio src={staticFile('score.wav')} />
  </AbsoluteFill>;
};
