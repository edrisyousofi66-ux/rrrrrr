import React from 'react';
import {
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  Easing,
  AbsoluteFill,
  Audio,
  staticFile,
} from 'remotion';

// =============================================================================
// COMPOSITION CONFIG (Required for auto-discovery)
// =============================================================================
export const compositionConfig = {
  id: 'EducationalStudioNarrated',
  durationInSeconds: 10,
  fps: 30,
  width: 1080,
  height: 1920,
};

// =============================================================================
// NARRATION SETUP
// -----------------------------------------------------------------------------
// Put the voice-over file here:  public/narration.mp3  (about 10 seconds, male
// Dari voice, documentary tone). Create it with any Persian TTS (ElevenLabs,
// Azure fa-IR-FaridNeural, etc.) from the 3 lines in SEGMENTS below, read in
// order with a short pause between lines.
// The subtitles and animations are timed to the lines below:
//   Line 1: 0.0s - 3.0s    Line 2: 3.0s - 6.5s    Line 3: 6.5s - 10.0s
// =============================================================================
const NARRATION_FILE = 'narration.mp3';
const MUSIC_FILE: string | null = null; // e.g. 'music.mp3' (soft background music)

// =============================================================================
// PRE-GENERATED DATA (computed once, NOT during render)
// =============================================================================
const seededRandom = (seed: number): number => {
  const x = Math.sin(seed * 9999) * 10000;
  return x - Math.floor(x);
};

const FONT = "'Vazirmatn', 'Noto Naskh Arabic', Tahoma, Arial, sans-serif";

const PARTICLES = Array.from({ length: 44 }, (_, i) => ({
  x: seededRandom(i + 1) * 100,
  y: seededRandom(i + 101) * 100,
  size: 3 + seededRandom(i + 201) * 9,
  speed: 0.03 + seededRandom(i + 301) * 0.07,
  phase: seededRandom(i + 401) * Math.PI * 2,
  opacity: 0.15 + seededRandom(i + 501) * 0.45,
}));

const WAVE_BARS = Array.from({ length: 29 }, (_, i) => ({
  base: 0.35 + seededRandom(i + 700) * 0.65,
  speed: 0.35 + seededRandom(i + 800) * 0.5,
  phase: seededRandom(i + 900) * 10,
}));

type Segment = { start: number; end: number; text: string };

const SEGMENTS: Segment[] = [
  { start: 0, end: 90, text: 'آیا می‌دانید؟ هر موضوعی را می‌توان آسان یاد گرفت' },
  { start: 90, end: 195, text: 'ما هر درس را با تصویر، انیمیشن و توضیح ساده می‌سازیم' },
  { start: 195, end: 300, text: 'موضوع شما چیست؟ همین حالا برای ما بفرستید' },
];

const CARDS = [
  { label: 'تصاویر واقعی و سینمایی', color: '#38bdf8', start: 100, icon: 'globe' },
  { label: 'انیمیشن تخته سفید', color: '#34d399', start: 126, icon: 'chart' },
  { label: 'توضیح ساده و علمی', color: '#fbbf24', start: 152, icon: 'atom' },
];

const clampOpts = {
  extrapolateLeft: 'clamp' as const,
  extrapolateRight: 'clamp' as const,
};

// =============================================================================
// HELPERS
// =============================================================================
const sceneOpacity = (
  frame: number,
  start: number,
  end: number,
  fadeIn: boolean,
  fadeOut: boolean
): number => {
  const a = fadeIn ? interpolate(frame, [start, start + 12], [0, 1], clampOpts) : 1;
  const b = fadeOut ? interpolate(frame, [end - 12, end], [1, 0], clampOpts) : 1;
  return Math.min(a, b);
};

