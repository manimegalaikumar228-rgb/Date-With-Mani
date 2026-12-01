import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, CalendarHeart, Heart } from 'lucide-react';
import { BENCH_ARTWORK_SRC, FLOWER_OPTIONS } from '../data/parkData';
import { FlowerOption } from '../types/park';
import { soundEngine } from '../utils/soundEngine';
import { FlowerIcon } from './FlowerIcons';

interface BenchSceneProps {
  giftedFlower: FlowerOption | null;
  hasBooked: boolean;
  onSelectFlower: (flower: FlowerOption) => void;
  onAskOut: () => void;
  onReturnToPark: () => void;
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vr: number;
  life: number;
  maxLife: number;
  kind: 'heart' | 'sparkle' | 'petal';
  color: string;
}

interface ImageBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

const INTRO_LINE =
  "Hey! You found me! The afternoon sun is so lovely here—sit right next to me. Did you bring flowers from the garden?";

const BOOKED_LINE =
  "I'm already looking forward to our date! Feel free to relax here on the bench or wander around the park anytime.";

export const BenchScene: React.FC<BenchSceneProps> = ({
  giftedFlower,
  hasBooked,
  onSelectFlower,
  onAskOut,
  onReturnToPark,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const particleCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<BurstParticle[]>([]);

  const [naturalRatio, setNaturalRatio] = useState(16 / 9);
  const [imageBox, setImageBox] = useState<ImageBox | null>(null);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [reactionPulseKey, setReactionPulseKey] = useState(0);

  // Determine active dialogue text
  const fullDialogue = hasBooked
    ? BOOKED_LINE
    : giftedFlower
      ? giftedFlower.maniReaction
      : INTRO_LINE;

  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(true);

  // Typewriter dialogue synced with Animal Crossing-style pitched blips
  useEffect(() => {
    setDisplayedText('');
    setIsTyping(true);
    let idx = 0;

    const timer = window.setInterval(() => {
      idx += 1;
      const nextSlice = fullDialogue.slice(0, idx);
      setDisplayedText(nextSlice);

      const ch = fullDialogue.charCodeAt(idx - 1);
      if (idx % 2 === 1 && ch > 32) {
        soundEngine.playDialogueBlip(ch);
      }

      if (idx >= fullDialogue.length) {
        window.clearInterval(timer);
        setIsTyping(false);
      }
    }, 24);

    return () => window.clearInterval(timer);
  }, [fullDialogue]);

  // Compute exact rendered image rectangle for object-cover at object-position 54% 36%
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateBox = () => {
      const cw = el.clientWidth;
      const ch = el.clientHeight;
      if (!cw || !ch) return;

      const posX = 0.54;
      const posY = 0.36;
      const containerRatio = cw / ch;

      let rw: number;
      let rh: number;
      if (containerRatio > naturalRatio) {
        rw = cw;
        rh = cw / naturalRatio;
      } else {
        rh = ch;
        rw = ch * naturalRatio;
      }

      setImageBox({
        left: (cw - rw) * posX,
        top: (ch - rh) * posY,
        width: rw,
        height: rh,
      });
    };

    updateBox();
    const observer = new ResizeObserver(updateBox);
    observer.observe(el);
    return () => observer.disconnect();
  }, [naturalRatio]);

  // Spawn joyful particle burst (hearts, sparkles, petals) around Mani on flower gift
  const triggerCelebrationBurst = (colors: string[]) => {
    const container = containerRef.current;
    if (!container) return;

    const originX = imageBox
      ? imageBox.left + imageBox.width * 0.57
      : container.clientWidth * 0.55;
    const originY = imageBox
      ? imageBox.top + imageBox.height * 0.52
      : container.clientHeight * 0.45;

    const nextParticles: BurstParticle[] = [];
    for (let i = 0; i < 48; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.4;
      const speed = 130 + Math.random() * 250;
      const roll = Math.random();
      const kind: BurstParticle['kind'] =
        roll < 0.36 ? 'heart' : roll < 0.68 ? 'sparkle' : 'petal';
      const color =
        kind === 'heart'
          ? ['#F06C84', '#FF8DA1', '#F7B7C5'][i % 3]
          : kind === 'sparkle'
            ? ['#FCE068', '#FFF7D1', '#F4B83A'][i % 3]
            : colors[i % colors.length];

      nextParticles.push({
        x: originX + (Math.random() - 0.5) * 60,
        y: originY + (Math.random() - 0.5) * 35,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 60,
        size: kind === 'sparkle' ? 7 + Math.random() * 7 : 8 + Math.random() * 7,
        rotation: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 5,
        life: 0,
        maxLife: 1.25 + Math.random() * 0.9,
        kind,
        color,
      });
    }
    particlesRef.current.push(...nextParticles);
  };

  // Particle animation loop
  useEffect(() => {
    const canvas = particleCanvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = container.clientWidth * dpr;
      canvas.height = container.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const drawHeart = (size: number, color: string) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      const s = size * 0.6;
      ctx.moveTo(0, s * 0.35);
      ctx.bezierCurveTo(0, -s * 0.45, -s, -s * 0.45, -s, s * 0.15);
      ctx.bezierCurveTo(-s, s * 0.72, 0, s * 1.15, 0, s * 1.4);
      ctx.bezierCurveTo(0, s * 1.15, s, s * 0.72, s, s * 0.15);
      ctx.bezierCurveTo(s, -s * 0.45, 0, -s * 0.45, 0, s * 0.35);
      ctx.fill();
    };

    const drawSparkle = (size: number, color: string) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        const ox = Math.cos(a) * size;
        const oy = Math.sin(a) * size;
        const ix = Math.cos(a + Math.PI / 4) * size * 0.28;
        const iy = Math.sin(a + Math.PI / 4) * size * 0.28;
        if (i === 0) ctx.moveTo(ox, oy);
        else ctx.lineTo(ox, oy);
        ctx.lineTo(ix, iy);
      }
      ctx.closePath();
      ctx.fill();
    };

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      ctx.clearRect(0, 0, container.clientWidth, container.clientHeight);

      const list = particlesRef.current;
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          list.splice(i, 1);
          continue;
        }
        p.vy += 210 * dt; // Gentle gravity
        p.vx *= 0.985;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rotation += p.vr * dt;

        const progress = p.life / p.maxLife;
        const alpha = progress < 0.7 ? 1 : 1 - (progress - 0.7) / 0.3;

        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);

        if (p.kind === 'heart') {
          drawHeart(p.size, p.color);
        } else if (p.kind === 'sparkle') {
          drawSparkle(p.size, p.color);
        } else {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 0.65, p.size * 0.36, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  const handleGiftFlower = (flower: FlowerOption) => {
    soundEngine.playFlowerGiftChime();
    onSelectFlower(flower);
    setReactionPulseKey((k) => k + 1);
    triggerCelebrationBurst(flower.petalColors);
  };

  const skipTypewriter = () => {
    if (isTyping) {
      setDisplayedText(fullDialogue);
      setIsTyping(false);
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full overflow-hidden bg-[#92C870] select-none"
    >
      {/* Full-bleed illustrated artwork of Mani on her park bench */}
      <img
        src={BENCH_ARTWORK_SRC}
        alt="Mani sitting on a sunlit wooden park bench wearing a pastel yellow floral sundress and yellow hair bow, with an empty spot right beside her"
        referrerPolicy="no-referrer"
        onLoad={(e) => {
          const nw = e.currentTarget.naturalWidth;
          const nh = e.currentTarget.naturalHeight;
          if (nw && nh) setNaturalRatio(nw / nh);
          setImageLoaded(true);
        }}
        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${
          imageLoaded ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ objectPosition: '54% 36%' }}
      />

      {/* Subtle warm sunlit scrim at bottom for high-contrast dialogue readability */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[46%] bg-gradient-to-t from-[#241B10]/55 via-[#241B10]/18 to-transparent"
        aria-hidden="true"
      />

      {/* Precision-aligned character overlay layer matching the exact rendered artwork frame */}
      {imageBox && (
        <div
          className="pointer-events-none absolute"
          style={{
            left: `${imageBox.left}px`,
            top: `${imageBox.top}px`,
            width: `${imageBox.width}px`,
            height: `${imageBox.height}px`,
          }}
        >
          {/* Living animated butterflies drifting gently in the summer air */}
          <div
            className="absolute animate-butterfly"
            style={{ left: '43%', top: '21%' }}
          >
            <svg width="28" height="22" viewBox="0 0 28 22" className="animate-wing drop-shadow-sm">
              <ellipse cx="9" cy="9" rx="7" ry="5.5" transform="rotate(-22 9 9)" fill="#F5B83B" stroke="#4D3319" strokeWidth="1.2" />
              <ellipse cx="19" cy="9" rx="7" ry="5.5" transform="rotate(22 19 9)" fill="#F5B83B" stroke="#4D3319" strokeWidth="1.2" />
              <ellipse cx="10" cy="15" rx="4.5" ry="3.5" fill="#F29E2E" stroke="#4D3319" strokeWidth="1.1" />
              <ellipse cx="18" cy="15" rx="4.5" ry="3.5" fill="#F29E2E" stroke="#4D3319" strokeWidth="1.1" />
              <rect x="13" y="6" width="2" height="11" rx="1" fill="#4D3319" />
            </svg>
          </div>

          <div
            className="absolute animate-butterfly"
            style={{ left: '68%', top: '19%', animationDelay: '-3.4s' }}
          >
            <svg width="22" height="18" viewBox="0 0 28 22" className="animate-wing drop-shadow-sm">
              <ellipse cx="9" cy="9" rx="7" ry="5.5" transform="rotate(-22 9 9)" fill="#FFFDF6" stroke="#B7C4B4" strokeWidth="1.2" />
              <ellipse cx="19" cy="9" rx="7" ry="5.5" transform="rotate(22 19 9)" fill="#FFFDF6" stroke="#B7C4B4" strokeWidth="1.2" />
              <rect x="13" y="6" width="2" height="10" rx="1" fill="#7D766B" />
            </svg>
          </div>

          {/* Subtle cozy highlight on the empty seat beside Mani */}
          {!giftedFlower && (
            <div
              className="absolute -translate-x-1/2 -translate-y-1/2 animate-float-slow"
              style={{ left: '45.5%', top: '60.5%' }}
            >
              <div className="px-3 py-1 rounded-full bg-[#FFFDF6]/90 border-2 border-[#E7DCBC] shadow-md text-xs font-semibold text-[#4A3B2B] whitespace-nowrap">
                Your seat
              </div>
            </div>
          )}

          {/* Delighted rosy cheek glow + happy floating heart when Mani receives flowers */}
          {giftedFlower && (
            <React.Fragment key={reactionPulseKey}>
              {/* Soft warm cheek blush enhancement */}
              <div
                className="absolute rounded-full blur-[6px] opacity-55"
                style={{
                  left: '54.4%',
                  top: '48.2%',
                  width: `${imageBox.height * 0.036}px`,
                  height: `${imageBox.height * 0.022}px`,
                  transform: 'translate(-50%, -50%)',
                  backgroundColor: '#FF7D93',
                }}
              />
              <div
                className="absolute rounded-full blur-[6px] opacity-55"
                style={{
                  left: '60.2%',
                  top: '48.2%',
                  width: `${imageBox.height * 0.036}px`,
                  height: `${imageBox.height * 0.022}px`,
                  transform: 'translate(-50%, -50%)',
                  backgroundColor: '#FF7D93',
                }}
              />

              {/* Happy floating emotion badge beside Mani's head */}
              <div
                className="absolute -translate-x-1/2 -translate-y-1/2 animate-float-slow"
                style={{ left: '65.2%', top: '36.5%' }}
              >
                <div className="w-10 h-10 rounded-full bg-[#FFFDF6] border-2 border-[#F2C3CE] shadow-md flex items-center justify-center">
                  <Heart className="w-5 h-5 text-[#E56178] fill-[#E56178]" />
                </div>
              </div>

              {/* Chosen Bouquet nestled right in Mani's hands on the bench */}
              <div
                className="absolute animate-bouquet-pop"
                style={{
                  left: '55.8%',
                  top: '62.5%',
                  width: `${Math.max(76, imageBox.height * 0.165)}px`,
                  height: `${Math.max(76, imageBox.height * 0.165)}px`,
                }}
              >
                <div className="w-full h-full drop-shadow-[0_6px_10px_rgba(62,47,35,0.28)]">
                  <FlowerIcon
                    flower={giftedFlower.id}
                    bouquet
                    className="w-full h-full"
                  />
                </div>
              </div>
            </React.Fragment>
          )}
        </div>
      )}

      {/* Celebratory Canvas Particle Layer (hearts, sparkles, petals) */}
      <canvas
        ref={particleCanvasRef}
        className="pointer-events-none absolute inset-0 w-full h-full z-20"
      />

      {/* Top-Left Back to Park Button */}
      <div className="absolute top-4 left-4 z-30">
        <button
          type="button"
          onClick={() => {
            soundEngine.playSoftClick();
            onReturnToPark();
          }}
          className="h-11 px-4 rounded-full bg-[#FDFBF3]/95 hover:bg-[#FFFDF6] border-2 border-[#E5D9B8] shadow-md text-sm font-semibold text-[#3E2F23] inline-flex items-center gap-2 transition-transform active:scale-95 whitespace-nowrap cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 shrink-0 text-[#4E7A51]" />
          <span>Back to Park</span>
        </button>
      </div>

      {/* Bottom Interactive Animal Crossing Dialogue + Flower Gifting Panel */}
      <div className="absolute inset-x-0 bottom-0 z-30 px-4 pb-4 sm:px-6 sm:pb-6 flex justify-center">
        <div className="w-full max-w-[780px] space-y-3">
          {/* 4 Clickable Flower Cards Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {FLOWER_OPTIONS.map((flower) => {
              const isSelected = giftedFlower?.id === flower.id;
              return (
                <button
                  key={flower.id}
                  type="button"
                  onClick={() => handleGiftFlower(flower)}
                  className={`group relative flex items-center gap-2.5 p-2.5 sm:px-3.5 sm:py-2.5 rounded-2xl border-2 text-left transition-all duration-150 cursor-pointer ${
                    isSelected
                      ? 'bg-[#FFFDF6] border-[#4E7A51] shadow-[0_6px_18px_rgba(78,122,81,0.28)] -translate-y-0.5'
                      : 'bg-[#FDFBF3]/95 border-[#E5D9B8] hover:border-[#CBB88A] hover:-translate-y-0.5 shadow-md'
                  }`}
                >
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105"
                    style={{ backgroundColor: flower.softBg }}
                  >
                    <FlowerIcon flower={flower.id} className="w-9 h-9" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#3E2F23] truncate">
                      {flower.name}
                    </div>
                    <div className="text-xs text-[#726352] truncate">
                      {isSelected ? 'Gifted!' : flower.tagline}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Cozy Animal Crossing Speech Bubble */}
          <div
            onClick={skipTypewriter}
            className="ac-dialogue relative rounded-[26px] px-5 pt-6 pb-5 sm:px-7 sm:pt-7 sm:pb-5 cursor-pointer"
          >
            {/* Mani's Floating Name Tag */}
            <div className="absolute -top-4 left-6 px-4 py-1 rounded-full bg-[#F2CC59] border-2 border-[#D4A734] shadow-sm">
              <span className="font-display text-sm sm:text-base font-bold text-[#3E2F23] tracking-tight">
                Mani
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-[15px] sm:text-base text-[#3E2F23] leading-relaxed font-medium min-h-[3rem] flex-1">
                {displayedText}
                {!isTyping && !giftedFlower && (
                  <span
                    aria-hidden="true"
                    className="inline-block ml-2 text-[#D4A734] animate-caret-bounce"
                  >
                    ▾
                  </span>
                )}
              </p>

              {/* Reveal "Ask Mani Out" CTA once a flower has been selected */}
              {giftedFlower && (
                <div className="shrink-0 flex sm:flex-col items-stretch">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      soundEngine.playSoftClick();
                      onAskOut();
                    }}
                    className="ac-button-sun w-full sm:w-auto px-5 py-3 rounded-2xl text-sm sm:text-base font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
                  >
                    <CalendarHeart className="w-5 h-5 shrink-0" />
                    <span>{hasBooked ? 'Book Another Date' : 'Ask Mani Out'}</span>
                  </button>
                </div>
              )}
            </div>

            {!giftedFlower && (
              <p className="text-xs text-[#7D6E5C] mt-2">
                Pick a bouquet above to hand to Mani.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
