import React, { useEffect, useState } from 'react';
import { Calendar, Check, Download, Heart, Sparkles, X } from 'lucide-react';
import {
  DATE_ACTIVITY_OPTIONS,
  OUTFIT_THEME_OPTIONS,
} from '../data/parkData';
import { BookingResult, DateBookingPayload, FlowerOption } from '../types/park';
import { downloadDateICS } from '../utils/calendar';
import { submitBookingNotification } from '../utils/bookingWebhook';
import { soundEngine } from '../utils/soundEngine';
import { FlowerIcon } from './FlowerIcons';

interface DateBookingModalProps {
  isOpen: boolean;
  giftedFlower: FlowerOption | null;
  onClose: () => void;
  onBooked?: (payload: DateBookingPayload) => void;
}

function getDefaultDateString(): string {
  const now = new Date();
  // Default to upcoming Saturday (or tomorrow if today is Saturday)
  const day = now.getDay();
  const daysUntilSat = day === 6 ? 1 : (6 - day + 7) % 7 || 1;
  const target = new Date(now);
  target.setDate(now.getDate() + daysUntilSat);
  const y = target.getFullYear();
  const m = String(target.getMonth() + 1).padStart(2, '0');
  const d = String(target.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatReadableDate(dateStr: string, timeStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const [hh, mm] = timeStr.split(':').map(Number);
  if (!y || !m || !d) return `${dateStr} at ${timeStr}`;
  const dt = new Date(y, m - 1, d, hh || 15, mm || 0);
  const datePart = dt.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
  const timePart = dt.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  });
  return `${datePart} · ${timePart}`;
}