const IconDraw: React.FC<{ type: string; progress: number; color: string }> = ({
  type,
  progress,
  color,
}) => {
  const common = {
    fill: 'none',
    stroke: color,
    strokeWidth: 7,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    pathLength: 1,
    strokeDasharray: 1,
    strokeDashoffset: 1 - progress,
  };
  return (
    <svg width="150" height="150" viewBox="-75 -75 150 150">
      {type === 'globe' && (
        <g>
          <circle cx="0" cy="0" r="58" {...common} />
          <ellipse cx="0" cy="0" rx="25" ry="58" {...common} />
          <path d="M -58 0 L 58 0" {...common} />
          <path d="M -48 -30 Q 0 -20 48 -30" {...common} />
          <path d="M -48 30 Q 0 20 48 30" {...common} />
        </g>
      )}
      {type === 'chart' && (
        <g>
          <path d="M -58 -58 L -58 58 L 58 58" {...common} />
          <path d="M -35 40 L -35 5" {...common} />
          <path d="M -5 40 L -5 -20" {...common} />
          <path d="M 25 40 L 25 -40" {...common} />
          <path d="M -50 -5 L -15 -30 L 10 -10 L 50 -50" {...common} />
        </g>
      )}
      {type === 'atom' && (
        <g>
          <ellipse cx="0" cy="0" rx="60" ry="22" {...common} />
          <ellipse cx="0" cy="0" rx="60" ry="22" transform="rotate(60)" {...common} />
          <ellipse cx="0" cy="0" rx="60" ry="22" transform="rotate(120)" {...common} />
          <circle cx="0" cy="0" r="8" fill={color} opacity={progress} />
        </g>
      )}
    </svg>
  );
};

