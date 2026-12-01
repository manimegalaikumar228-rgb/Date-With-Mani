import React, { useEffect, useRef, useState } from 'react';
import { Compass, Sparkles } from 'lucide-react';
import {
  PARK_ZONES,
  START_POSITION,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from '../data/parkData';
import { ParkZone, ParkZoneId } from '../types/park';
import { soundEngine } from '../utils/soundEngine';

interface ParkCanvasProps {
  initialPosition?: { x: number; y: number };
  visitedZones: Set<ParkZoneId>;
  onVisitZone: (id: ParkZoneId) => void;
  onSitWithMani: () => void;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

interface Crumb {
  x: number;
  y: number;
  life: number;
}

interface FloatingNote {
  x: number;
  y: number;
  vy: number;
  life: number;
  symbol: string;
  color: string;
}

interface FallingCherry {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

interface TrailMote {
  x: number;
  y: number;
  size: number;
  life: number;
  maxLife: number;
}

interface Butterfly {
  baseX: number;
  baseY: number;
  radiusX: number;
  radiusY: number;
  speed: number;
  phase: number;
  color: string;
  trim: string;
  zone?: 'garden' | 'flowers';
}

interface TreeProp {
  x: number;
  y: number;
  scale: number;
  fruit?: 'peach' | 'cherry';
}

interface Flagstone {
  x: number;
  y: number;
  rx: number;
  ry: number;
  rot: number;
  shade: string;
}

const getZone = (id: ParkZoneId): ParkZone =>
  PARK_ZONES.find((z) => z.id === id) || PARK_ZONES[0];

const TOTAL_EXPLORABLE_SPOTS = PARK_ZONES.filter((z) => z.id !== 'bench').length;

// Curated lush tree placements framing the expanded 2200x1500 park without blocking paths or zones
const PARK_TREES: TreeProp[] = [
  // Perimeter northern & western meadow
  { x: 130, y: 205, scale: 1.06 },
  { x: 245, y: 175, scale: 0.96, fruit: 'cherry' },
  { x: 675, y: 175, scale: 1.02, fruit: 'peach' },
  { x: 1185, y: 175, scale: 1.04 },
  { x: 1815, y: 190, scale: 1.08, fruit: 'peach' },
  { x: 2070, y: 280, scale: 1.06 },
  { x: 2085, y: 760, scale: 1.1, fruit: 'peach' },
  { x: 2075, y: 1030, scale: 1.04 },
  { x: 2055, y: 1335, scale: 1.08 },
  { x: 1620, y: 1385, scale: 1.02, fruit: 'peach' },
  { x: 1065, y: 1380, scale: 1.05 },
  { x: 525, y: 1375, scale: 1.0, fruit: 'peach' },
  { x: 165, y: 1310, scale: 1.1 },
  { x: 135, y: 950, scale: 1.02 },
  { x: 130, y: 540, scale: 0.96, fruit: 'cherry' },
  // Interior scenic accent trees
  { x: 655, y: 560, scale: 0.94, fruit: 'peach' },
  { x: 1185, y: 585, scale: 0.96, fruit: 'peach' },
  { x: 1640, y: 635, scale: 1.04 },
  { x: 1645, y: 915, scale: 0.95, fruit: 'peach' },
  { x: 1055, y: 970, scale: 0.94 },
];

const PARK_BUSHES = [
  { x: 255, y: 1015, r: 28 },
  { x: 565, y: 990, r: 26 },
  { x: 1015, y: 1140, r: 26 },
  { x: 1555, y: 1150, r: 28 },
  { x: 1240, y: 830, r: 26 },
  { x: 1595, y: 845, r: 29 },
  { x: 1145, y: 375, r: 25 },
  { x: 685, y: 355, r: 26 },
  { x: 1735, y: 410, r: 25 },
];

// Winding sunlit cobblestone pathways linking every park location
const PATH_BRANCHES: Array<Array<[number, number]>> = [
  // Entrance -> Central Crossroads -> Mani's Bench -> Playground
  [
    [220, 1230],
    [390, 1085],
    [600, 960],
    [880, 825],
    [1160, 785],
    [1420, 815],
    [1685, 730],
    [1860, 610],
  ],
  // Central Crossroads -> Duck Pond -> Cherry Picking Area
  [
    [600, 960],
    [525, 795],
    [505, 650],
    [515, 455],
    [470, 330],
  ],
  // Cherry Picking -> Bird Feeding Patch -> Skate Park -> Playground
  [
    [525, 300],
    [720, 315],
    [920, 345],
    [1210, 335],
    [1470, 355],
    [1725, 435],
    [1840, 500],
  ],
  // Bird Feeding Patch -> Central Crossroads
  [
    [920, 345],
    [905, 575],
    [880, 825],
  ],
  // South Entrance / Crossroads -> Dog Area -> Blooming Flower Bed -> Butterfly Garden
  [
    [480, 1040],
    [640, 1140],
    [780, 1155],
    [1045, 1180],
    [1315, 1165],
    [1600, 1155],
    [1810, 1145],
  ],
  // Mani's Bench -> Blooming Flower Bed
  [
    [1380, 815],
    [1355, 995],
    [1325, 1135],
  ],
];

function generateFlagstones(): Flagstone[] {
  const stones: Flagstone[] = [];
  const shades = ['#EED2A3', '#F3DCB2', '#E6C592', '#F0D5A7'];
  let seed = 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (const branch of PATH_BRANCHES) {
    for (let i = 0; i < branch.length - 1; i++) {
      const [x1, y1] = branch[i];
      const [x2, y2] = branch[i + 1];
      const dist = Math.hypot(x2 - x1, y2 - y1);
      const steps = Math.max(4, Math.floor(dist / 36));
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const cx = x1 + (x2 - x1) * t;
        const cy = y1 + (y2 - y1) * t;
        for (let k = -1; k <= 1; k += 2) {
          const angle = Math.atan2(y2 - y1, x2 - x1) + Math.PI / 2;
          const offset = k * (15 + rand() * 7);
          stones.push({
            x: cx + Math.cos(angle) * offset + (rand() - 0.5) * 8,
            y: cy + Math.sin(angle) * offset + (rand() - 0.5) * 8,
            rx: 14 + rand() * 7,
            ry: 10 + rand() * 5,
            rot: (rand() - 0.5) * 0.6,
            shade: shades[Math.floor(rand() * shades.length)],
          });
        }
      }
    }
  }
  return stones;
}

const FLAGSTONES = generateFlagstones();

const BUTTERFLIES: Butterfly[] = [
  // Flower Bed butterflies
  { baseX: 1320, baseY: 1185, radiusX: 78, radiusY: 42, speed: 0.9, phase: 0, color: '#F5B53B', trim: '#533519', zone: 'flowers' },
  { baseX: 1365, baseY: 1215, radiusX: 55, radiusY: 36, speed: 1.15, phase: 2.1, color: '#FFFDF5', trim: '#AAB8A8', zone: 'flowers' },
  { baseX: 1265, baseY: 1210, radiusX: 60, radiusY: 32, speed: 0.85, phase: 4.0, color: '#F79BB8', trim: '#9C3E5E', zone: 'flowers' },
  // Butterfly Garden kaleidoscope swarm
  { baseX: 1845, baseY: 1125, radiusX: 86, radiusY: 52, speed: 1.1, phase: 0.4, color: '#6CC4F2', trim: '#295F85', zone: 'garden' },
  { baseX: 1865, baseY: 1145, radiusX: 64, radiusY: 46, speed: 1.35, phase: 1.6, color: '#F5B53B', trim: '#533519', zone: 'garden' },
  { baseX: 1815, baseY: 1155, radiusX: 74, radiusY: 40, speed: 1.0, phase: 2.8, color: '#C1A6F5', trim: '#5A4391', zone: 'garden' },
  { baseX: 1885, baseY: 1105, radiusX: 58, radiusY: 36, speed: 1.25, phase: 3.9, color: '#FF9BBC', trim: '#9E3D60', zone: 'garden' },
  { baseX: 1840, baseY: 1165, radiusX: 92, radiusY: 44, speed: 0.95, phase: 5.1, color: '#FCE06B', trim: '#8F6A16', zone: 'garden' },
  { baseX: 1855, baseY: 1100, radiusX: 48, radiusY: 28, speed: 1.45, phase: 0.9, color: '#FFFDF5', trim: '#99A899', zone: 'garden' },
  // Ambient park butterflies
  { baseX: 1410, baseY: 705, radiusX: 68, radiusY: 32, speed: 0.75, phase: 1.2, color: '#F5B53B', trim: '#533519' },
  { baseX: 430, baseY: 590, radiusX: 70, radiusY: 40, speed: 0.8, phase: 3.1, color: '#FFFDF5', trim: '#AAB8A8' },
  { baseX: 840, baseY: 730, radiusX: 85, radiusY: 45, speed: 0.68, phase: 5.2, color: '#F7DA6B', trim: '#8F6A16' },
];

export const ParkCanvas: React.FC<ParkCanvasProps> = ({
  initialPosition = START_POSITION,
  visitedZones,
  onVisitZone,
  onSitWithMani,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [activeZone, setActiveZone] = useState<ParkZone | null>(null);
  const [tooltipNote, setTooltipNote] = useState<{
    title: string;
    message: string;
  } | null>(null);
  const [showOnboarding, setShowOnboarding] = useState(
    initialPosition.x === START_POSITION.x &&
      initialPosition.y === START_POSITION.y
  );
  const [benchDirectionDeg, setBenchDirectionDeg] = useState(0);

  // Refs for mutable 60fps simulation state
  const guideRef = useRef({
    x: initialPosition.x,
    y: initialPosition.y,
    vx: 0,
    vy: 0,
    targetX: null as number | null,
    targetY: null as number | null,
    autoSitOnArrive: false,
  });

  const cameraRef = useRef({
    x: initialPosition.x,
    y: initialPosition.y,
  });

  const keysRef = useRef<Set<string>>(new Set());
  const dragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    movedDist: number;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    movedDist: 0,
  });

  const hoveredZoneRef = useRef<ParkZoneId | null>(null);
  const lastHoverPondSoundRef = useRef(0);
  const activeZoneIdRef = useRef<ParkZoneId | null>(null);
  const tooltipTimerRef = useRef<number | null>(null);

  // Dynamic zone animation states
  const ripplesRef = useRef<Ripple[]>([]);
  const crumbsRef = useRef<Crumb[]>([]);
  const notesRef = useRef<FloatingNote[]>([]);
  const cherriesRef = useRef<FallingCherry[]>([]);
  const trailRef = useRef<TrailMote[]>([]);

  const pondZone = getZone('pond');
  const birdsZone = getZone('birds');
  const dogZone = getZone('dog-area');

  const ducksRef = useRef([
    { x: pondZone.x - 35, y: pondZone.y - 10, tx: pondZone.x - 35, ty: pondZone.y - 10, facing: 1, bobPhase: 0 },
    { x: pondZone.x + 45, y: pondZone.y + 22, tx: pondZone.x + 45, ty: pondZone.y + 22, facing: -1, bobPhase: 2.3 },
  ]);

  const birdsRef = useRef([
    { x: birdsZone.x - 30, y: birdsZone.y + 5, hopY: 0, hopVel: 0, peckPhase: 0 },
    { x: birdsZone.x + 15, y: birdsZone.y + 18, hopY: 0, hopVel: 0, peckPhase: 1.7 },
    { x: birdsZone.x + 42, y: birdsZone.y - 8, hopY: 0, hopVel: 0, peckPhase: 3.1 },
  ]);

  const swingRef = useRef({
    angle: 0.14,
    vel: 0,
    riderBounce: 0,
  });

  const cherryShakeRef = useRef(0);
  const skateTrickRef = useRef({
    progress: 0,
    trickTimer: 0,
  });

  const dogStateRef = useRef({
    ballX: dogZone.x + 28,
    ballY: dogZone.y + 10,
    ballZ: 0,
    ballVz: 0,
    dogs: [
      { x: dogZone.x - 42, y: dogZone.y + 12, facing: 1, fur: '#E3A456', accent: '#FFF6E3', speed: 120, wagSpeed: 10 },
      { x: dogZone.x + 54, y: dogZone.y - 14, facing: -1, fur: '#FAF5EC', accent: '#7D583E', speed: 105, wagSpeed: 12 },
    ],
  });

  const flowerSwirlRef = useRef(0);
  const butterflySwirlRef = useRef(0);

  const showToastNote = (title: string, message: string) => {
    setTooltipNote({ title, message });
    if (tooltipTimerRef.current) {
      window.clearTimeout(tooltipTimerRef.current);
    }
    tooltipTimerRef.current = window.setTimeout(() => {
      setTooltipNote(null);
    }, 4600);
  };

  const triggerZoneInteraction = (zone: ParkZone) => {
    soundEngine.unlock();
    onVisitZone(zone.id);

    if (zone.id === 'bench') {
      soundEngine.playSoftClick();
      onSitWithMani();
      return;
    }

    if (zone.id === 'pond') {
      soundEngine.playWaterPlip();
      const rx = zone.x + (Math.random() - 0.5) * 90;
      const ry = zone.y + (Math.random() - 0.5) * 55;
      ripplesRef.current.push(
        { x: rx, y: ry, radius: 6, maxRadius: 58, alpha: 0.9 },
        { x: rx + 10, y: ry - 6, radius: 3, maxRadius: 42, alpha: 0.75 }
      );
      crumbsRef.current.push(
        { x: rx, y: ry, life: 5 },
        { x: rx + 12, y: ry + 6, life: 5 },
        { x: rx - 9, y: ry + 4, life: 5 }
      );
      ducksRef.current.forEach((duck, idx) => {
        duck.tx = rx + (idx === 0 ? -24 : 24);
        duck.ty = ry + (idx === 0 ? -6 : 10);
      });
      showToastNote(zone.name, zone.tooltip);
      return;
    }

    if (zone.id === 'cherry-picking') {
      soundEngine.playCherryShake();
      cherryShakeRef.current = 1.0;
      for (let i = 0; i < 8; i++) {
        cherriesRef.current.push({
          x: zone.x + (Math.random() - 0.5) * 110,
          y: zone.y - 55 + (Math.random() - 0.5) * 30,
          vx: (Math.random() - 0.5) * 40,
          vy: -40 - Math.random() * 40,
          life: 1.4,
        });
      }
      notesRef.current.push(
        { x: zone.x - 18, y: zone.y - 52, vy: -30, life: 1.4, symbol: '✦', color: '#E0485C' },
        { x: zone.x + 28, y: zone.y - 44, vy: -36, life: 1.5, symbol: '✿', color: '#FFB8C8' }
      );
      showToastNote(zone.name, zone.tooltip);
      return;
    }

    if (zone.id === 'birds') {
      soundEngine.playBirdChirp();
      birdsRef.current.forEach((b, idx) => {
        b.hopVel = -(120 + idx * 18);
      });
      notesRef.current.push(
        { x: zone.x - 25, y: zone.y - 20, vy: -32, life: 1.5, symbol: '♪', color: '#E8A825' },
        { x: zone.x + 25, y: zone.y - 25, vy: -38, life: 1.6, symbol: '♫', color: '#4E7A51' }
      );
      showToastNote(zone.name, zone.tooltip);
      return;
    }

    if (zone.id === 'skate-park') {
      soundEngine.playSkateTrick();
      skateTrickRef.current.trickTimer = 1.0;
      notesRef.current.push(
        { x: zone.x - 10, y: zone.y - 36, vy: -36, life: 1.3, symbol: '★', color: '#F2B830' },
        { x: zone.x + 22, y: zone.y - 28, vy: -30, life: 1.4, symbol: '✦', color: '#58B5D9' }
      );
      showToastNote(zone.name, zone.tooltip);
      return;
    }

    if (zone.id === 'playground') {
      soundEngine.playSwingCreak();
      swingRef.current.vel = swingRef.current.angle >= 0 ? -2.3 : 2.3;
      swingRef.current.riderBounce = 1;
      showToastNote(zone.name, zone.tooltip);
      return;
    }

    if (zone.id === 'dog-area') {
      soundEngine.playDogBark();
      const ds = dogStateRef.current;
      ds.ballX = zone.x + (Math.random() - 0.5) * 145;
      ds.ballY = zone.y + (Math.random() - 0.5) * 70;
      ds.ballZ = 22;
      ds.ballVz = 140;
      notesRef.current.push(
        { x: ds.dogs[0].x, y: ds.dogs[0].y - 24, vy: -32, life: 1.4, symbol: '♥', color: '#E8687E' },
        { x: ds.dogs[1].x, y: ds.dogs[1].y - 24, vy: -34, life: 1.4, symbol: '♪', color: '#E8A825' }
      );
      showToastNote(zone.name, zone.tooltip);
      return;
    }

    if (zone.id === 'flowers') {
      soundEngine.playFlowerRustle();
      flowerSwirlRef.current = 2.6;
      const colors = ['#F5C431', '#F27CA4', '#9C8EE0', '#FFFDF5'];
      for (let i = 0; i < 8; i++) {
        notesRef.current.push({
          x: zone.x + (Math.random() - 0.5) * 140,
          y: zone.y + (Math.random() - 0.5) * 70,
          vy: -24 - Math.random() * 18,
          life: 1.7,
          symbol: '✿',
          color: colors[i % colors.length],
        });
      }
      showToastNote(zone.name, zone.tooltip);
      return;
    }

    if (zone.id === 'butterfly-garden') {
      soundEngine.playButterflyChime();
      butterflySwirlRef.current = 2.8;
      const colors = ['#6CC4F2', '#C1A6F5', '#FF9BBC', '#FCE06B'];
      for (let i = 0; i < 9; i++) {
        notesRef.current.push({
          x: zone.x + (Math.random() - 0.5) * 150,
          y: zone.y + (Math.random() - 0.5) * 85,
          vy: -26 - Math.random() * 18,
          life: 1.8,
          symbol: '✦',
          color: colors[i % colors.length],
        });
      }
      showToastNote(zone.name, zone.tooltip);
    }
  };

  const triggerZoneRef = useRef(triggerZoneInteraction);
  triggerZoneRef.current = triggerZoneInteraction;

  const glideTowardBench = () => {
    soundEngine.unlock();
    soundEngine.playSoftClick();
    setShowOnboarding(false);
    const bench = getZone('bench');
    guideRef.current.targetX = bench.x - 45;
    guideRef.current.targetY = bench.y + 48;
    guideRef.current.autoSitOnArrive = false;
  };

  // Keyboard listeners
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      const key = e.key.toLowerCase();
      if (
        ['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(
          key
        )
      ) {
        e.preventDefault();
        soundEngine.unlock();
        keysRef.current.add(key);
        guideRef.current.targetX = null;
        guideRef.current.targetY = null;
        setShowOnboarding(false);
      } else if (key === ' ' || key === 'enter' || key === 'e') {
        const currentId = activeZoneIdRef.current;
        if (currentId) {
          e.preventDefault();
          triggerZoneRef.current(getZone(currentId));
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key.toLowerCase());
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  // Main 60fps Canvas Loop + Pointer/Wheel handlers
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = container.clientWidth;
    let height = container.clientHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = container.clientWidth;
      height = container.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const screenToWorld = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      const sx = clientX - rect.left;
      const sy = clientY - rect.top;
      return {
        x: sx + cameraRef.current.x - width / 2,
        y: sy + cameraRef.current.y - height / 2,
      };
    };

    const onPointerDown = (e: PointerEvent) => {
      soundEngine.unlock();
      setShowOnboarding(false);
      canvas.setPointerCapture(e.pointerId);
      dragRef.current = {
        active: true,
        startX: e.clientX,
        startY: e.clientY,
        lastX: e.clientX,
        lastY: e.clientY,
        movedDist: 0,
      };
    };

    const onPointerMove = (e: PointerEvent) => {
      const worldPt = screenToWorld(e.clientX, e.clientY);

      if (dragRef.current.active) {
        const dx = e.clientX - dragRef.current.lastX;
        const dy = e.clientY - dragRef.current.lastY;
        dragRef.current.lastX = e.clientX;
        dragRef.current.lastY = e.clientY;
        dragRef.current.movedDist += Math.hypot(dx, dy);

        guideRef.current.targetX = null;
        guideRef.current.targetY = null;
        guideRef.current.x = Math.max(
          95,
          Math.min(WORLD_WIDTH - 95, guideRef.current.x - dx * 1.15)
        );
        guideRef.current.y = Math.max(
          140,
          Math.min(WORLD_HEIGHT - 95, guideRef.current.y - dy * 1.15)
        );
        if (Math.hypot(dx, dy) > 4) {
          soundEngine.playFootstep();
        }
        return;
      }

      let foundHover: ParkZoneId | null = null;
      for (const zone of PARK_ZONES) {
        if (Math.hypot(worldPt.x - zone.x, worldPt.y - zone.y) <= zone.radius * 0.92) {
          foundHover = zone.id;
          break;
        }
      }
      hoveredZoneRef.current = foundHover;
      canvas.style.cursor = foundHover ? 'pointer' : 'grab';

      if (foundHover === 'pond') {
        const now = performance.now();
        if (now - lastHoverPondSoundRef.current > 750) {
          lastHoverPondSoundRef.current = now;
          ripplesRef.current.push({
            x: worldPt.x,
            y: worldPt.y,
            radius: 4,
            maxRadius: 34,
            alpha: 0.7,
          });
        }
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!dragRef.current.active) return;
      const wasTap = dragRef.current.movedDist < 10;
      dragRef.current.active = false;

      if (wasTap) {
        const worldPt = screenToWorld(e.clientX, e.clientY);
        const clickedZone = PARK_ZONES.find(
          (z) => Math.hypot(worldPt.x - z.x, worldPt.y - z.y) <= z.radius
        );

        if (clickedZone) {
          const distToGuide = Math.hypot(
            guideRef.current.x - clickedZone.x,
            guideRef.current.y - clickedZone.y
          );
          if (distToGuide <= clickedZone.radius + 75) {
            triggerZoneRef.current(clickedZone);
          } else {
            guideRef.current.targetX = clickedZone.x;
            guideRef.current.targetY =
              clickedZone.id === 'bench' ? clickedZone.y + 45 : clickedZone.y + 20;
            guideRef.current.autoSitOnArrive = clickedZone.id === 'bench';
            if (clickedZone.id !== 'bench') {
              triggerZoneRef.current(clickedZone);
            }
          }
        } else {
          guideRef.current.targetX = Math.max(
            95,
            Math.min(WORLD_WIDTH - 95, worldPt.x)
          );
          guideRef.current.targetY = Math.max(
            140,
            Math.min(WORLD_HEIGHT - 95, worldPt.y)
          );
          guideRef.current.autoSitOnArrive = false;
        }
      }
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      soundEngine.unlock();
      setShowOnboarding(false);
      guideRef.current.targetX = null;
      guideRef.current.targetY = null;
      const dx = e.deltaX * 0.65;
      const dy = e.deltaY * 0.65;
      const moveX = Math.abs(e.deltaX) > 2 ? dx : e.deltaY * 0.48;
      const moveY = Math.abs(e.deltaX) > 2 ? dy : -e.deltaY * 0.25;
      guideRef.current.x = Math.max(
        95,
        Math.min(WORLD_WIDTH - 95, guideRef.current.x + moveX)
      );
      guideRef.current.y = Math.max(
        140,
        Math.min(WORLD_HEIGHT - 95, guideRef.current.y + moveY)
      );
      soundEngine.playFootstep();
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });

    // --- DRAWING HELPERS ---

    const drawGrassBackground = (t: number) => {
      const skyGrad = ctx.createLinearGradient(0, 0, 0, 145);
      skyGrad.addColorStop(0, '#8BC6F2');
      skyGrad.addColorStop(1, '#BCE2FB');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, WORLD_WIDTH, 130);

      ctx.fillStyle = 'rgba(255, 253, 246, 0.85)';
      for (let i = 0; i < 8; i++) {
        const cx = ((i * 310 + t * 10) % (WORLD_WIDTH + 220)) - 110;
        const cy = 48 + (i % 2) * 20;
        ctx.beginPath();
        ctx.arc(cx, cy, 26, 0, Math.PI * 2);
        ctx.arc(cx + 26, cy - 8, 32, 0, Math.PI * 2);
        ctx.arc(cx + 56, cy, 24, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = '#62A34C';
      for (let x = -20; x <= WORLD_WIDTH + 40; x += 64) {
        ctx.beginPath();
        ctx.arc(x, 126, 42, Math.PI, 0);
        ctx.fill();
      }

      const grassGrad = ctx.createLinearGradient(0, 115, 0, WORLD_HEIGHT);
      grassGrad.addColorStop(0, '#85C45E');
      grassGrad.addColorStop(0.5, '#7EC05A');
      grassGrad.addColorStop(1, '#73B551');
      ctx.fillStyle = grassGrad;
      ctx.fillRect(0, 118, WORLD_WIDTH, WORLD_HEIGHT - 118);

      const camX = cameraRef.current.x;
      const camY = cameraRef.current.y;
      const startX = Math.max(0, Math.floor((camX - width / 2) / 56) * 56);
      const endX = Math.min(WORLD_WIDTH, camX + width / 2 + 56);
      const startY = Math.max(130, Math.floor((camY - height / 2) / 52) * 52);
      const endY = Math.min(WORLD_HEIGHT, camY + height / 2 + 52);

      ctx.fillStyle = 'rgba(255, 252, 220, 0.14)';
      for (let y = startY; y < endY; y += 52) {
        const rowShift = Math.floor(y / 52) % 2 === 0 ? 0 : 28;
        for (let x = startX; x < endX; x += 56) {
          const px = x + rowShift;
          ctx.beginPath();
          ctx.moveTo(px, y - 9);
          ctx.lineTo(px + 10, y + 7);
          ctx.lineTo(px - 10, y + 7);
          ctx.closePath();
          ctx.fill();
        }
      }

      ctx.strokeStyle = '#5D9C41';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      for (let y = startY + 24; y < endY; y += 104) {
        for (let x = startX + 20; x < endX; x += 112) {
          const sway = Math.sin(t * 2.2 + x * 0.03 + y * 0.02) * 3.5;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.quadraticCurveTo(x - 4 + sway, y - 8, x - 6 + sway, y - 13);
          ctx.moveTo(x + 2, y);
          ctx.quadraticCurveTo(x + 4 + sway, y - 9, x + 7 + sway, y - 12);
          ctx.stroke();
        }
      }
    };

    const drawPaths = () => {
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      ctx.strokeStyle = '#6AA34A';
      ctx.lineWidth = 84;
      for (const branch of PATH_BRANCHES) {
        ctx.beginPath();
        branch.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
        ctx.stroke();
      }

      ctx.strokeStyle = '#FBF1DB';
      ctx.lineWidth = 72;
      for (const branch of PATH_BRANCHES) {
        ctx.beginPath();
        branch.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
        ctx.stroke();
      }

      for (const stone of FLAGSTONES) {
        ctx.save();
        ctx.translate(stone.x, stone.y);
        ctx.rotate(stone.rot);
        ctx.fillStyle = stone.shade;
        ctx.strokeStyle = '#DFC394';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(0, 0, stone.rx, stone.ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    };

    const drawDuckPond = (t: number) => {
      const z = getZone('pond');
      ctx.save();
      ctx.translate(z.x, z.y);

      ctx.fillStyle = '#E5D3A8';
      ctx.beginPath();
      ctx.ellipse(0, 4, 150, 96, -0.08, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#7ED5E0';
      ctx.beginPath();
      ctx.ellipse(0, 2, 136, 84, -0.08, 0, Math.PI * 2);
      ctx.fill();

      const waterGrad = ctx.createRadialGradient(-22, -16, 15, 0, 0, 130);
      waterGrad.addColorStop(0, '#62C7DA');
      waterGrad.addColorStop(1, '#44A8BE');
      ctx.fillStyle = waterGrad;
      ctx.beginPath();
      ctx.ellipse(0, 4, 124, 74, -0.08, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      for (let i = 0; i < 4; i++) {
        const sx = -65 + i * 42 + Math.sin(t * 1.4 + i) * 7;
        const sy = -28 + (i % 2) * 44;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + 18, sy);
        ctx.stroke();
      }

      const pads = [
        { x: -72, y: 24, r: 16, rot: 0.4, flower: true },
        { x: -45, y: 40, r: 13, rot: 2.1, flower: false },
        { x: 76, y: -22, r: 17, rot: 3.8, flower: true },
      ];
      pads.forEach((pad) => {
        ctx.save();
        ctx.translate(pad.x, pad.y + Math.sin(t * 2 + pad.rot) * 1.5);
        ctx.rotate(pad.rot);
        ctx.fillStyle = '#5CA84C';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, pad.r, 0.25, Math.PI * 2 - 0.25);
        ctx.closePath();
        ctx.fill();
        if (pad.flower) {
          ctx.fillStyle = '#FFACC4';
          for (let p = 0; p < 5; p++) {
            const a = (p * Math.PI * 2) / 5;
            ctx.beginPath();
            ctx.ellipse(Math.cos(a) * 5, Math.sin(a) * 5, 4.5, 2.5, a, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = '#FAD961';
          ctx.beginPath();
          ctx.arc(0, 0, 2.8, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });

      ctx.fillStyle = '#B7B2A3';
      ctx.beginPath();
      ctx.ellipse(-130, -20, 18, 13, 0.2, 0, Math.PI * 2);
      ctx.ellipse(-114, -34, 12, 9, -0.3, 0, Math.PI * 2);
      ctx.ellipse(124, 36, 16, 11, -0.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      crumbsRef.current.forEach((c) => {
        ctx.fillStyle = '#F4D89A';
        ctx.beginPath();
        ctx.arc(c.x, c.y, 3.2, 0, Math.PI * 2);
        ctx.fill();
      });

      ripplesRef.current.forEach((r) => {
        ctx.strokeStyle = `rgba(255, 255, 255, ${r.alpha})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(r.x, r.y, r.radius, r.radius * 0.62, 0, 0, Math.PI * 2);
        ctx.stroke();
      });

      ducksRef.current.forEach((duck) => {
        const bob = Math.sin(t * 3.5 + duck.bobPhase) * 2;
        ctx.save();
        ctx.translate(duck.x, duck.y + bob);
        ctx.scale(duck.facing, 1);

        ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(0, 6, 17, 7, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#FFF7D6';
        ctx.strokeStyle = '#C9B382';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(-2, 1, 14, 9.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#F5E7B8';
        ctx.beginPath();
        ctx.ellipse(-4, 1, 7, 4.5, -0.15, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#FFF9E2';
        ctx.beginPath();
        ctx.arc(9, -7, 7.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#F29438';
        ctx.beginPath();
        ctx.ellipse(16, -6, 4.2, 2.3, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#3E2F23';
        ctx.beginPath();
        ctx.arc(11, -8.5, 1.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      });
    };

    const drawCherryPickingArea = (t: number) => {
      const z = getZone('cherry-picking');
      const shake =
        cherryShakeRef.current > 0
          ? Math.sin(t * 36) * cherryShakeRef.current * 5
          : 0;

      ctx.save();
      ctx.translate(z.x, z.y);

      // Soft sunlit orchard clover patch
      ctx.fillStyle = '#92CB68';
      ctx.beginPath();
      ctx.ellipse(0, 14, 128, 72, 0, 0, Math.PI * 2);
      ctx.fill();

      // Cute checkered picnic cloth under the orchard trees
      ctx.fillStyle = '#FFF7EA';
      ctx.strokeStyle = '#E06878';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-24, 14, 54, 34, 8);
      ctx.fill();
      ctx.stroke();

      // Two cherry-laden orchard trees
      const orchardTrees = [
        { ox: -54, oy: -12, s: 0.9 },
        { ox: 58, oy: -4, s: 0.88 },
      ];

      orchardTrees.forEach((ot, i) => {
        ctx.save();
        ctx.translate(ot.ox, ot.oy);
        ctx.scale(ot.s, ot.s);

        ctx.fillStyle = 'rgba(46, 72, 32, 0.22)';
        ctx.beginPath();
        ctx.ellipse(3, 14, 42, 16, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#A87342';
        ctx.strokeStyle = '#784E28';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-12, -36);
        ctx.lineTo(12, -36);
        ctx.quadraticCurveTo(14, 6, 20, 14);
        ctx.lineTo(-20, 14);
        ctx.quadraticCurveTo(-14, 6, -12, -36);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Lean a small wooden orchard ladder on the left tree
        if (i === 0) {
          ctx.strokeStyle = '#C99660';
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.moveTo(22, 14);
          ctx.lineTo(6, -34);
          ctx.moveTo(34, 14);
          ctx.lineTo(18, -34);
          ctx.moveTo(19, 4);
          ctx.lineTo(31, 4);
          ctx.moveTo(14, -10);
          ctx.lineTo(26, -10);
          ctx.moveTo(10, -24);
          ctx.lineTo(22, -24);
          ctx.stroke();
        }

        const canopySway = Math.sin(t * 1.6 + i) * 2 + shake;
        ctx.translate(canopySway, 0);

        ctx.fillStyle = '#4B8E3A';
        ctx.beginPath();
        ctx.arc(-25, -52, 29, 0, Math.PI * 2);
        ctx.arc(25, -52, 29, 0, Math.PI * 2);
        ctx.arc(0, -80, 31, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#6DB74E';
        ctx.beginPath();
        ctx.arc(-23, -57, 27, 0, Math.PI * 2);
        ctx.arc(23, -57, 27, 0, Math.PI * 2);
        ctx.arc(0, -84, 29, 0, Math.PI * 2);
        ctx.fill();

        // Bright cherry pairs hanging in canopy
        const cherryPairs = [
          [-24, -52],
          [18, -54],
          [-2, -78],
          [28, -42],
        ];
        cherryPairs.forEach(([cx, cy]) => {
          ctx.strokeStyle = '#3E732D';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(cx, cy - 8);
          ctx.lineTo(cx - 4, cy);
          ctx.moveTo(cx, cy - 8);
          ctx.lineTo(cx + 4, cy + 1);
          ctx.stroke();

          ctx.fillStyle = '#DF3A52';
          ctx.beginPath();
          ctx.arc(cx - 4, cy + 2, 5.2, 0, Math.PI * 2);
          ctx.arc(cx + 4, cy + 3, 5.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FFA3B0';
          ctx.beginPath();
          ctx.arc(cx - 5.5, cy + 0.5, 1.5, 0, Math.PI * 2);
          ctx.arc(cx + 2.5, cy + 1.5, 1.5, 0, Math.PI * 2);
          ctx.fill();
        });

        ctx.restore();
      });

      // Woven wicker basket overflowing with red cherries in the center
      ctx.save();
      ctx.translate(3, 24);
      ctx.fillStyle = 'rgba(46, 72, 32, 0.2)';
      ctx.beginPath();
      ctx.ellipse(0, 12, 22, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Basket handle
      ctx.strokeStyle = '#A87743';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -2, 16, Math.PI, 0);
      ctx.stroke();

      // Heap of picked cherries
      const heap = [
        [-9, -3], [-3, -6], [4, -5], [9, -2], [0, -1], [-6, 0], [6, 0],
      ];
      heap.forEach(([hx, hy]) => {
        ctx.fillStyle = '#D9344B';
        ctx.beginPath();
        ctx.arc(hx, hy, 4.8, 0, Math.PI * 2);
        ctx.fill();
      });

      // Basket rim & woven body
      ctx.fillStyle = '#D9A76A';
      ctx.strokeStyle = '#996A38';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-18, -1);
      ctx.lineTo(18, -1);
      ctx.lineTo(13, 12);
      ctx.lineTo(-13, 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.restore();

      // Falling cherries animation
      cherriesRef.current.forEach((c) => {
        ctx.fillStyle = '#DF3A52';
        ctx.beginPath();
        ctx.arc(c.x, c.y, 4.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFA3B0';
        ctx.beginPath();
        ctx.arc(c.x - 1.5, c.y - 1.5, 1.4, 0, Math.PI * 2);
        ctx.fill();
      });
    };

    const drawBirdPatch = (t: number) => {
      const z = getZone('birds');
      ctx.save();
      ctx.translate(z.x, z.y);

      ctx.fillStyle = '#DFC496';
      ctx.beginPath();
      ctx.ellipse(0, 12, 74, 42, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#F4C542';
      const seedCoords = [
        [-22, 8], [-8, 16], [12, 6], [28, 18], [-34, 18], [4, 24], [19, -2], [-14, -4],
      ];
      seedCoords.forEach(([sx, sy]) => {
        ctx.beginPath();
        ctx.ellipse(sx, sy, 3.2, 1.8, sx * 0.2, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.fillStyle = '#9C6B3F';
      ctx.fillRect(-62, -46, 9, 54);
      ctx.fillStyle = '#C99660';
      ctx.strokeStyle = '#85572F';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-84, -44, 54, 24, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#F8DC78';
      ctx.beginPath();
      ctx.arc(-57, -32, 4.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      birdsRef.current.forEach((b) => {
        const peck = b.hopY === 0 ? Math.max(0, Math.sin(t * 4.2 + b.peckPhase)) * 0.35 : -0.25;
        ctx.save();
        ctx.translate(b.x, b.y);

        ctx.fillStyle = 'rgba(46, 70, 32, 0.25)';
        ctx.beginPath();
        ctx.ellipse(0, 7, 10, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.translate(0, b.hopY);
        ctx.rotate(peck);

        ctx.fillStyle = '#7A5438';
        ctx.beginPath();
        ctx.moveTo(-9, -1);
        ctx.lineTo(-17, -6);
        ctx.lineTo(-15, 2);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#A87952';
        ctx.beginPath();
        ctx.ellipse(0, 0, 10.5, 8, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#F7EFE0';
        ctx.beginPath();
        ctx.ellipse(2, 3, 7, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#E8A534';
        ctx.beginPath();
        ctx.moveTo(10, -2);
        ctx.lineTo(15, 0);
        ctx.lineTo(10, 2);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#2B1F16';
        ctx.beginPath();
        ctx.arc(6.5, -2.5, 1.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      });
    };

    const drawSkatePark = (t: number) => {
      const z = getZone('skate-park');
      ctx.save();
      ctx.translate(z.x, z.y);

      // Rounded sunlit smooth concrete pad
      ctx.fillStyle = '#D5D2C8';
      ctx.strokeStyle = '#B8B3A4';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-124, -64, 248, 128, 34);
      ctx.fill();
      ctx.stroke();

      // Subtle concrete seam lines
      ctx.strokeStyle = 'rgba(145, 140, 128, 0.35)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-110, 0);
      ctx.lineTo(110, 0);
      ctx.moveTo(0, -56);
      ctx.lineTo(0, 56);
      ctx.stroke();

      // Pastel Mini Half-Pipe Ramp on upper half
      ctx.save();
      ctx.translate(-12, -16);
      // Ramp side walls
      ctx.fillStyle = '#EBD2A4';
      ctx.strokeStyle = '#9C7B52';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-88, -32);
      ctx.lineTo(-68, -32);
      ctx.quadraticCurveTo(-56, 8, -28, 8);
      ctx.lineTo(28, 8);
      ctx.quadraticCurveTo(56, 8, 68, -32);
      ctx.lineTo(88, -32);
      ctx.lineTo(88, 18);
      ctx.lineTo(-88, 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner curved skate deck shading
      ctx.fillStyle = '#C9DFE8';
      ctx.beginPath();
      ctx.moveTo(-68, -32);
      ctx.quadraticCurveTo(-56, 8, -28, 8);
      ctx.lineTo(28, 8);
      ctx.quadraticCurveTo(56, 8, 68, -32);
      ctx.lineTo(68, -14);
      ctx.quadraticCurveTo(52, 16, 26, 16);
      ctx.lineTo(-26, 16);
      ctx.quadraticCurveTo(-52, 16, -68, -14);
      ctx.closePath();
      ctx.fill();

      // Coping rails
      ctx.strokeStyle = '#6D8591';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-88, -32);
      ctx.lineTo(-68, -32);
      ctx.moveTo(68, -32);
      ctx.lineTo(88, -32);
      ctx.stroke();

      // Animated skateboard cruising along the half-pipe + kickflip on click!
      const st = skateTrickRef.current;
      const swayX = Math.sin(t * 1.9 + st.progress) * 48;
      const curveY = 6 - Math.pow(swayX / 52, 2) * 24;
      const slopeRot = (swayX / 52) * -0.42;
      const airHeight =
        st.trickTimer > 0 ? Math.sin(st.trickTimer * Math.PI) * 34 : 0;
      const flipSpin = st.trickTimer > 0 ? st.trickTimer * Math.PI * 2 : 0;

      // Board shadow
      ctx.fillStyle = 'rgba(55, 65, 72, 0.25)';
      ctx.beginPath();
      ctx.ellipse(swayX, curveY + 6, 14, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(swayX, curveY - airHeight);
      ctx.rotate(slopeRot + flipSpin);
      // Wheels
      ctx.fillStyle = '#F5C43B';
      ctx.beginPath();
      ctx.arc(-9, 3, 2.8, 0, Math.PI * 2);
      ctx.arc(9, 3, 2.8, 0, Math.PI * 2);
      ctx.fill();
      // Pastel coral & mint deck
      ctx.fillStyle = '#F27C8C';
      ctx.strokeStyle = '#593A3F';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-15, -3, 30, 6, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#7ECFB3';
      ctx.fillRect(-5, -2.2, 10, 4.4);
      ctx.restore();

      ctx.restore();

      // Cute pastel grind rail & traffic cones on lower edge
      ctx.strokeStyle = '#5897B3';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-66, 34);
      ctx.lineTo(14, 34);
      ctx.moveTo(-58, 34);
      ctx.lineTo(-58, 44);
      ctx.moveTo(6, 34);
      ctx.lineTo(6, 44);
      ctx.stroke();

      // Bright orange safety cones
      const cones = [
        [72, 34],
        [92, 22],
      ];
      cones.forEach(([cx, cy]) => {
        ctx.fillStyle = '#F0833A';
        ctx.beginPath();
        ctx.moveTo(cx, cy - 14);
        ctx.lineTo(cx + 8, cy + 4);
        ctx.lineTo(cx - 8, cy + 4);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#FFFDF5';
        ctx.fillRect(cx - 4, cy - 5, 8, 3);
      });

      ctx.restore();
    };

    const drawPlayground = (t: number) => {
      const z = getZone('playground');
      ctx.save();
      ctx.translate(z.x, z.y);

      ctx.fillStyle = '#EAD8B1';
      ctx.beginPath();
      ctx.ellipse(0, 22, 118, 62, 0, 0, Math.PI * 2);
      ctx.fill();

      const swingAngle = swingRef.current.angle + Math.sin(t * 1.4) * 0.04;

      ctx.fillStyle = 'rgba(84, 65, 38, 0.16)';
      ctx.beginPath();
      ctx.ellipse(-18, 28, 72, 14, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#C78E5C';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-78, 26);
      ctx.lineTo(-64, -56);
      ctx.moveTo(42, 26);
      ctx.lineTo(28, -56);
      ctx.stroke();

      const seats = [-36, 4];
      seats.forEach((sx, i) => {
        const localAngle = i === 0 ? swingAngle : swingAngle * 0.72 + 0.06;
        const ropeLen = 58;
        const seatX = sx + Math.sin(localAngle) * ropeLen;
        const seatY = -54 + Math.cos(localAngle) * ropeLen;

        ctx.strokeStyle = '#9E9A90';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(sx - 9, -54);
        ctx.lineTo(seatX - 9, seatY);
        ctx.moveTo(sx + 9, -54);
        ctx.lineTo(seatX + 9, seatY);
        ctx.stroke();

        ctx.fillStyle = i === 0 ? '#F2CC59' : '#84B887';
        ctx.strokeStyle = '#6E5035';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(seatX - 13, seatY - 3, 26, 7, 3);
        ctx.fill();
        ctx.stroke();
      });

      ctx.strokeStyle = '#D9A574';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(-54, 34);
      ctx.lineTo(-64, -56);
      ctx.moveTo(18, 34);
      ctx.lineTo(28, -56);
      ctx.moveTo(-72, -56);
      ctx.lineTo(36, -56);
      ctx.stroke();

      const bounce =
        Math.sin(t * 2.6) * 0.08 +
        Math.sin(t * 14) * swingRef.current.riderBounce * 0.25;
      ctx.save();
      ctx.translate(78, 24);
      ctx.strokeStyle = '#8F8B80';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-4, 0);
      ctx.lineTo(4, -5);
      ctx.lineTo(-4, -10);
      ctx.lineTo(4, -15);
      ctx.stroke();

      ctx.translate(0, -16);
      ctx.rotate(bounce);
      ctx.fillStyle = '#F7DA6B';
      ctx.strokeStyle = '#B88924';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-14, -16, 28, 16, 8);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(10, -21, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#EE964B';
      ctx.beginPath();
      ctx.ellipse(19, -20, 4.5, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.restore();
    };

    const drawDogArea = (t: number) => {
      const z = getZone('dog-area');
      const ds = dogStateRef.current;

      ctx.save();
      ctx.translate(z.x, z.y);

      // Lush fenced grassy dog run
      ctx.fillStyle = '#8BC963';
      ctx.beginPath();
      ctx.roundRect(-124, -64, 248, 128, 26);
      ctx.fill();

      // White-and-cream picket fence perimeter (with open top entrance gate)
      ctx.strokeStyle = '#FBF7EC';
      ctx.lineWidth = 4;
      ctx.beginPath();
      // Left, bottom, right rails
      ctx.moveTo(-124, -52);
      ctx.lineTo(-124, 58);
      ctx.lineTo(124, 58);
      ctx.lineTo(124, -52);
      // Top rails leaving open gate in center
      ctx.moveTo(-124, -52);
      ctx.lineTo(-34, -52);
      ctx.moveTo(34, -52);
      ctx.lineTo(124, -52);
      ctx.stroke();

      // Fence posts
      ctx.fillStyle = '#E8DDC4';
      ctx.strokeStyle = '#B5A689';
      ctx.lineWidth = 1.5;
      const posts: Array<[number, number]> = [
        [-124, -52], [-78, -52], [-34, -52], [34, -52], [78, -52], [124, -52],
        [-124, 4], [124, 4],
        [-124, 58], [-62, 58], [0, 58], [62, 58], [124, 58],
      ];
      posts.forEach(([px, py]) => {
        ctx.beginPath();
        ctx.roundRect(px - 4, py - 11, 8, 16, 2);
        ctx.fill();
        ctx.stroke();
      });

      // Cute little red fire hydrant & water bowl
      ctx.save();
      ctx.translate(-92, -16);
      ctx.fillStyle = '#DE5454';
      ctx.strokeStyle = '#992D2D';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-6, -12, 12, 18, 4);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -13, 6.5, Math.PI, 0);
      ctx.fill();
      ctx.stroke();
      ctx.fillRect(-9, -8, 18, 4);
      ctx.restore();

      // Blue dog water bowl
      ctx.fillStyle = '#68B4D9';
      ctx.beginPath();
      ctx.ellipse(90, -24, 12, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#B6E6FA';
      ctx.beginPath();
      ctx.ellipse(90, -25, 8.5, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // Bouncing neon-yellow tennis ball
      ctx.fillStyle = 'rgba(46, 72, 32, 0.25)';
      ctx.beginPath();
      ctx.ellipse(ds.ballX, ds.ballY + 5, 6, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#D9F04A';
      ctx.strokeStyle = '#8FA61C';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(ds.ballX, ds.ballY - ds.ballZ, 5.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Two adorable puppies chasing the tennis ball with wagging tails
      ds.dogs.forEach((dog, idx) => {
        const hop = Math.abs(Math.sin(t * 7 + idx * 2)) * 3.5;
        const wag = Math.sin(t * dog.wagSpeed) * 0.45;
        ctx.save();
        ctx.translate(dog.x, dog.y);

        // Ground shadow
        ctx.fillStyle = 'rgba(46, 72, 32, 0.22)';
        ctx.beginPath();
        ctx.ellipse(0, 8, 14, 6, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.translate(0, -hop);
        ctx.scale(dog.facing, 1);

        // Wagging tail
        ctx.save();
        ctx.translate(-12, -2);
        ctx.rotate(-0.6 + wag);
        ctx.strokeStyle = dog.fur;
        ctx.lineWidth = 4.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-7, -7);
        ctx.stroke();
        ctx.restore();

        // Body
        ctx.fillStyle = dog.fur;
        ctx.strokeStyle = '#735338';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(-1, 0, 13, 8.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Cute belly/spot marking
        ctx.fillStyle = dog.accent;
        ctx.beginPath();
        ctx.ellipse(-2, 2, 7.5, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();

        // Legs
        ctx.fillStyle = dog.fur;
        ctx.fillRect(-9, 5, 4, 6);
        ctx.fillRect(4, 5, 4, 6);

        // Head
        ctx.beginPath();
        ctx.arc(10, -7, 8.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Pointy/floppy ears
        ctx.fillStyle = idx === 0 ? '#D48F3F' : '#7D583E';
        ctx.beginPath();
        ctx.ellipse(6, -14, 3.2, 5.2, -0.3, 0, Math.PI * 2);
        ctx.ellipse(13, -13, 3, 4.8, 0.3, 0, Math.PI * 2);
        ctx.fill();

        // Snout & nose
        ctx.fillStyle = '#FFF7EA';
        ctx.beginPath();
        ctx.ellipse(15.5, -5.5, 4.5, 3.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#2B1F16';
        ctx.beginPath();
        ctx.arc(18.5, -6.5, 1.8, 0, Math.PI * 2);
        ctx.arc(12.5, -8.5, 1.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      });
    };

    const drawFlowerBed = (t: number) => {
      const z = getZone('flowers');
      ctx.save();
      ctx.translate(z.x, z.y);

      ctx.fillStyle = '#9D714A';
      ctx.beginPath();
      ctx.roundRect(-114, -56, 228, 112, 32);
      ctx.fill();

      ctx.fillStyle = '#6FA850';
      ctx.beginPath();
      ctx.roundRect(-104, -46, 208, 92, 24);
      ctx.fill();

      const blooms = [
        { x: -72, y: -18, kind: 'sunflower' },
        { x: -32, y: -22, kind: 'sunflower' },
        { x: -55, y: 14, kind: 'tulip' },
        { x: -12, y: 18, kind: 'tulip' },
        { x: 24, y: -18, kind: 'rose' },
        { x: 68, y: -14, kind: 'rose' },
        { x: 38, y: 20, kind: 'wild' },
        { x: 78, y: 16, kind: 'wild' },
        { x: 4, y: -2, kind: 'wild' },
      ];

      blooms.forEach((b, idx) => {
        const sway =
          Math.sin(t * 2.5 + idx * 0.9) * (3 + flowerSwirlRef.current * 2.2);
        ctx.save();
        ctx.translate(b.x, b.y);

        ctx.strokeStyle = '#3E7A34';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, 12);
        ctx.quadraticCurveTo(sway * 0.5, 2, sway, -8);
        ctx.stroke();

        ctx.translate(sway, -10);
        if (b.kind === 'sunflower') {
          ctx.fillStyle = '#F7C93B';
          for (let p = 0; p < 8; p++) {
            const a = (p * Math.PI) / 4;
            ctx.beginPath();
            ctx.ellipse(Math.cos(a) * 8, Math.sin(a) * 8, 5, 3, a, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = '#6B4021';
          ctx.beginPath();
          ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
          ctx.fill();
        } else if (b.kind === 'rose') {
          ctx.fillStyle = '#E0576E';
          ctx.beginPath();
          ctx.arc(0, 0, 8.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#FFD4DC';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(0, 0, 4.2, 0, Math.PI * 1.5);
          ctx.stroke();
        } else if (b.kind === 'tulip') {
          ctx.fillStyle = '#F278A0';
          ctx.beginPath();
          ctx.arc(0, 1, 7.5, 0, Math.PI);
          ctx.lineTo(-7.5, -7);
          ctx.lineTo(-2.5, -3);
          ctx.lineTo(0, -9);
          ctx.lineTo(2.5, -3);
          ctx.lineTo(7.5, -7);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.fillStyle = '#9A8CE0';
          for (let p = 0; p < 5; p++) {
            const a = (p * Math.PI * 2) / 5;
            ctx.beginPath();
            ctx.arc(Math.cos(a) * 6, Math.sin(a) * 6, 4.2, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = '#FCE07A';
          ctx.beginPath();
          ctx.arc(0, 0, 3.6, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });

      ctx.restore();
    };

    const drawButterflyGarden = (t: number) => {
      const z = getZone('butterfly-garden');
      ctx.save();
      ctx.translate(z.x, z.y);

      // Soft sunlit meadow garden circle with lavender border
      ctx.fillStyle = '#E8DFCA';
      ctx.beginPath();
      ctx.ellipse(0, 8, 122, 76, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#89C767';
      ctx.beginPath();
      ctx.ellipse(0, 8, 108, 64, 0, 0, Math.PI * 2);
      ctx.fill();

      // Ring of swaying lavender & pastel nectar flowers around the garden
      const ringFlowers = [
        [-84, -8, '#A992EB'], [-68, 28, '#FF9EBC'], [-34, 48, '#FCE06B'],
        [34, 48, '#7DC8F0'], [70, 28, '#A992EB'], [86, -8, '#FF9EBC'],
        [68, -36, '#FCE06B'], [-68, -36, '#7DC8F0'],
      ] as const;

      ringFlowers.forEach(([fx, fy, color], idx) => {
        const sway = Math.sin(t * 2.2 + idx) * 2.5;
        ctx.fillStyle = '#4B8E3B';
        ctx.beginPath();
        ctx.ellipse(fx, fy + 6, 11, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(fx + sway, fy, 6.5, 0, Math.PI * 2);
        ctx.arc(fx - 6 + sway, fy + 2, 4.8, 0, Math.PI * 2);
        ctx.arc(fx + 6 + sway, fy + 2, 4.8, 0, Math.PI * 2);
        ctx.fill();
      });

      // Central stone nectar fountain / birdbath
      ctx.fillStyle = 'rgba(46, 72, 32, 0.2)';
      ctx.beginPath();
      ctx.ellipse(0, 26, 26, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#DCD6C4';
      ctx.strokeStyle = '#ABA38E';
      ctx.lineWidth = 2;
      ctx.fillRect(-7, 2, 14, 22);
      ctx.beginPath();
      ctx.ellipse(0, 2, 24, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#8ADBF0';
      ctx.beginPath();
      ctx.ellipse(0, 1, 17, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Cream wooden garden pergola arch behind fountain draped in blooms
      ctx.strokeStyle = '#F7EFE0';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-48, -12);
      ctx.lineTo(-48, -56);
      ctx.quadraticCurveTo(0, -84, 48, -56);
      ctx.lineTo(48, -12);
      ctx.stroke();

      ctx.strokeStyle = '#C8BEA5';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-51, -12);
      ctx.lineTo(-51, -56);
      ctx.quadraticCurveTo(0, -88, 51, -56);
      ctx.lineTo(51, -12);
      ctx.stroke();

      // Climbing vines & pastel blossoms along arch
      const vineSpots = [
        [-46, -42, '#A992EB'], [-30, -64, '#FF9EBC'], [-8, -72, '#FCE06B'],
        [16, -70, '#A992EB'], [36, -60, '#FF9EBC'], [46, -38, '#7DC8F0'],
      ] as const;
      vineSpots.forEach(([vx, vy, c]) => {
        ctx.fillStyle = '#5BA84A';
        ctx.beginPath();
        ctx.arc(vx, vy, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(vx + 2, vy - 2, 4.5, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.restore();
    };

    const drawManiBenchZone = (t: number) => {
      const z = getZone('bench');
      ctx.save();
      ctx.translate(z.x, z.y);

      const pulse = 0.22 + Math.sin(t * 2.4) * 0.07;
      const auraGrad = ctx.createRadialGradient(0, 0, 20, 0, 0, 128);
      auraGrad.addColorStop(0, `rgba(255, 241, 173, ${pulse})`);
      auraGrad.addColorStop(1, 'rgba(255, 241, 173, 0)');
      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.arc(0, 0, 128, 0, Math.PI * 2);
      ctx.fill();

      // Dark-green Victorian streetlamp on the left
      ctx.fillStyle = 'rgba(42, 62, 28, 0.22)';
      ctx.beginPath();
      ctx.ellipse(-96, 18, 16, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#29573A';
      ctx.fillRect(-100, -82, 8, 98);
      ctx.beginPath();
      ctx.roundRect(-104, 10, 16, 10, 4);
      ctx.fill();
      ctx.fillStyle = '#FFF7D6';
      ctx.strokeStyle = '#21472F';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-105, -82);
      ctx.lineTo(-87, -82);
      ctx.lineTo(-84, -104);
      ctx.lineTo(-108, -104);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#29573A';
      ctx.beginPath();
      ctx.moveTo(-110, -104);
      ctx.lineTo(-96, -118);
      ctx.lineTo(-82, -104);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(46, 65, 32, 0.28)';
      ctx.beginPath();
      ctx.ellipse(2, 26, 78, 18, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#8F603B';
      ctx.strokeStyle = '#5C3C22';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-64, -36, 128, 12, 4);
      ctx.roundRect(-64, -21, 128, 12, 4);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#A47148';
      ctx.beginPath();
      ctx.roundRect(-66, -4, 132, 16, 5);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = '#333638';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-64, -14);
      ctx.lineTo(-64, 24);
      ctx.moveTo(64, -14);
      ctx.lineTo(64, 24);
      ctx.moveTo(-70, -12);
      ctx.quadraticCurveTo(-64, -20, -56, -12);
      ctx.moveTo(56, -12);
      ctx.quadraticCurveTo(64, -20, 70, -12);
      ctx.stroke();

      const spotPulse = 0.55 + Math.sin(t * 3.2) * 0.25;
      ctx.fillStyle = `rgba(255, 250, 212, ${spotPulse})`;
      ctx.beginPath();
      ctx.ellipse(-28, 3, 18, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Illustrated Mini-Mani sitting on the right side of the bench
      const breath = Math.sin(t * 2.6) * 1.2;
      ctx.save();
      ctx.translate(24, -10 + breath);

      ctx.fillStyle = '#C98A63';
      ctx.fillRect(-9, 14, 6, 14);
      ctx.fillRect(3, 14, 6, 14);
      ctx.fillStyle = '#8F5A36';
      ctx.beginPath();
      ctx.ellipse(-6, 29, 5.5, 3, 0, 0, Math.PI * 2);
      ctx.ellipse(6, 29, 5.5, 3, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FCE68A';
      ctx.strokeStyle = '#D4B44C';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-11, -6);
      ctx.lineTo(11, -6);
      ctx.lineTo(18, 19);
      ctx.lineTo(-18, 19);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#FFFDF8';
      ctx.beginPath();
      ctx.arc(-6, 8, 2.2, 0, Math.PI * 2);
      ctx.arc(5, 11, 2.4, 0, Math.PI * 2);
      ctx.arc(0, 2, 1.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#D2926A';
      ctx.beginPath();
      ctx.arc(-6, 10, 4, 0, Math.PI * 2);
      ctx.arc(6, 10, 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#3B2C24';
      ctx.beginPath();
      ctx.ellipse(0, -18, 21, 20, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#F7DA6B';
      ctx.strokeStyle = '#C7A030';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(15, -31, 6, 4, -0.4, 0, Math.PI * 2);
      ctx.ellipse(18, -24, 5, 3.5, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#3B2C24';
      ctx.beginPath();
      ctx.arc(6, -37, 8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#D89A72';
      ctx.beginPath();
      ctx.arc(0, -21, 15.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#3B2C24';
      ctx.beginPath();
      ctx.arc(-11, -30, 8, 0, Math.PI * 2);
      ctx.arc(10, -30, 8.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(235, 118, 128, 0.45)';
      ctx.beginPath();
      ctx.ellipse(-8.5, -17.5, 3.5, 2.2, 0, 0, Math.PI * 2);
      ctx.ellipse(8.5, -17.5, 3.5, 2.2, 0, 0, Math.PI * 2);
      ctx.fill();

      const isBlinking = Math.sin(t * 0.9) > 0.97;
      ctx.fillStyle = '#2B1F16';
      if (isBlinking) {
        ctx.strokeStyle = '#2B1F16';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-8, -22);
        ctx.lineTo(-4, -22);
        ctx.moveTo(4, -22);
        ctx.lineTo(8, -22);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(-6, -22, 2.3, 0, Math.PI * 2);
        ctx.arc(6, -22, 2.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFF';
        ctx.beginPath();
        ctx.arc(-6.6, -22.7, 0.8, 0, Math.PI * 2);
        ctx.arc(5.4, -22.7, 0.8, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = '#D96B6B';
      ctx.beginPath();
      ctx.arc(0, -15.5, 3.8, 0, Math.PI);
      ctx.fill();

      ctx.restore();

      const benchFlowers = [
        { x: 86, y: 12, c: '#F56FA1' },
        { x: 102, y: 18, c: '#FF92B8' },
        { x: 96, y: 2, c: '#F2729C' },
        { x: 118, y: 24, c: '#6B5BB5' },
      ];
      benchFlowers.forEach((f) => {
        ctx.fillStyle = '#4B8E3B';
        ctx.fillRect(f.x - 1.5, f.y, 3, 10);
        ctx.fillStyle = f.c;
        ctx.beginPath();
        ctx.arc(f.x, f.y, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FCE07A';
        ctx.beginPath();
        ctx.arc(f.x, f.y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.restore();
    };

    const drawTree = (tree: TreeProp, t: number) => {
      ctx.save();
      ctx.translate(tree.x, tree.y);
      ctx.scale(tree.scale, tree.scale);

      ctx.fillStyle = 'rgba(46, 72, 32, 0.24)';
      ctx.beginPath();
      ctx.ellipse(4, 16, 48, 20, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#AE7946';
      ctx.strokeStyle = '#7E542D';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-14, -42);
      ctx.lineTo(14, -42);
      ctx.quadraticCurveTo(15, 6, 24, 16);
      ctx.lineTo(-24, 16);
      ctx.quadraticCurveTo(-15, 6, -14, -42);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      const sway = Math.sin(t * 1.4 + tree.x * 0.02) * 2.4;
      ctx.translate(sway, 0);

      ctx.fillStyle = '#478C39';
      ctx.beginPath();
      ctx.arc(-28, -56, 32, 0, Math.PI * 2);
      ctx.arc(28, -56, 32, 0, Math.PI * 2);
      ctx.arc(0, -86, 34, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#68B24B';
      ctx.beginPath();
      ctx.arc(-26, -62, 30, 0, Math.PI * 2);
      ctx.arc(26, -62, 30, 0, Math.PI * 2);
      ctx.arc(0, -90, 32, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#8CD163';
      ctx.beginPath();
      ctx.arc(-22, -70, 18, 0, Math.PI * 2);
      ctx.arc(20, -70, 18, 0, Math.PI * 2);
      ctx.arc(0, -98, 22, 0, Math.PI * 2);
      ctx.fill();

      if (tree.fruit === 'peach') {
        const peaches = [
          [-22, -56],
          [20, -60],
          [0, -84],
        ];
        peaches.forEach(([px, py]) => {
          ctx.fillStyle = '#FFB6A3';
          ctx.beginPath();
          ctx.arc(px, py, 8.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#F78A88';
          ctx.beginPath();
          ctx.arc(px + 2, py + 2, 5.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#539941';
          ctx.beginPath();
          ctx.ellipse(px + 3, py - 8, 4.5, 2.2, -0.5, 0, Math.PI * 2);
          ctx.fill();
        });
      } else if (tree.fruit === 'cherry') {
        const pairs = [
          [-22, -56],
          [20, -58],
          [0, -84],
        ];
        pairs.forEach(([cx, cy]) => {
          ctx.fillStyle = '#DF3A52';
          ctx.beginPath();
          ctx.arc(cx - 4, cy + 2, 5, 0, Math.PI * 2);
          ctx.arc(cx + 4, cy + 3, 5, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      ctx.restore();
    };

    const drawBush = (x: number, y: number, r: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = 'rgba(46, 72, 32, 0.22)';
      ctx.beginPath();
      ctx.ellipse(2, r * 0.52, r * 1.05, r * 0.48, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#4B903C';
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#6CB450';
      ctx.beginPath();
      ctx.arc(-r * 0.22, -r * 0.22, r * 0.72, 0, Math.PI * 2);
      ctx.arc(r * 0.25, -r * 0.14, r * 0.65, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const drawButterflies = (t: number) => {
      BUTTERFLIES.forEach((b) => {
        const boost =
          b.zone === 'garden'
            ? 1 + butterflySwirlRef.current * 1.15
            : b.zone === 'flowers'
              ? 1 + flowerSwirlRef.current * 0.9
              : 1;
        const angle = t * b.speed * boost + b.phase;
        const bx = b.baseX + Math.cos(angle) * b.radiusX;
        const by = b.baseY + Math.sin(angle * 1.4) * b.radiusY;
        const flap = 0.45 + Math.abs(Math.sin(t * 10 + b.phase)) * 0.55;

        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(Math.sin(angle) * 0.25);

        ctx.fillStyle = b.color;
        ctx.strokeStyle = b.trim;
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.ellipse(-5 * flap, -2, 6 * flap, 4.5, -0.3, 0, Math.PI * 2);
        ctx.ellipse(5 * flap, -2, 6 * flap, 4.5, 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = b.trim;
        ctx.fillRect(-1, -5, 2, 9);
        ctx.restore();
      });
    };

    const drawZoneLabel = (zone: ParkZone, isNearby: boolean, isHovered: boolean) => {
      if (!isNearby && !isHovered && zone.id !== 'bench') return;

      const labelY =
        zone.id === 'bench'
          ? zone.y - 115
          : zone.id === 'cherry-picking'
            ? zone.y - 102
            : zone.y - 86;
      const text = zone.name;
      ctx.save();
      ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
      const tw = ctx.measureText(text).width;
      const pw = tw + 24;
      const ph = 30;

      ctx.fillStyle = zone.id === 'bench' ? '#FFF8DC' : '#FFFDF6';
      ctx.strokeStyle = zone.id === 'bench' ? '#D6A938' : '#DFD2B0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(zone.x - pw / 2, labelY - ph / 2, pw, ph, 15);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#3E2F23';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, zone.x, labelY + 0.5);
      ctx.restore();
    };

    const drawFloatingGuide = (t: number) => {
      const g = guideRef.current;
      const bob = Math.sin(t * 3.8) * 6;

      trailRef.current.forEach((m) => {
        const a = Math.max(0, 1 - m.life / m.maxLife) * 0.65;
        ctx.fillStyle = `rgba(255, 245, 190, ${a})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.size, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.fillStyle = 'rgba(42, 66, 28, 0.25)';
      ctx.beginPath();
      ctx.ellipse(g.x, g.y + 12, 16 - bob * 0.35, 7 - bob * 0.15, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(g.x, g.y - 16 + bob);

      const halo = ctx.createRadialGradient(0, 0, 4, 0, 0, 30);
      halo.addColorStop(0, 'rgba(255, 245, 180, 0.72)');
      halo.addColorStop(1, 'rgba(255, 245, 180, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, 30, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#6E5A3B';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 14);
      ctx.lineTo(0, -4);
      ctx.stroke();

      ctx.strokeStyle = '#FFFDF5';
      ctx.lineWidth = 1.8;
      for (let i = -2; i <= 2; i++) {
        const angle = -Math.PI / 2 + i * 0.36;
        ctx.beginPath();
        ctx.moveTo(0, -4);
        ctx.lineTo(Math.cos(angle) * 14, -4 + Math.sin(angle) * 14);
        ctx.stroke();
      }

      ctx.fillStyle = '#6CC254';
      ctx.strokeStyle = '#3E7A30';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(-6, 6, 6.5, 3.6, -0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(6, 6, 6.5, 3.6, 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#FFF8D6';
      ctx.strokeStyle = '#D9AC38';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 12, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    };

    // --- MAIN SIMULATION LOOP ---
    let rafId = 0;
    let lastTime = performance.now();
    let lastCompassSync = 0;

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const t = now / 1000;

      // 1. Update Guide Movement
      const g = guideRef.current;
      let moveX = 0;
      let moveY = 0;
      const keys = keysRef.current;
      if (keys.has('arrowleft') || keys.has('a')) moveX -= 1;
      if (keys.has('arrowright') || keys.has('d')) moveX += 1;
      if (keys.has('arrowup') || keys.has('w')) moveY -= 1;
      if (keys.has('arrowdown') || keys.has('s')) moveY += 1;

      const speed = 365;
      if (moveX !== 0 || moveY !== 0) {
        const len = Math.hypot(moveX, moveY);
        g.vx += ((moveX / len) * speed - g.vx) * Math.min(1, dt * 11);
        g.vy += ((moveY / len) * speed - g.vy) * Math.min(1, dt * 11);
      } else if (g.targetX !== null && g.targetY !== null) {
        const dx = g.targetX - g.x;
        const dy = g.targetY - g.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 14) {
          const shouldAutoSit = g.autoSitOnArrive;
          g.targetX = null;
          g.targetY = null;
          g.autoSitOnArrive = false;
          g.vx *= 0.6;
          g.vy *= 0.6;
          if (shouldAutoSit) {
            onSitWithMani();
          }
        } else {
          const desired = Math.min(speed, dist * 4.5);
          g.vx += ((dx / dist) * desired - g.vx) * Math.min(1, dt * 10);
          g.vy += ((dy / dist) * desired - g.vy) * Math.min(1, dt * 10);
        }
      } else {
        g.vx *= Math.pow(0.001, dt);
        g.vy *= Math.pow(0.001, dt);
      }

      const prevX = g.x;
      const prevY = g.y;
      g.x = Math.max(95, Math.min(WORLD_WIDTH - 95, g.x + g.vx * dt));
      g.y = Math.max(145, Math.min(WORLD_HEIGHT - 95, g.y + g.vy * dt));

      const movedSpeed = Math.hypot(g.x - prevX, g.y - prevY) / Math.max(dt, 0.001);
      if (movedSpeed > 45) {
        soundEngine.playFootstep();
        if (Math.random() < 0.35) {
          trailRef.current.push({
            x: g.x + (Math.random() - 0.5) * 10,
            y: g.y - 6 + (Math.random() - 0.5) * 8,
            size: 2 + Math.random() * 2.5,
            life: 0,
            maxLife: 0.75,
          });
        }
      }

      // 2. Smooth camera follow clamped to world boundaries
      const cam = cameraRef.current;
      const halfW = width / 2;
      const halfH = height / 2;
      const targetCamX =
        WORLD_WIDTH > width
          ? Math.max(halfW, Math.min(WORLD_WIDTH - halfW, g.x))
          : WORLD_WIDTH / 2;
      const targetCamY =
        WORLD_HEIGHT > height
          ? Math.max(halfH, Math.min(WORLD_HEIGHT - halfH, g.y))
          : WORLD_HEIGHT / 2;

      cam.x += (targetCamX - cam.x) * Math.min(1, dt * 7);
      cam.y += (targetCamY - cam.y) * Math.min(1, dt * 7);

      // 3. Proximity detection to all 9 zones
      let closestZone: ParkZone | null = null;
      let closestDist = Infinity;
      for (const z of PARK_ZONES) {
        const d = Math.hypot(g.x - z.x, g.y - z.y);
        if (d <= z.radius && d < closestDist) {
          closestDist = d;
          closestZone = z;
        }
      }

      const nextId = closestZone ? closestZone.id : null;
      if (nextId !== activeZoneIdRef.current) {
        activeZoneIdRef.current = nextId;
        setActiveZone(closestZone);

        if (nextId === 'birds') {
          soundEngine.playBirdChirp();
          birdsRef.current.forEach((b) => {
            b.hopVel = -95;
          });
        } else if (nextId === 'dog-area') {
          soundEngine.playDogBark();
        }
      }

      if (now - lastCompassSync > 150) {
        lastCompassSync = now;
        const bench = getZone('bench');
        const deg =
          (Math.atan2(bench.y - g.y, bench.x - g.x) * 180) / Math.PI + 90;
        setBenchDirectionDeg(deg);
      }

      // 4. Update dynamic ambient animations
      const pZone = getZone('pond');
      ducksRef.current.forEach((duck) => {
        const dx = duck.tx - duck.x;
        const dy = duck.ty - duck.y;
        const d = Math.hypot(dx, dy);
        if (d > 4) {
          duck.facing = dx >= 0 ? 1 : -1;
          duck.x += (dx / d) * 42 * dt;
          duck.y += (dy / d) * 42 * dt;
        } else if (Math.random() < 0.008) {
          duck.tx = pZone.x + (Math.random() - 0.5) * 140;
          duck.ty = pZone.y + (Math.random() - 0.5) * 70;
        }
      });

      birdsRef.current.forEach((b) => {
        if (b.hopY < 0 || b.hopVel < 0) {
          b.hopY += b.hopVel * dt;
          b.hopVel += 420 * dt;
          if (b.hopY >= 0) {
            b.hopY = 0;
            b.hopVel = 0;
          }
        }
      });

      // Dog area ball bounce & playful puppy chase
      const ds = dogStateRef.current;
      if (ds.ballZ > 0 || ds.ballVz !== 0) {
        ds.ballZ += ds.ballVz * dt;
        ds.ballVz -= 460 * dt;
        if (ds.ballZ <= 0) {
          ds.ballZ = 0;
          ds.ballVz = Math.abs(ds.ballVz) > 35 ? Math.abs(ds.ballVz) * 0.45 : 0;
        }
      }
      ds.dogs.forEach((dog, idx) => {
        const targetX = ds.ballX + (idx === 0 ? -18 : 20);
        const targetY = ds.ballY + (idx === 0 ? 6 : -8);
        const dx = targetX - dog.x;
        const dy = targetY - dog.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 6) {
          dog.facing = dx >= 0 ? 1 : -1;
          dog.x += (dx / dist) * dog.speed * dt;
          dog.y += (dy / dist) * dog.speed * dt;
        }
      });

      // Cherry orchard shake & falling cherries
      cherryShakeRef.current = Math.max(0, cherryShakeRef.current - dt * 1.6);
      for (let i = cherriesRef.current.length - 1; i >= 0; i--) {
        const c = cherriesRef.current[i];
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.vy += 260 * dt;
        c.life -= dt;
        if (c.life <= 0) cherriesRef.current.splice(i, 1);
      }

      // Skate trick timer
      if (skateTrickRef.current.trickTimer > 0) {
        skateTrickRef.current.trickTimer = Math.max(
          0,
          skateTrickRef.current.trickTimer - dt * 1.45
        );
      }

      // Playground swing pendulum
      const sw = swingRef.current;
      const accel = -6.5 * Math.sin(sw.angle);
      sw.vel += accel * dt;
      sw.vel *= Math.pow(0.45, dt);
      sw.angle += sw.vel * dt;
      sw.riderBounce = Math.max(0, sw.riderBounce - dt * 0.7);

      flowerSwirlRef.current = Math.max(0, flowerSwirlRef.current - dt * 0.9);
      butterflySwirlRef.current = Math.max(0, butterflySwirlRef.current - dt * 0.85);

      for (let i = ripplesRef.current.length - 1; i >= 0; i--) {
        const r = ripplesRef.current[i];
        r.radius += 32 * dt;
        r.alpha = Math.max(0, 1 - r.radius / r.maxRadius) * 0.8;
        if (r.radius >= r.maxRadius) ripplesRef.current.splice(i, 1);
      }
      for (let i = crumbsRef.current.length - 1; i >= 0; i--) {
        crumbsRef.current[i].life -= dt;
        if (crumbsRef.current[i].life <= 0) crumbsRef.current.splice(i, 1);
      }
      for (let i = notesRef.current.length - 1; i >= 0; i--) {
        const n = notesRef.current[i];
        n.y += n.vy * dt;
        n.life -= dt;
        if (n.life <= 0) notesRef.current.splice(i, 1);
      }
      for (let i = trailRef.current.length - 1; i >= 0; i--) {
        trailRef.current[i].life += dt;
        if (trailRef.current[i].life >= trailRef.current[i].maxLife) {
          trailRef.current.splice(i, 1);
        }
      }

      // 5. Render Scene
      ctx.clearRect(0, 0, width, height);
      ctx.save();
      ctx.translate(width / 2 - cam.x, height / 2 - cam.y);

      drawGrassBackground(t);
      drawPaths();
      drawDuckPond(t);
      drawCherryPickingArea(t);
      drawBirdPatch(t);
      drawSkatePark(t);
      drawPlayground(t);
      drawDogArea(t);
      drawFlowerBed(t);
      drawButterflyGarden(t);
      drawManiBenchZone(t);

      PARK_BUSHES.forEach((b) => drawBush(b.x, b.y, b.r));
      const sortedTrees = [...PARK_TREES].sort((a, b) => a.y - b.y);
      sortedTrees.forEach((tree) => drawTree(tree, t));

      drawButterflies(t);

      notesRef.current.forEach((n) => {
        ctx.save();
        ctx.globalAlpha = Math.min(1, n.life);
        ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
        ctx.fillStyle = n.color;
        ctx.fillText(n.symbol, n.x, n.y);
        ctx.restore();
      });

      PARK_ZONES.forEach((z) =>
        drawZoneLabel(
          z,
          activeZoneIdRef.current === z.id,
          hoveredZoneRef.current === z.id
        )
      );

      drawFloatingGuide(t);

      ctx.restore();

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      canvas.removeEventListener('wheel', onWheel);
    };
  }, [onSitWithMani, onVisitZone]);

  const exploredCount = Array.from(visitedZones).filter(
    (id) => id !== 'bench'
  ).length;

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full overflow-hidden select-none touch-none"
    >
      <canvas
        ref={canvasRef}
        className="block w-full h-full"
        aria-label="Interactive Sunny Meadow Park map with Duck Pond, Cherry Picking Area, Bird Feeding Patch, Skate Park, Cozy Playground, Dog Area, Blooming Flower Bed, Butterfly Garden, and Mani's Park Bench."
      />

      {/* Top-Left Cozy Park Title Wordmark */}
      <div className="pointer-events-none absolute top-4 left-4 z-20">
        <div className="px-4 py-2 rounded-2xl bg-[#FDFBF3]/92 border-2 border-[#E5D9B8] shadow-md">
          <h1 className="font-display text-base sm:text-lg font-bold text-[#3E2F23] leading-tight whitespace-nowrap">
            Date with Mani
          </h1>
          <p className="text-[11px] sm:text-xs text-[#6B5B4B] whitespace-nowrap">
            Sunny Meadow Park
          </p>
        </div>
      </div>

      {/* On-Screen Onboarding Instructions Toast */}
      {showOnboarding && (
        <div className="pointer-events-auto absolute top-20 sm:top-4 inset-x-4 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 z-20 flex justify-center">
          <div className="ac-card rounded-2xl px-4 py-2.5 sm:px-5 sm:py-3 max-w-md flex items-center gap-3">
            <Sparkles className="w-4 h-4 text-[#D9A226] shrink-0" />
            <p className="text-xs sm:text-sm font-medium text-[#3E2F23] leading-snug">
              Use Arrow Keys / WASD or scroll/drag to wander the park and find Mani.
            </p>
            <button
              type="button"
              onClick={() => {
                soundEngine.playSoftClick();
                setShowOnboarding(false);
              }}
              className="text-xs font-semibold text-[#4E7A51] hover:underline shrink-0 cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}

      {/* Interactive Tooltip Toast for Explorable Zones */}
      {tooltipNote && (
        <div className="pointer-events-none absolute top-20 sm:top-20 inset-x-4 z-20 flex justify-center">
          <div className="ac-card rounded-2xl px-5 py-3 max-w-md text-center">
            <p className="font-display text-sm font-bold text-[#4E7A51]">
              {tooltipNote.title}
            </p>
            <p className="text-xs sm:text-sm text-[#3E2F23] mt-0.5 leading-relaxed">
              {tooltipNote.message}
            </p>
          </div>
        </div>
      )}

      {/* Bottom-Center Contextual Interaction Prompt */}
      {activeZone && (
        <div className="absolute bottom-20 sm:bottom-6 left-1/2 -translate-x-1/2 z-20 px-4 w-full max-w-md flex justify-center">
          <button
            type="button"
            onClick={() => triggerZoneInteraction(activeZone)}
            className={`${
              activeZone.id === 'bench' ? 'ac-button-sun' : 'ac-button-primary'
            } px-6 py-3.5 rounded-2xl text-sm sm:text-base font-bold inline-flex items-center gap-2.5 whitespace-nowrap cursor-pointer`}
          >
            <span>{activeZone.actionLabel}</span>
            <span className="text-xs opacity-80 hidden sm:inline">
              (Space)
            </span>
          </button>
        </div>
      )}

      {/* Bottom-Left Quiet Park Compass & Discovery Progress */}
      <div className="absolute bottom-4 left-4 z-20 flex items-center gap-2">
        <button
          type="button"
          onClick={glideTowardBench}
          className="h-11 px-3.5 rounded-2xl bg-[#FDFBF3]/95 hover:bg-[#FFFDF6] border-2 border-[#E5D9B8] shadow-md text-xs sm:text-sm font-semibold text-[#3E2F23] inline-flex items-center gap-2.5 transition-transform active:scale-95 whitespace-nowrap cursor-pointer"
          title="Glide along the path toward Mani's Park Bench"
        >
          <span
            className="w-6 h-6 rounded-full bg-[#EEF3E6] flex items-center justify-center text-[#4E7A51] shrink-0"
            style={{
              transform: `rotate(${benchDirectionDeg}deg)`,
              transition: 'transform 180ms ease-out',
            }}
          >
            <Compass className="w-4 h-4" />
          </span>
          <span>Find Mani</span>
          <span aria-hidden="true" className="text-[#C1B397]">
            ·
          </span>
          <span className="text-[#6B5B4B] tabular-nums">
            {exploredCount}/{TOTAL_EXPLORABLE_SPOTS} spots
          </span>
        </button>
      </div>
    </div>
  );
};
