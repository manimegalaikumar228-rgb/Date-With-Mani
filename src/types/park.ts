export type ParkZoneId =
  | 'pond'
  | 'cherry-picking'
  | 'birds'
  | 'skate-park'
  | 'playground'
  | 'dog-area'
  | 'flowers'
  | 'butterfly-garden'
  | 'bench';

export type FlowerId = 'sunflowers' | 'roses' | 'tulips' | 'wildflowers';

export type AppView = 'park' | 'bench';

export interface ParkZone {
  id: ParkZoneId;
  name: string;
  x: number;
  y: number;
  radius: number;
  actionLabel: string;
  tooltip: string;
}

export interface FlowerOption {
  id: FlowerId;
  name: string;
  tagline: string;
  accentColor: string;
  softBg: string;
  maniReaction: string;
  petalColors: string[];
}

export interface DateBookingPayload {
  visitorName: string;
  visitorContact: string;
  date: string;
  time: string;
  location: string;
  flower: string;
  activity: string;
  outfitTheme: string;
  note: string;
}

export interface BookingResult {
  delivered: boolean;
  mode: 'webhook' | 'demo' | 'fallback';
}