// =============================================================================
// MAIN COMPONENT
// =============================================================================
const EducationalStudioNarrated: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  // ---- Global ----
  const globalFade = interpolate(frame, [durationInFrames - 8, durationInFrames], [1, 0], clampOpts);
  const hue = interpolate(frame, [0, durationInFrames], [0, 25], clampOpts);
  const cameraZoom = interpolate(frame, [0, durationInFrames], [1, 1.08], clampOpts);

  // ---- Scene opacities ----
  const s1 = sceneOpacity(frame, 0, 100, false, true);
  const s2 = sceneOpacity(frame, 90, 205, true, true);
  const s3 = sceneOpacity(frame, 195, 300, true, false);

  // ---- Scene 1 ----
  const orbScale = interpolate(frame, [0, 28], [0, 1], {
    ...clampOpts,
    easing: Easing.out(Easing.back(1.7)),
  });
  const orbFloat = Math.sin(frame / 12) * 14;
  const qPulse = 1 + Math.sin(frame / 6) * 0.04;
  const s1TitleO = interpolate(frame, [18, 38], [0, 1], clampOpts);
  const s1TitleY = interpolate(frame, [18, 38], [70, 0], {
    ...clampOpts,
    easing: Easing.out(Easing.cubic),
  });

  // ---- Scene 2 ----
  const s2TitleO = interpolate(frame, [92, 110], [0, 1], clampOpts);
  const s2TitleY = interpolate(frame, [92, 110], [-40, 0], {
    ...clampOpts,
    easing: Easing.out(Easing.cubic),
  });

  // ---- Scene 3 ----
  const playScale = interpolate(frame, [198, 226], [0, 1], {
    ...clampOpts,
    easing: Easing.out(Easing.back(1.8)),
  });
  const playPulse = 1 + Math.sin(frame / 5) * 0.035;
  const ringExpand = ((frame - 205) % 40) / 40;
  const s3TitleO = interpolate(frame, [212, 232], [0, 1], clampOpts);
  const s3TitleY = interpolate(frame, [212, 232], [60, 0], {
    ...clampOpts,
    easing: Easing.out(Easing.cubic),
  });
  const ctaO = interpolate(frame, [244, 262], [0, 1], clampOpts);
  const ctaS = interpolate(frame, [244, 262], [0.8, 1], {
    ...clampOpts,
    easing: Easing.out(Easing.back(1.5)),
  });
  const shine = interpolate(frame, [262, 292], [-30, 130], clampOpts);

  // ---- Subtitles ----
  const activeSeg = SEGMENTS.find((s) => frame >= s.start && frame < s.end) || SEGMENTS[2];
  const segWords = activeSeg.text.split(' ');
  const segDur = activeSeg.end - activeSeg.start - 14;
  const segLocal = frame - activeSeg.start;
  const subO = Math.min(
    interpolate(segLocal, [0, 8], [0, 1], clampOpts),
    interpolate(frame, [activeSeg.end - 6, activeSeg.end], [1, 0], clampOpts)
  );
  const subY = interpolate(segLocal, [0, 10], [24, 0], {
    ...clampOpts,
    easing: Easing.out(Easing.cubic),
  });

  // ---- Voice waveform (visual only, frame-based) ----
  const speaking = frame % 90 < 82 ? 1 : 0.15;

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(${165 + hue}deg, #070b24 0%, #121a5c 42%, #0b4a6e 100%)`,
        fontFamily: FONT,
        direction: 'rtl',
        overflow: 'hidden',
        opacity: globalFade,
      }}
    >
      {/* ---------------- AUDIO ---------------- */}
      <Audio src={staticFile(NARRATION_FILE)} volume={1} />
      {MUSIC_FILE ? <Audio src={staticFile(MUSIC_FILE)} volume={0.12} /> : null}

      {/* ---------------- BACKGROUND (with slow camera zoom) ---------------- */}
      <AbsoluteFill style={{ transform: `scale(${cameraZoom})` }}>
        {/* Subtle grid */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: '100%',
            height: '100%',
            backgroundImage:
              'linear-gradient(rgba(125,211,252,0.06) 2px, transparent 2px), linear-gradient(90deg, rgba(125,211,252,0.06) 2px, transparent 2px)',
            backgroundSize: '90px 90px',
            backgroundPosition: `${frame * 0.6}px ${frame * 0.9}px`,
            opacity: 0.8,
          }}
        />
        {/* Aurora blobs */}
        <div
          style={{
            position: 'absolute',
            left: `${20 + Math.sin(frame / 40) * 6}%`,
            top: '22%',
            width: 900,
            height: 900,
            borderRadius: '50%',
            background:
              'radial-gradient(circle, rgba(56,189,248,0.32) 0%, rgba(56,189,248,0) 70%)',
            transform: 'translate(-50%, -50%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: `${82 + Math.cos(frame / 45) * 6}%`,
            top: '70%',
            width: 1000,
            height: 1000,
            borderRadius: '50%',
            background:
              'radial-gradient(circle, rgba(167,139,250,0.30) 0%, rgba(167,139,250,0) 70%)',
            transform: 'translate(-50%, -50%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: '55%',
            top: '48%',
            width: 800,
            height: 800,
            borderRadius: '50%',
            background:
              'radial-gradient(circle, rgba(251,191,36,0.16) 0%, rgba(251,191,36,0) 70%)',
            transform: `translate(-50%, -50%) scale(${1 + Math.sin(frame / 30) * 0.1})`,
          }}
        />
        {/* Particles */}
        {PARTICLES.map((p, i) => {
          const yPos = (((p.y - frame * p.speed * 3) % 100) + 100) % 100;
          const xOff = Math.sin(frame / 22 + p.phase) * 1.4;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: `${p.x + xOff}%`,
                top: `${yPos}%`,
                width: p.size,
                height: p.size,
                borderRadius: '50%',
                backgroundColor: '#e0f2fe',
                opacity: p.opacity,
                boxShadow: '0 0 14px rgba(224,242,254,0.8)',
              }}
            />
          );
        })}
      </AbsoluteFill>

      {/* ---------------- SCENE 1: QUESTION ---------------- */}
      <AbsoluteFill style={{ opacity: s1 }}>
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '30%',
            width: 560,
            height: 560,
            transform: `translate(-50%, calc(-50% + ${orbFloat}px)) scale(${orbScale})`,
          }}
        >
          {[0, 1, 2].map((r) => {
            const t = (((frame + r * 18) % 54) / 54);
            return (
              <div
                key={r}
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  width: 420,
                  height: 420,
                  borderRadius: '50%',
                  border: '4px solid rgba(125,211,252,0.7)',
                  transform: `translate(-50%, -50%) scale(${0.8 + t * 0.7})`,
                  opacity: (1 - t) * 0.7,
                }}
              />
            );
          })}
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              width: 420,
              height: 420,
              borderRadius: '50%',
              transform: 'translate(-50%, -50%)',
              background:
                'radial-gradient(circle at 35% 30%, #fff7cc 0%, #fbbf24 40%, #f59e0b 75%, #b45309 100%)',
              boxShadow:
                '0 0 120px rgba(251,191,36,0.75), inset 0 -30px 60px rgba(180,83,9,0.5)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              transform: `translate(-50%, -52%) scale(${qPulse})`,
              fontSize: 330,
              fontWeight: 900,
              color: '#1e1b4b',
              lineHeight: 1,
              margin: 0,
            }}
          >
            ؟
          </div>
        </div>

        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '53%',
            width: '92%',
            transform: `translate(-50%, calc(-50% + ${s1TitleY}px))`,
            opacity: s1TitleO,
            textAlign: 'center',
          }}
        >
          <h1
            style={{
              margin: 0,
              fontSize: 118,
              fontWeight: 900,
              lineHeight: 1.3,
              color: '#ffffff',
              textShadow: '0 6px 40px rgba(56,189,248,0.8), 0 3px 8px rgba(0,0,0,0.5)',
            }}
          >
            آیا می‌دانید؟
          </h1>
        </div>
      </AbsoluteFill>

      {/* ---------------- SCENE 2: THREE METHODS ---------------- */}
      <AbsoluteFill style={{ opacity: s2 }}>
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '17%',
            width: '92%',
            transform: `translate(-50%, calc(-50% + ${s2TitleY}px))`,
            opacity: s2TitleO,
            textAlign: 'center',
          }}
        >
          <h2
            style={{
              margin: 0,
              fontSize: 96,
              fontWeight: 900,
              lineHeight: 1.3,
              color: '#ffffff',
              textShadow: '0 6px 34px rgba(167,139,250,0.8), 0 3px 8px rgba(0,0,0,0.5)',
            }}
          >
            یادگیری آسان
          </h2>
        </div>

        {CARDS.map((c, i) => {
          const p = interpolate(frame, [c.start, c.start + 22], [0, 1], {
            ...clampOpts,
            easing: Easing.out(Easing.cubic),
          });
          const draw = interpolate(frame, [c.start + 6, c.start + 36], [0, 1], {
            ...clampOpts,
            easing: Easing.inOut(Easing.cubic),
          });
          const float = Math.sin(frame / 16 + i) * 5;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: '50%',
                top: `${31 + i * 13.5}%`,
                width: 900,
                height: 220,
                transform: `translate(calc(-50% + ${(1 - p) * 420}px), calc(-50% + ${float}px))`,
                opacity: p,
                borderRadius: 40,
                background: 'rgba(255,255,255,0.10)',
                border: `3px solid ${c.color}`,
                boxShadow: `0 0 50px ${c.color}55, inset 0 0 40px rgba(255,255,255,0.05)`,
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                direction: 'rtl',
                padding: '0 40px',
                gap: 36,
              }}
            >
              <div
                style={{
                  width: 160,
                  height: 160,
                  borderRadius: 32,
                  backgroundColor: 'rgba(7,11,36,0.55)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <IconDraw type={c.icon} progress={draw} color={c.color} />
              </div>
              <p
                style={{
                  margin: 0,
                  fontSize: 58,
                  fontWeight: 800,
                  color: '#ffffff',
                  lineHeight: 1.4,
                  textShadow: '0 3px 12px rgba(0,0,0,0.5)',
                }}
              >
                {c.label}
              </p>
            </div>
          );
        })}
      </AbsoluteFill>

      {/* ---------------- SCENE 3: CALL TO ACTION ---------------- */}
      <AbsoluteFill style={{ opacity: s3 }}>
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '27%',
            width: 500,
            height: 500,
            transform: `translate(-50%, -50%) scale(${playScale * playPulse})`,
          }}
        >
          {frame > 205 && (
            <div
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                width: 330,
                height: 330,
                borderRadius: '50%',
                border: '5px solid rgba(251,191,36,0.8)',
                transform: `translate(-50%, -50%) scale(${1 + ringExpand * 0.7})`,
                opacity: 1 - ringExpand,
              }}
            />
          )}
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              width: 330,
              height: 330,
              borderRadius: '50%',
              transform: 'translate(-50%, -50%)',
              background: 'linear-gradient(135deg, #fbbf24, #f97316)',
              boxShadow: '0 0 100px rgba(251,191,36,0.8), 0 20px 50px rgba(0,0,0,0.4)',
            }}
          />
          <svg
            width="500"
            height="500"
            viewBox="-250 -250 500 500"
            style={{ position: 'absolute', left: 0, top: 0 }}
          >
            <path
              d="M 55 0 L -45 -70 L -45 70 Z"
              transform="scale(-1,1)"
              fill="#1e1b4b"
              stroke="#1e1b4b"
              strokeWidth="14"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '46%',
            width: '92%',
            transform: `translate(-50%, calc(-50% + ${s3TitleY}px))`,
            opacity: s3TitleO,
            textAlign: 'center',
          }}
        >
          <h2
            style={{
              margin: 0,
              fontSize: 112,
              fontWeight: 900,
              lineHeight: 1.3,
              color: '#ffffff',
              textShadow: '0 6px 40px rgba(251,191,36,0.7), 0 3px 8px rgba(0,0,0,0.5)',
            }}
          >
            موضوع شما چیست؟
          </h2>
        </div>

        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '57%',
            width: '80%',
            transform: `translate(-50%, -50%) scale(${ctaS})`,
            opacity: ctaO,
            textAlign: 'center',
            padding: '30px 20px',
            borderRadius: 40,
            overflow: 'hidden',
            background: 'linear-gradient(90deg, #f59e0b, #fbbf24)',
            boxShadow: '0 12px 50px rgba(251,191,36,0.55)',
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: `${shine}%`,
              top: 0,
              width: '18%',
              height: '100%',
              background: 'rgba(255,255,255,0.5)',
              transform: 'skewX(-20deg)',
            }}
          />
          <p
            style={{
              margin: 0,
              fontSize: 62,
              fontWeight: 900,
              color: '#1e1b4b',
              position: 'relative',
            }}
          >
            همین حالا بفرستید
          </p>
        </div>
      </AbsoluteFill>

      {/* ---------------- SUBTITLES (synced with narration) ---------------- */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '72%',
          width: '90%',
          transform: `translate(-50%, calc(-50% + ${subY}px))`,
          opacity: subO,
          textAlign: 'center',
          padding: '26px 30px',
          borderRadius: 36,
          backgroundColor: 'rgba(7,11,36,0.72)',
          border: '2px solid rgba(255,255,255,0.18)',
          boxShadow: '0 10px 40px rgba(0,0,0,0.45)',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: 'center',
            direction: 'rtl',
            gap: '4px 16px',
          }}
        >
          {segWords.map((w, i) => {
            const wStart = (i * segDur) / segWords.length;
            const active = segLocal >= wStart && segLocal < wStart + segDur / segWords.length;
            const past = segLocal >= wStart + segDur / segWords.length;
            return (
              <span
                key={i}
                style={{
                  fontSize: 58,
                  fontWeight: 800,
                  lineHeight: 1.5,
                  color: active ? '#fbbf24' : past ? '#ffffff' : 'rgba(255,255,255,0.45)',
                  transform: `scale(${active ? 1.12 : 1})`,
                  textShadow: active
                    ? '0 0 24px rgba(251,191,36,0.9)'
                    : '0 2px 8px rgba(0,0,0,0.6)',
                  display: 'inline-block',
                }}
              >
                {w}
              </span>
            );
          })}
        </div>
      </div>

      {/* ---------------- VOICE WAVEFORM ---------------- */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '80.5%',
          transform: 'translate(-50%, -50%)',
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          gap: 9,
          height: 90,
        }}
      >
        {WAVE_BARS.map((b, i) => {
          const amp =
            (0.5 + 0.5 * Math.sin(frame * b.speed + b.phase)) * b.base * speaking;
          const h = 10 + amp * 80;
          const mid = 1 - Math.abs(i - 14) / 16;
          return (
            <div
              key={i}
              style={{
                width: 10,
                height: h * (0.55 + mid * 0.6),
                borderRadius: 6,
                background: 'linear-gradient(180deg, #7dd3fc, #fbbf24)',
                opacity: 0.9,
                boxShadow: '0 0 12px rgba(125,211,252,0.6)',
              }}
            />
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export default EducationalStudioNarrated;