export const DateBookingModal: React.FC<DateBookingModalProps> = ({
  isOpen,
  giftedFlower,
  onClose,
  onBooked,
}) => {
  const [visitorName, setVisitorName] = useState('');
  const [visitorContact, setVisitorContact] = useState('');
  const [date, setDate] = useState(getDefaultDateString);
  const [time, setTime] = useState('15:00');
  const [location, setLocation] = useState('');
  const [selectedActivity, setSelectedActivity] = useState<string>('Coffee');
  const [customActivity, setCustomActivity] = useState('');
  const [selectedOutfit, setSelectedOutfit] = useState<string>('Casual');
  const [customOutfit, setCustomOutfit] = useState('');
  const [note, setNote] = useState('');

  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedPayload, setConfirmedPayload] =
    useState<DateBookingPayload | null>(null);
  const [bookingResult, setBookingResult] = useState<BookingResult | null>(
    null
  );

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const finalActivity =
    selectedActivity === 'Other'
      ? customActivity.trim()
      : selectedActivity;

  const finalOutfit = customOutfit.trim()
    ? customOutfit.trim()
    : selectedOutfit;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!visitorName.trim()) {
      setErrorMsg('Please enter your name so Mani knows who asked her out.');
      return;
    }
    if (!visitorContact.trim()) {
      setErrorMsg('Please share an email or handle so Mani can reach you.');
      return;
    }
    if (!date || !time) {
      setErrorMsg('Please pick both a date and time for your meetup.');
      return;
    }
    if (!finalActivity) {
      setErrorMsg('Please type your custom date idea or pick one of the options.');
      return;
    }

    setIsSubmitting(true);

    const payload: DateBookingPayload = {
      visitorName: visitorName.trim(),
      visitorContact: visitorContact.trim(),
      date,
      time,
      location: location.trim(),
      flower: giftedFlower ? giftedFlower.name : 'A warm smile',
      activity: finalActivity,
      outfitTheme: finalOutfit || 'Casual',
      note: note.trim(),
    };

    // Trigger immediate client-side .ics download (location intentionally blank)
    downloadDateICS(payload);
    soundEngine.playConfirmChime();

    // Post JSON notification to VITE_BOOKING_WEBHOOK_URL (graceful demo fallback)
    const result = await submitBookingNotification(payload);

    setIsSubmitting(false);
    setBookingResult(result);
    setConfirmedPayload(payload);
    onBooked?.(payload);
  };

  const handleDownloadAgain = () => {
    if (!confirmedPayload) return;
    soundEngine.playSoftClick();
    downloadDateICS(confirmedPayload);
  };

  const handleResetAndClose = () => {
    soundEngine.playSoftClick();
    setConfirmedPayload(null);
    setBookingResult(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#2B2217]/55 backdrop-blur-[4px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="date-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleResetAndClose();
      }}
    >
      <div className="ac-card relative w-full max-w-[560px] max-h-[90vh] rounded-[28px] overflow-hidden flex flex-col">
        {/* Cream-and-sage top header band */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 bg-[#EEF3E6] border-b-2 border-[#DCE5CF]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-[#4E7A51] text-[#FFFDF6] flex items-center justify-center shrink-0 shadow-sm">
              {confirmedPayload ? (
                <Heart className="w-5 h-5 fill-current" />
              ) : (
                <Calendar className="w-5 h-5" />
              )}
            </div>
            <div className="min-w-0">
              <h2
                id="date-modal-title"
                className="font-display text-xl sm:text-2xl font-bold text-[#3E2F23] leading-tight truncate"
              >
                {confirmedPayload ? "It's a Date!" : 'Ask Mani Out'}
              </h2>
              <p className="text-xs sm:text-sm text-[#5E6E58] truncate">
                {confirmedPayload
                  ? 'Your calendar invite has been downloaded'
                  : 'Plan a cozy 2-hour hangout together'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleResetAndClose}
            aria-label="Close date modal"
            className="w-10 h-10 rounded-full flex items-center justify-center text-[#5A4B3C] hover:bg-[#DFE8D3] hover:text-[#3E2F23] transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal body */}
        <div className="p-6 overflow-y-auto cozy-scroll">
          {confirmedPayload ? (
            <div className="space-y-6">
              {/* Warm confirmation banner */}
              <div className="flex items-center gap-4 p-4 rounded-2xl bg-[#F5F8EF] border border-[#D8E5C8]">
                <div className="w-14 h-14 rounded-2xl bg-[#FFFDF6] border border-[#E5D9B8] flex items-center justify-center shrink-0">
                  {giftedFlower ? (
                    <FlowerIcon flower={giftedFlower.id} className="w-12 h-12" />
                  ) : (
                    <Sparkles className="w-7 h-7 text-[#D9A226]" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="font-display text-lg font-bold text-[#3E2F23]">
                    Mani can&apos;t wait to see you, {confirmedPayload.visitorName}!
                  </p>
                  <p className="text-sm text-[#5B5247] mt-0.5">
                    {bookingResult?.mode === 'webhook'
                      ? 'Your date details were sent straight to Mani.'
                      : 'Your date invite is saved and ready to add to your calendar.'}
                  </p>
                </div>
              </div>

              {/* Clean unboxed summary details */}
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 text-sm px-1">
                <div>
                  <dt className="text-xs font-semibold text-[#7A6B5B]">
                    When (2-hour block)
                  </dt>
                  <dd className="text-[#3E2F23] font-semibold mt-0.5 tabular-nums">
                    {formatReadableDate(
                      confirmedPayload.date,
                      confirmedPayload.time
                    )}
                  </dd>
                </div>

                <div>
                  <dt className="text-xs font-semibold text-[#7A6B5B]">
                    Date Activity
                  </dt>
                  <dd className="text-[#3E2F23] font-semibold mt-0.5">
                    {confirmedPayload.activity}
                  </dd>
                </div>

                <div>
                  <dt className="text-xs font-semibold text-[#7A6B5B]">
                    Outfit Theme
                  </dt>
                  <dd className="text-[#3E2F23] font-semibold mt-0.5">
                    {confirmedPayload.outfitTheme}
                  </dd>
                </div>

                <div>
                  <dt className="text-xs font-semibold text-[#7A6B5B]">
                    Flowers Gifted
                  </dt>
                  <dd className="text-[#3E2F23] font-semibold mt-0.5">
                    {confirmedPayload.flower}
                  </dd>
                </div>

                {confirmedPayload.location && (
                  <div className="sm:col-span-2">
                    <dt className="text-xs font-semibold text-[#7A6B5B]">
                      Location
                    </dt>
                    <dd className="text-[#3E2F23] font-semibold mt-0.5">
                      {confirmedPayload.location}
                    </dd>
                  </div>
                )}

                <div className="sm:col-span-2">
                  <dt className="text-xs font-semibold text-[#7A6B5B]">
                    Your Contact
                  </dt>
                  <dd className="text-[#3E2F23] font-medium mt-0.5">
                    {confirmedPayload.visitorContact}
                  </dd>
                </div>

                {confirmedPayload.note && (
                  <div className="sm:col-span-2 pt-2 border-t border-[#EAE0C8]">
                    <dt className="text-xs font-semibold text-[#7A6B5B]">
                      Note for Mani
                    </dt>
                    <dd className="text-[#4B3D30] mt-1 leading-relaxed">
                      &ldquo;{confirmedPayload.note}&rdquo;
                    </dd>
                  </div>
                )}
              </dl>

              {/* Confirmation actions */}
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleDownloadAgain}
                  className="ac-button-primary flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl text-sm font-bold whitespace-nowrap cursor-pointer"
                >
                  <Download className="w-4 h-4 shrink-0" />
                  <span>Download .ics Again</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="px-5 py-3 rounded-2xl text-sm font-semibold text-[#4E3E2E] bg-[#F2EBDA] hover:bg-[#E8DEC7] transition-colors whitespace-nowrap cursor-pointer"
                >
                  Back to Bench
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              {/* Gifted flower quiet line */}
              {giftedFlower && (
                <div className="flex items-center gap-2.5 text-sm text-[#5B5247] pb-1 border-b border-[#EDE4CE]">
                  <FlowerIcon flower={giftedFlower.id} className="w-7 h-7 shrink-0" />
                  <span>
                    Flowers brought for Mani{' '}
                    <span aria-hidden="true" className="mx-1 text-[#B0A187]">
                      ·
                    </span>
                    <strong className="text-[#3E2F23] font-semibold">
                      {giftedFlower.name}
                    </strong>
                  </span>
                </div>
              )}

              {/* Visitor Name & Contact */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="visitor-name"
                    className="block text-sm font-semibold text-[#3E2F23] mb-1.5"
                  >
                    Your Name <span className="text-[#B84A5E]">*</span>
                  </label>
                  <input
                    id="visitor-name"
                    type="text"
                    required
                    value={visitorName}
                    onChange={(e) => setVisitorName(e.target.value)}
                    placeholder="e.g. Alex"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#FFFDF8] border-2 border-[#E2D6B8] text-[#3E2F23] placeholder:text-[#A49782] text-sm focus:outline-none focus:border-[#4E7A51] transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="visitor-contact"
                    className="block text-sm font-semibold text-[#3E2F23] mb-1.5"
                  >
                    Email or Handle <span className="text-[#B84A5E]">*</span>
                  </label>
                  <input
                    id="visitor-contact"
                    type="text"
                    required
                    value={visitorContact}
                    onChange={(e) => setVisitorContact(e.target.value)}
                    placeholder="you@email.com or @handle"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#FFFDF8] border-2 border-[#E2D6B8] text-[#3E2F23] placeholder:text-[#A49782] text-sm focus:outline-none focus:border-[#4E7A51] transition-colors"
                  />
                </div>
              </div>

              {/* Date & Time Picker */}
              <div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="date-input"
                      className="block text-sm font-semibold text-[#3E2F23] mb-1.5"
                    >
                      Date <span className="text-[#B84A5E]">*</span>
                    </label>
                    <input
                      id="date-input"
                      type="date"
                      required
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl bg-[#FFFDF8] border-2 border-[#E2D6B8] text-[#3E2F23] text-sm tabular-nums focus:outline-none focus:border-[#4E7A51] transition-colors"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="time-input"
                      className="block text-sm font-semibold text-[#3E2F23] mb-1.5"
                    >
                      Start Time <span className="text-[#B84A5E]">*</span>
                    </label>
                    <input
                      id="time-input"
                      type="time"
                      required
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl bg-[#FFFDF8] border-2 border-[#E2D6B8] text-[#3E2F23] text-sm tabular-nums focus:outline-none focus:border-[#4E7A51] transition-colors"
                    />
                  </div>
                </div>
                <p className="text-xs text-[#726556] mt-1.5">
                  Defaults to a 2-hour block in your downloadable calendar invite.
                </p>
              </div>

              {/* Date Activity Chips + Custom Input */}
              <div>
                <span className="block text-sm font-semibold text-[#3E2F23] mb-2">
                  Date Activity
                </span>
                <div className="flex flex-wrap gap-2">
                  {DATE_ACTIVITY_OPTIONS.map((option) => {
                    const active = selectedActivity === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => {
                          soundEngine.playSoftClick();
                          setSelectedActivity(option);
                        }}
                        className={`h-10 px-4 rounded-xl text-sm font-semibold transition-all whitespace-nowrap cursor-pointer inline-flex items-center gap-1.5 ${
                          active
                            ? 'bg-[#4E7A51] text-[#FFFDF6] shadow-sm'
                            : 'bg-[#F3ECD9] text-[#4E3E2E] hover:bg-[#EAE0C6]'
                        }`}
                      >
                        {active && <Check className="w-3.5 h-3.5 shrink-0" />}
                        <span>{option}</span>
                      </button>
                    );
                  })}
                </div>
                {selectedActivity === 'Other' && (
                  <input
                    type="text"
                    value={customActivity}
                    onChange={(e) => setCustomActivity(e.target.value)}
                    placeholder="Suggest your own date idea (e.g. Botanical Garden, Pottery...)"
                    className="mt-2.5 w-full h-11 px-3.5 rounded-xl bg-[#FFFDF8] border-2 border-[#4E7A51]/60 text-[#3E2F23] placeholder:text-[#A49782] text-sm focus:outline-none focus:border-[#4E7A51]"
                    autoFocus
                  />
                )}
              </div>

              {/* Location Field (included in .ics invite if filled in) */}
              <div>
                <label
                  htmlFor="date-location"
                  className="block text-sm font-semibold text-[#3E2F23] mb-1.5"
                >
                  Location <span className="font-normal text-[#7A6B5B]">(Optional)</span>
                </label>
                <input
                  id="date-location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder={
                    selectedActivity === 'Make a Call'
                      ? 'e.g. FaceTime, Phone Call, Discord, or Zoom'
                      : 'e.g. Cozy café, Sunny Meadow Park, or leave blank'
                  }
                  className="w-full h-11 px-3.5 rounded-xl bg-[#FFFDF8] border-2 border-[#E2D6B8] text-[#3E2F23] placeholder:text-[#A49782] text-sm focus:outline-none focus:border-[#4E7A51] transition-colors"
                />
              </div>

              {/* Outfit Theme Chips + Custom Blank Field */}
              <div>
                <span className="block text-sm font-semibold text-[#3E2F23] mb-2">
                  Outfit Theme
                </span>
                <div className="flex flex-wrap gap-2">
                  {OUTFIT_THEME_OPTIONS.map((option) => {
                    const active =
                      !customOutfit.trim() && selectedOutfit === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => {
                          soundEngine.playSoftClick();
                          setSelectedOutfit(option);
                          setCustomOutfit('');
                        }}
                        className={`h-10 px-4 rounded-xl text-sm font-semibold transition-all whitespace-nowrap cursor-pointer inline-flex items-center gap-1.5 ${
                          active
                            ? 'bg-[#4E7A51] text-[#FFFDF6] shadow-sm'
                            : 'bg-[#F3ECD9] text-[#4E3E2E] hover:bg-[#EAE0C6]'
                        }`}
                      >
                        {active && <Check className="w-3.5 h-3.5 shrink-0" />}
                        <span>{option}</span>
                      </button>
                    );
                  })}
                </div>
                <input
                  type="text"
                  value={customOutfit}
                  onChange={(e) => setCustomOutfit(e.target.value)}
                  placeholder="Or write a custom outfit theme (e.g. Matching yellow & white)"
                  aria-label="Custom outfit theme"
                  className="mt-2.5 w-full h-11 px-3.5 rounded-xl bg-[#FFFDF8] border-2 border-[#E2D6B8] text-[#3E2F23] placeholder:text-[#A49782] text-sm focus:outline-none focus:border-[#4E7A51] transition-colors"
                />
              </div>

              {/* Optional Short Note */}
              <div>
                <label
                  htmlFor="date-note"
                  className="block text-sm font-semibold text-[#3E2F23] mb-1.5"
                >
                  Short Note <span className="font-normal text-[#7A6B5B]">(Optional)</span>
                </label>
                <textarea
                  id="date-note"
                  rows={2}
                  maxLength={220}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Say something sweet or share a spot you had in mind..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFDF8] border-2 border-[#E2D6B8] text-[#3E2F23] placeholder:text-[#A49782] text-sm resize-none focus:outline-none focus:border-[#4E7A51] transition-colors"
                />
              </div>

              {errorMsg && (
                <p
                  role="alert"
                  className="text-sm font-medium text-[#A33648] bg-[#FCEBEE] border border-[#F2C3CC] rounded-xl px-3.5 py-2.5"
                >
                  {errorMsg}
                </p>
              )}

              {/* Submit Action */}
              <div className="pt-1 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="px-4 py-3 rounded-2xl text-sm font-semibold text-[#5E4E3E] hover:bg-[#EFE7D4] transition-colors whitespace-nowrap cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="ac-button-primary px-6 py-3 rounded-2xl text-sm font-bold whitespace-nowrap cursor-pointer disabled:opacity-60 inline-flex items-center gap-2"
                >
                  <Calendar className="w-4 h-4 shrink-0" />
                  <span>
                    {isSubmitting ? 'Saving Invite...' : 'Confirm Date & Download .ics'}
                  </span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
