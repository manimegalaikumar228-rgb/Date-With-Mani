import { FlowerOption, ParkZone } from '../types/park';

export const WORLD_WIDTH = 2200;
export const WORLD_HEIGHT = 1500;

export const START_POSITION = {
  x: 340,
  y: 1120,
};

export const BENCH_ARTWORK_SRC =
  '/assets/aistudio/Gemini_Generated_Image_gpcxr8gpcxr8gpcx_10679d5a.png';

export const PARK_ZONES: ParkZone[] = [
  {
    id: 'pond',
    name: 'Duck Pond',
    x: 360,
    y: 610,
    radius: 170,
    actionLabel: 'Toss Breadcrumbs',
    tooltip:
      'Gentle ripples spread across the pond as two little ducks paddle over happily!',
  },
  {
    id: 'cherry-picking',
    name: 'Cherry Picking Area',
    x: 430,
    y: 255,
    radius: 155,
    actionLabel: 'Pick Sweet Cherries',
    tooltip:
      'Plump red cherries tumble softly into the woven basket—sweet enough to share on a date!',
  },
  {
    id: 'birds',
    name: 'Bird Feeding Patch',
    x: 920,
    y: 280,
    radius: 145,
    actionLabel: 'Scatter Seeds',
    tooltip:
      'Chirp chirp! The tiny sparrows hop excitedly and sing a bright summer tune.',
  },
  {
    id: 'skate-park',
    name: 'Skate Park',
    x: 1500,
    y: 270,
    radius: 170,
    actionLabel: 'Pop a Kickflip',
    tooltip:
      'Clean landing on the pastel half-pipe! Extra style points if Mani was watching.',
  },
  {
    id: 'playground',
    name: 'Cozy Playground',
    x: 1900,
    y: 520,
    radius: 165,
    actionLabel: 'Push the Swing',
    tooltip:
      'A gentle push sends the pastel swing gliding into the warm summer breeze.',
  },
  {
    id: 'dog-area',
    name: 'Dog Area',
    x: 780,
    y: 1210,
    radius: 170,
    actionLabel: 'Toss Tennis Ball',
    tooltip:
      'Two happy pups bound after the bouncing tennis ball with wagging tails!',
  },
  {
    id: 'flowers',
    name: 'Blooming Flower Bed',
    x: 1320,
    y: 1200,
    radius: 165,
    actionLabel: 'Admire the Blooms',
    tooltip:
      'Sunflowers, roses, tulips, and wildflowers sway in the sun—perfect to bring to Mani!',
  },
  {
    id: 'butterfly-garden',
    name: 'Butterfly Garden',
    x: 1850,
    y: 1140,
    radius: 170,
    actionLabel: 'Swirl with Butterflies',
    tooltip:
      'A kaleidoscope of pastel butterflies dances under the lavender trellis!',
  },
  {
    id: 'bench',
    name: "Mani's Park Bench",
    x: 1420,
    y: 760,
    radius: 165,
    actionLabel: 'Sit next to Mani',
    tooltip: 'Mani is enjoying the afternoon sunshine on her favorite bench.',
  },
];

export const FLOWER_OPTIONS: FlowerOption[] = [
  {
    id: 'sunflowers',
    name: 'Sunflowers',
    tagline: 'Bright & sunny',
    accentColor: '#E8A825',
    softBg: '#FFF7D6',
    maniReaction:
      'Sunflowers! They match my yellow sundress so perfectly—you already know my summer vibe!',
    petalColors: ['#F5C431', '#FFD966', '#E89B1E', '#7AB556'],
  },
  {
    id: 'roses',
    name: 'Roses',
    tagline: 'Sweet & timeless',
    accentColor: '#D65A6E',
    softBg: '#FFE8EC',
    maniReaction:
      'Aww, roses?! That is seriously the sweetest gesture—thank you so much!',
    petalColors: ['#E6677B', '#F598A8', '#C9445B', '#6FA85B'],
  },
  {
    id: 'tulips',
    name: 'Tulips',
    tagline: 'Cheerful & soft',
    accentColor: '#E06D94',
    softBg: '#FDECF3',
    maniReaction:
      'Tulips are honestly one of my absolute favorites! You have really wonderful taste.',
    petalColors: ['#F27CA4', '#FFA8C5', '#F7D260', '#7AB556'],
  },
  {
    id: 'wildflowers',
    name: 'Wildflowers',
    tagline: 'Hand-picked charm',
    accentColor: '#7B6EC9',
    softBg: '#F0EEFF',
    maniReaction:
      'A hand-picked wildflower bouquet?! That feels straight out of a storybook—I love it!',
    petalColors: ['#8E82DB', '#F4C95D', '#F28AA8', '#79B86B'],
  },
];

export const DATE_ACTIVITY_OPTIONS = [
  'Coffee',
  'Walk',
  'Picnic',
  'Museum',
  'Make a Call',
  'Other',
] as const;

export const OUTFIT_THEME_OPTIONS = [
  'Casual',
  'Dressed Up',
  'Sporty',
] as const;
