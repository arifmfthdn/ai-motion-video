import React from "react";
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const C = {
  yellow: "#FFD60A",
  red: "#FF3B5C",
  cyan: "#00E5FF",
  green: "#39FF88",
  white: "#FFFFFF",
  blue: "#2D6BFF",
  orange: "#FF8A00",
  purple: "#B15CFF",
  muted: "rgba(255,255,255,0.65)",
};
const FONT = "'Poppins','Segoe UI',Arial,sans-serif";
const SCENE = 300; // 10 detik per adegan

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const useSpr = (delay = 0, damping = 12) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping } });
};

const SceneWrap: React.FC<{ bg: [string, string]; children: React.ReactNode }> = ({
  bg,
  children,
}) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 12, SCENE - 12, SCENE], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(160deg, ${bg[0]}, ${bg[1]})`,
        opacity,
        fontFamily: FONT,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

const Txt: React.FC<{
  y: number;
  size: number;
  color?: string;
  weight?: number;
  scale?: number;
  opacity?: number;
  children: React.ReactNode;
}> = ({ y, size, color = C.white, weight = 800, scale = 1, opacity = 1, children }) => (
  <div
    style={{
      position: "absolute",
      top: y,
      left: 0,
      width: 1080,
      textAlign: "center",
      fontSize: size,
      fontWeight: weight,
      color,
      opacity,
      transform: `scale(${scale})`,
      lineHeight: 1.15,
      padding: "0 60px",
      boxSizing: "border-box",
    }}
  >
    {children}
  </div>
);

const Ground: React.FC<{ y: number; color?: string }> = ({ y, color = "rgba(255,255,255,0.25)" }) => (
  <div style={{ position: "absolute", top: y, left: 0, width: 1080, height: 8, background: color }} />
);

const IndoFlag: React.FC<{ w?: number }> = ({ w = 180 }) => (
  <svg width={w} height={(w * 2) / 3} viewBox="0 0 150 100">
    <rect width="150" height="50" fill="#E70011" />
    <rect y="50" width="150" height="50" fill="#FFFFFF" />
    <rect width="150" height="100" fill="none" stroke="#fff" strokeWidth="3" />
  </svg>
);

const AusFlag: React.FC<{ w?: number }> = ({ w = 180 }) => (
  <svg width={w} height={w / 2} viewBox="0 0 200 100">
    <rect width="200" height="100" fill="#00247D" />
    <rect width="100" height="50" fill="#00247D" />
    <path d="M0 0 L100 50 M100 0 L0 50" stroke="#fff" strokeWidth="9" />
    <path d="M50 0 V50 M0 25 H100" stroke="#fff" strokeWidth="15" />
    <path d="M50 0 V50 M0 25 H100" stroke="#CF142B" strokeWidth="8" />
    {[[50, 75], [140, 20], [170, 45], [140, 80], [115, 52], [180, 85]].map(([cx, cy], i) => (
      <circle key={i} cx={cx} cy={cy} r={i === 0 ? 8 : 5} fill="#fff" />
    ))}
  </svg>
);

type Mode = "walk" | "hammer" | "cheer" | "carry" | "think" | "idle";

const limbEnd = (x: number, y: number, len: number, deg: number) => {
  const r = (deg * Math.PI) / 180;
  return { x: x + Math.sin(r) * len, y: y + Math.cos(r) * len };
};

const Stickman: React.FC<{
  x: number;
  y: number;
  frame: number;
  scale?: number;
  color?: string;
  helmet?: string;
  mode?: Mode;
  flip?: boolean;
}> = ({ x, y, frame, scale = 1, color = C.white, helmet, mode = "idle", flip = false }) => {
  const t = frame / 6;
  const s = Math.sin(t);
  let lArm = -15, rArm = 15, lLeg = -8, rLeg = 8, bob = 0;

  if (mode === "walk") {
    lLeg = 28 * s; rLeg = -28 * s; lArm = -30 * s; rArm = 30 * s;
    bob = -Math.abs(Math.cos(t)) * 6;
  } else if (mode === "hammer") {
    rArm = 150 + 40 * Math.sin(frame / 4); lArm = -25; lLeg = -14; rLeg = 14;
  } else if (mode === "cheer") {
    lArm = -(155 + 15 * s); rArm = 155 + 15 * s; lLeg = -16; rLeg = 16;
    bob = -Math.abs(Math.sin(t)) * 40;
  } else if (mode === "carry") {
    lArm = -35; rArm = 35; lLeg = 24 * s; rLeg = -24 * s;
    bob = -Math.abs(Math.cos(t)) * 5;
  } else if (mode === "think") {
    lArm = -15; rArm = 145; lLeg = -8; rLeg = 8;
  } else {
    const b = Math.sin(frame / 15) * 3;
    lArm = -15 - b; rArm = 15 + b;
  }

  const SH = { x: 0, y: -75 };
  const HIP = { x: 0, y: 0 };
  const la = limbEnd(SH.x, SH.y, 70, lArm);
  const ra = limbEnd(SH.x, SH.y, 70, rArm);
  const ll = limbEnd(HIP.x, HIP.y, 80, lLeg);
  const rl = limbEnd(HIP.x, HIP.y, 80, rLeg);

  return (
    <g transform={`translate(${x} ${y + bob * scale}) scale(${flip ? -scale : scale} ${scale})`}>
      <g stroke={color} strokeWidth={10} strokeLinecap="round" fill="none">
        <line x1={0} y1={-82} x2={0} y2={0} />
        <line x1={SH.x} y1={SH.y} x2={la.x} y2={la.y} />
        <line x1={SH.x} y1={SH.y} x2={ra.x} y2={ra.y} />
        <line x1={HIP.x} y1={HIP.y} x2={ll.x} y2={ll.y} />
        <line x1={HIP.x} y1={HIP.y} x2={rl.x} y2={rl.y} />
        <circle cx={0} cy={-110} r={28} fill="#0B1026" />
      </g>
      <circle cx={-9} cy={-114} r={3.5} fill={color} />
      <circle cx={9} cy={-114} r={3.5} fill={color} />
      <path
        d={mode === "cheer" ? "M-11 -100 Q0 -84 11 -100 Z" : "M-10 -101 Q0 -93 10 -101"}
        stroke={color}
        strokeWidth={4}
        strokeLinecap="round"
        fill={mode === "cheer" ? color : "none"}
      />
      {helmet && (
        <g>
          <path d="M-32 -112 A32 32 0 0 1 32 -112 Z" fill={helmet} />
          <line x1={-40} y1={-112} x2={40} y2={-112} stroke={helmet} strokeWidth={8} strokeLinecap="round" />
        </g>
      )}
      {mode === "hammer" && (
        <g transform={`translate(${ra.x} ${ra.y}) rotate(${-rArm})`}>
          <line x1={0} y1={0} x2={0} y2={42} stroke="#C8A064" strokeWidth={7} strokeLinecap="round" />
          <rect x={-18} y={36} width={36} height={16} rx={3} fill="#9AA4B5" />
        </g>
      )}
      {mode === "carry" && (
        <g>
          <rect x={-42} y={-48} width={84} height={52} rx={4} fill={C.orange} stroke="#fff" strokeWidth={3} />
          <line x1={-42} y1={-22} x2={42} y2={-22} stroke="#fff" strokeWidth={3} />
        </g>
      )}
      {mode === "think" && (
        <text x={44} y={-150} fontSize={64} fontWeight={800} fill={C.yellow} fontFamily={FONT}>
          ?
        </text>
      )}
    </g>
  );
};

const Scene1: React.FC = () => {
  const frame = useCurrentFrame();
  const a = useSpr(0);
  const b = useSpr(15);
  const vs = useSpr(80, 7);
  const xL = interpolate(frame, [20, 90], [-120, 270], clamp);
  const xR = interpolate(frame, [20, 90], [1200, 810], clamp);
  const mode: Mode = frame < 90 ? "walk" : "idle";

  return (
    <SceneWrap bg={["#0B1026", "#2A0B4F"]}>
      <Txt y={230} size={118} color={C.yellow} scale={a}>GAJI KONSTRUKSI</Txt>
      <Txt y={400} size={78} scale={b}>
        <span style={{ color: C.red }}>INDONESIA</span> vs <span style={{ color: C.cyan }}>AUSTRALIA</span>
      </Txt>
      <Txt y={640} size={54} weight={600} color={C.muted} opacity={interpolate(frame, [60, 90], [0, 1], clamp)}>
        Seberapa besar selisihnya?
      </Txt>

      <div style={{ position: "absolute", left: 180, top: 930, opacity: interpolate(frame, [80, 110], [0, 1], clamp) }}>
        <IndoFlag w={180} />
      </div>
      <div style={{ position: "absolute", left: 720, top: 930, opacity: interpolate(frame, [80, 110], [0, 1], clamp) }}>
        <AusFlag w={180} />
      </div>

      <svg width={1080} height={1920} style={{ position: "absolute", top: 0, left: 0 }}>
        <Stickman x={xL} y={1400} frame={frame} scale={1.6} color={C.red} helmet={C.yellow} mode={mode} />
        <Stickman x={xR} y={1400} frame={frame} scale={1.6} color={C.cyan} helmet={C.orange} mode={mode} flip />
        <g transform={`translate(540 1250) scale(${vs}) rotate(${Math.sin(frame / 8) * 6})`}>
          <circle r={90} fill={C.yellow} />
          <text textAnchor="middle" y={26} fontSize={80} fontWeight={900} fill="#0B1026" fontFamily={FONT}>VS</text>
        </g>
      </svg>
      <Ground y={1530} />
      <Txt y={1680} size={44} weight={600} color={C.green} opacity={interpolate(frame, [150, 180], [0, 1], clamp)}>
        6 fakta penting dalam 60 detik
      </Txt>
    </SceneWrap>
  );
};

type Row = { label: string; value: string; sub: string; pct: number };

const SalaryScene: React.FC<{
  country: string;
  flag: React.ReactNode;
  accent: string;
  bg: [string, string];
  rows: Row[];
  deco: "bricks" | "crane";
  note: string;
}> = ({ country, flag, accent, bg, rows, deco, note }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const head = useSpr(0);

  return (
    <SceneWrap bg={bg}>
      <div style={{ position: "absolute", top: 130, left: 90, transform: `scale(${head})`, transformOrigin: "left center" }}>
        {flag}
      </div>
      <div
        style={{
          position: "absolute", top: 130, left: 310, fontSize: 84, fontWeight: 900, color: accent,
          transform: `scale(${head})`, transformOrigin: "left center",
        }}
      >
        {country}
      </div>
      <div style={{ position: "absolute", top: 235, left: 310, fontSize: 36, color: C.muted, fontWeight: 600 }}>
        Gaji pekerja konstruksi (perkiraan)
      </div>

      {rows.map((r, i) => {
        const delay = 30 + i * 25;
        const p = spring({ frame: frame - delay, fps, config: { damping: 14 } });
        const top = 430 + i * 270;
        return (
          <div key={r.label} style={{ position: "absolute", top, left: 90, width: 900, opacity: Math.min(1, p * 2) }}>
            <div style={{ fontSize: 46, fontWeight: 800, color: C.white }}>{r.label}</div>
            <div style={{ marginTop: 14, height: 70, borderRadius: 35, background: "rgba(255,255,255,0.12)", overflow: "hidden" }}>
              <div
                style={{
                  width: 900 * r.pct * p, height: 70, borderRadius: 35,
                  background: `linear-gradient(90deg, ${accent}, ${C.yellow})`,
                }}
              />
            </div>
            <div style={{ marginTop: 10, display: "flex", alignItems: "baseline", gap: 18 }}>
              <span style={{ fontSize: 54, fontWeight: 900, color: C.yellow }}>{r.value}</span>
              <span style={{ fontSize: 30, color: C.muted, fontWeight: 600 }}>{r.sub}</span>
            </div>
          </div>
        );
      })}

      <Txt y={1290} size={38} weight={600} color={C.muted} opacity={interpolate(frame, [130, 160], [0, 1], clamp)}>
        {note}
      </Txt>

      <svg width={1080} height={1920} style={{ position: "absolute", top: 0, left: 0 }}>
        {deco === "bricks" ? (
          <>
            {Array.from({ length: 28 }).map((_, n) => {
              const shown = Math.floor(interpolate(frame, [30, 270], [0, 28], clamp));
              if (n >= shown) return null;
              const row = Math.floor(n / 4);
              const col = n % 4;
              const ox = (row % 2) * 40;
              return (
                <rect
                  key={n} x={640 + col * 80 + ox - 40} y={1780 - (row + 1) * 38} width={78} height={36} rx={3}
                  fill={n % 3 === 0 ? C.red : n % 3 === 1 ? "#E2553F" : "#FF7A59"}
                />
              );
            })}
            <Stickman x={470} y={1668} frame={frame} scale={1.4} color={C.white} helmet={C.yellow} mode="hammer" />
          </>
        ) : (
          <>
            <rect x={800} y={1330} width={26} height={450} fill={C.yellow} />
            <line x1={812} y1={1330} x2={812} y2={1780} stroke="#0B1026" strokeWidth={3} strokeDasharray="14 14" />
            <rect x={560} y={1322} width={470} height={18} fill={C.yellow} />
            {(() => {
              const cx = 640 + 160 * (0.5 + 0.5 * Math.sin(frame / 30));
              const drop = 150 + 60 * Math.sin(frame / 20);
              return (
                <g>
                  <line x1={cx} y1={1340} x2={cx} y2={1340 + drop} stroke="#fff" strokeWidth={4} />
                  <rect x={cx - 38} y={1340 + drop} width={76} height={50} rx={4} fill={accent} stroke="#fff" strokeWidth={3} />
                </g>
              );
            })()}
            <Stickman x={300 + 90 * Math.sin(frame / 40)} y={1668} frame={frame} scale={1.4} color={C.white} helmet={C.orange} mode="carry" />
          </>
        )}
      </svg>
      <Ground y={1780} />
    </SceneWrap>
  );
};

const Scene2: React.FC = () => (
  <SalaryScene
    country="INDONESIA"
    flag={<IndoFlag w={180} />}
    accent={C.red}
    bg={["#1A0B2E", "#4A0E2E"]}
    deco="bricks"
    note="Per bulan, kisaran umum proyek swasta & BUMN"
    rows={[
      { label: "Buruh / Tukang", value: "Rp 3,5 - 5 jt", sub: "per bulan", pct: 0.3 },
      { label: "Mandor / Pelaksana", value: "Rp 6 - 8 jt", sub: "per bulan", pct: 0.5 },
      { label: "Insinyur Sipil", value: "Rp 8 - 15 jt", sub: "per bulan", pct: 0.8 },
    ]}
  />
);

const Scene3: React.FC = () => (
  <SalaryScene
    country="AUSTRALIA"
    flag={<AusFlag w={180} />}
    accent={C.cyan}
    bg={["#061A3A", "#0B3B63"]}
    deco="crane"
    note="Per tahun, sebelum pajak (A$ = dolar Australia)"
    rows={[
      { label: "Labourer (Buruh)", value: "A$ 65 - 80 rb", sub: "per tahun", pct: 0.4 },
      { label: "Tukang Terampil (Trade)", value: "A$ 85 - 110 rb", sub: "per tahun", pct: 0.65 },
      { label: "Site / Project Manager", value: "A$ 120 - 160 rb", sub: "per tahun", pct: 1 },
    ]}
  />
);

const Scene4: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const badge = useSpr(150, 8);
  const groups = [
    { label: "Buruh / Tukang", id: 4.5, au: 63 },
    { label: "Terampil / Mandor", id: 7, au: 85 },
    { label: "Insinyur / Manager", id: 12, au: 120 },
  ];
  const base = 1380;
  const maxH = 740;
  const maxV = 125;

  return (
    <SceneWrap bg={["#0B1026", "#1B0B3B"]}>
      <Txt y={130} size={70} color={C.yellow}>Setara Rupiah / Bulan</Txt>
      <Txt y={230} size={34} weight={600} color={C.muted}>Kurs sekitar Rp 10.500 per A$ (perkiraan)</Txt>

      <svg width={1080} height={1920} style={{ position: "absolute", top: 0, left: 0 }}>
        <rect x={300} y={330} width={36} height={36} rx={8} fill={C.red} />
        <text x={348} y={360} fontSize={36} fontWeight={700} fill="#fff" fontFamily={FONT}>Indonesia</text>
        <rect x={600} y={330} width={36} height={36} rx={8} fill={C.cyan} />
        <text x={648} y={360} fontSize={36} fontWeight={700} fill="#fff" fontFamily={FONT}>Australia</text>

        {groups.map((g, i) => {
          const p1 = spring({ frame: frame - (20 + i * 25), fps, config: { damping: 14 } });
          const p2 = spring({ frame: frame - (35 + i * 25), fps, config: { damping: 14 } });
          const gx = 100 + i * 300;
          const h1 = (g.id / maxV) * maxH * p1;
          const h2 = (g.au / maxV) * maxH * p2;
          return (
            <g key={g.label}>
              <rect x={gx} y={base - h1} width={110} height={h1} rx={10} fill={C.red} />
              <rect x={gx + 120} y={base - h2} width={110} height={h2} rx={10} fill={C.cyan} />
              <text x={gx + 55} y={base - h1 - 14} textAnchor="middle" fontSize={34} fontWeight={800} fill={C.yellow} fontFamily={FONT} opacity={p1}>
                {g.id} jt
              </text>
              <text x={gx + 175} y={base - h2 - 14} textAnchor="middle" fontSize={34} fontWeight={800} fill={C.yellow} fontFamily={FONT} opacity={p2}>
                {g.au} jt
              </text>
              <text x={gx + 115} y={base + 50} textAnchor="middle" fontSize={30} fontWeight={700} fill="#fff" fontFamily={FONT}>
                {g.label}
              </text>
            </g>
          );
        })}
        <line x1={70} y1={base} x2={1010} y2={base} stroke="rgba(255,255,255,0.4)" strokeWidth={6} />

        <g transform={`translate(330 640) scale(${badge}) rotate(-6)`}>
          <rect x={-250} y={-70} width={500} height={140} rx={30} fill={C.yellow} />
          <text textAnchor="middle" y={22} fontSize={64} fontWeight={900} fill="#0B1026" fontFamily={FONT}>
            10-14x LIPAT!
          </text>
        </g>

        <Stickman x={300} y={1700} frame={frame} scale={0.9} color={C.red} helmet={C.yellow} mode="think" />
        <Stickman x={780} y={1700} frame={frame} scale={0.9} color={C.cyan} helmet={C.orange} mode="cheer" flip />
      </svg>
      <Ground y={1772} />
      <Txt y={1810} size={30} weight={600} color={C.muted}>Angka nominal, belum disesuaikan biaya hidup</Txt>
    </SceneWrap>
  );
};

const Scene5: React.FC = () => {
  const frame = useCurrentFrame();
  const cards = [
    { color: C.orange, big: "2-3x", text: "Biaya hidup Australia umumnya lebih tinggi (sewa, transport, makan)" },
    { color: C.purple, big: "K3", text: "Standar keselamatan & aturan lembur diatur ketat" },
    { color: C.green, big: "+", text: "Daya beli pekerja terampil umumnya tetap lebih besar" },
  ];
  return (
    <SceneWrap bg={["#13072E", "#3A0F5C"]}>
      <Txt y={130} size={76} color={C.yellow}>Tapi, Tunggu Dulu...</Txt>
      <Txt y={250} size={40} weight={600} color={C.muted}>Gaji besar belum tentu seluruhnya sisa</Txt>

      {cards.map((c, i) => {
        const start = 40 + i * 50;
        const x = interpolate(frame, [start, start + 25], [i % 2 === 0 ? -1100 : 1100, 0], clamp);
        return (
          <div
            key={c.big}
            style={{
              position: "absolute", left: 70, top: 390 + i * 290, width: 940, height: 250, borderRadius: 36,
              background: "rgba(255,255,255,0.08)", border: `4px solid ${c.color}`,
              display: "flex", alignItems: "center", gap: 30, padding: "0 40px", boxSizing: "border-box",
              transform: `translateX(${x}px)`,
            }}
          >
            <div style={{ fontSize: 100, fontWeight: 900, color: c.color, minWidth: 230, textAlign: "center" }}>{c.big}</div>
            <div style={{ fontSize: 42, fontWeight: 700, color: C.white, lineHeight: 1.25 }}>{c.text}</div>
          </div>
        );
      })}

      <svg width={1080} height={1920} style={{ position: "absolute", top: 0, left: 0 }}>
        <Stickman x={300} y={1690} frame={frame} scale={1.1} color={C.white} helmet={C.yellow} mode="think" />
        {Array.from({ length: 5 }).map((_, k) => {
          const show = interpolate(frame, [180 + k * 8, 190 + k * 8], [0, 1], clamp);
          return (
            <ellipse key={k} cx={780} cy={1760 - k * 26} rx={90} ry={24} fill={C.yellow} stroke="#B8860B" strokeWidth={4} opacity={show} />
          );
        })}
      </svg>
      <Ground y={1778} />
    </SceneWrap>
  );
};

const Scene6: React.FC = () => {
  const frame = useCurrentFrame();
  const a = useSpr(0);
  const b = useSpr(40);
  const cta = useSpr(110, 8);
  const colors = [C.yellow, C.red, C.cyan, C.green, C.purple, C.orange];
  return (
    <SceneWrap bg={["#0B1026", "#0F3B4F"]}>
      <svg width={1080} height={1920} style={{ position: "absolute", top: 0, left: 0 }}>
        {Array.from({ length: 40 }).map((_, i) => {
          const x = (i * 137) % 1080;
          const y = ((frame * (4 + (i % 5)) + i * 97) % 2000) - 80;
          return (
            <rect key={i} x={x} y={y} width={14} height={24} fill={colors[i % colors.length]} opacity={0.9}
              transform={`rotate(${frame * (2 + (i % 7))} ${x} ${y})`} />
          );
        })}
        <Stickman x={540} y={1380} frame={frame} scale={2} color={C.white} helmet={C.yellow} mode="cheer" />
      </svg>
      <Ground y={1560} />
      <Txt y={170} size={96} color={C.yellow} scale={a}>KESIMPULAN</Txt>
      <Txt y={340} size={62} scale={b}>Skill + Sertifikasi</Txt>
      <Txt y={430} size={62} color={C.green} scale={b}>= Gaji Naik!</Txt>
      <Txt y={600} size={38} weight={600} color={C.muted} opacity={interpolate(frame, [60, 90], [0, 1], clamp)}>
        Gaji Australia jauh lebih tinggi, tapi biaya hidup & syarat kerja juga berbeda
      </Txt>
      <div
        style={{
          position: "absolute", top: 1640, left: 190, width: 700, height: 120, borderRadius: 60,
          background: C.red, color: C.white, fontSize: 52, fontWeight: 900,
          display: "flex", alignItems: "center", justifyContent: "center",
          transform: `scale(${cta * (1 + Math.sin(frame / 8) * 0.03)})`,
        }}
      >
        FOLLOW untuk info karier
      </div>
      <Txt y={1800} size={28} weight={500} color={C.muted}>
        *Angka perkiraan, bervariasi per proyek, kota, dan pengalaman
      </Txt>
    </SceneWrap>
  );
};

export const MainVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const scene = Math.min(5, Math.floor(frame / SCENE));
  return (
    <AbsoluteFill style={{ backgroundColor: "#05070F" }}>
      <Sequence from={0} durationInFrames={SCENE}><Scene1 /></Sequence>
      <Sequence from={SCENE} durationInFrames={SCENE}><Scene2 /></Sequence>
      <Sequence from={SCENE * 2} durationInFrames={SCENE}><Scene3 /></Sequence>
      <Sequence from={SCENE * 3} durationInFrames={SCENE}><Scene4 /></Sequence>
      <Sequence from={SCENE * 4} durationInFrames={SCENE}><Scene5 /></Sequence>
      <Sequence from={SCENE * 5} durationInFrames={SCENE}><Scene6 /></Sequence>

      <div
        style={{
          position: "absolute", top: 50, left: 0, width: 1080, textAlign: "center",
          fontFamily: FONT, fontSize: 28, fontWeight: 700, color: C.muted, letterSpacing: 4,
        }}
      >
        ADEGAN {scene + 1} / 6
      </div>
      <div style={{ position: "absolute", bottom: 0, left: 0, height: 10, width: (frame / 1800) * 1080, background: C.yellow }} />
    </AbsoluteFill>
  );
};
