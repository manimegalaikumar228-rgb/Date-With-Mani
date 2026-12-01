import { useCallback, useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { BenchScene } from './components/BenchScene';
import { DateBookingModal } from './components/DateBookingModal';
import { ParkCanvas } from './components/ParkCanvas';
import { AppView, FlowerOption, ParkZoneId } from './types/park';
import { soundEngine } from './utils/soundEngine';

export default function App() {
  const [view, setView] = useState<AppView>('park');
  const [visitedZones, setVisitedZones] = useState<Set<ParkZoneId>>(
    () => new Set()
  );
  const [giftedFlower, setGiftedFlower] = useState<FlowerOption | null>(null);
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [hasBooked, setHasBooked] = useState(false);
  const [isMuted, setIsMuted] = useState(() => soundEngine.isMuted());

  useEffect(() => {
    const unsubscribe = soundEngine.subscribe(setIsMuted);

    // Unlock Web Audio cleanly on first interaction anywhere
    const unlockOnce = () => {
      soundEngine.unlock();
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
    window.addEventListener('pointerdown', unlockOnce, { passive: true });
    window.addEventListener('keydown', unlockOnce, { passive: true });

    return () => {
      unsubscribe();
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
  }, []);

  const handleVisitZone = useCallback((zoneId: ParkZoneId) => {
    setVisitedZones((prev) => {
      if (prev.has(zoneId)) return prev;
      const next = new Set(prev);
      next.add(zoneId);
      return next;
    });
  }, []);

  const handleSitWithMani = useCallback(() => {
    handleVisitZone('bench');
    setView('bench');
  }, [handleVisitZone]);

  const handleReturnToPark = useCallback(() => {
    setView('park');
  }, []);

  return (
    <main className="relative w-full h-full overflow-hidden bg-[#82BD5E]">
      {/* Persistent Mute / Unmute Floating Pill Button in Top-Right Corner */}
      <div className="fixed top-4 right-4 z-40">
        <button
          type="button"
          onClick={() => soundEngine.toggleMute()}
          aria-label={isMuted ? 'Unmute park sounds' : 'Mute park sounds'}
          aria-pressed={isMuted}
          className="h-11 px-4 rounded-full bg-[#FDFBF3]/95 hover:bg-[#FFFDF6] border-2 border-[#E5D9B8] shadow-md text-xs sm:text-sm font-semibold text-[#3E2F23] inline-flex items-center gap-2 transition-transform active:scale-95 whitespace-nowrap cursor-pointer"
        >
          {isMuted ? (
            <>
              <VolumeX className="w-4 h-4 text-[#A65446] shrink-0" />
              <span>Muted</span>
            </>
          ) : (
            <>
              <Volume2 className="w-4 h-4 text-[#4E7A51] shrink-0" />
              <span>Sound On</span>
            </>
          )}
        </button>
      </div>

      {/* Main View Switch: Mini-Park Exploration vs. Sitting Next to Mani */}
      {view === 'park' ? (
        <ParkCanvas
          initialPosition={
            visitedZones.has('bench') ? { x: 1365, y: 825 } : undefined
          }
          visitedZones={visitedZones}
          onVisitZone={handleVisitZone}
          onSitWithMani={handleSitWithMani}
        />
      ) : (
        <BenchScene
          giftedFlower={giftedFlower}
          hasBooked={hasBooked}
          onSelectFlower={(flower) => setGiftedFlower(flower)}
          onAskOut={() => setIsBookingOpen(true)}
          onReturnToPark={handleReturnToPark}
        />
      )}

      {/* Cream-and-Sage Animal Crossing Date Booking Modal */}
      <DateBookingModal
        isOpen={isBookingOpen}
        giftedFlower={giftedFlower}
        onClose={() => setIsBookingOpen(false)}
        onBooked={() => setHasBooked(true)}
      />
    </main>
  );
}
