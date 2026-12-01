import { BookingResult, DateBookingPayload } from '../types/park';

/**
 * Sends booking details as JSON to VITE_BOOKING_WEBHOOK_URL (designed for a
 * free Google Apps Script doPost(e) web app that uses MailApp.sendEmail).
 * Gracefully succeeds in demo mode if the environment variable is not set.
 */
export async function submitBookingNotification(
  payload: DateBookingPayload
): Promise<BookingResult> {
  const webhookUrl = import.meta.env.VITE_BOOKING_WEBHOOK_URL?.trim();

  if (!webhookUrl) {
    // Graceful demo mode when webhook env var is not yet configured
    return { delivered: false, mode: 'demo' };
  }

  try {
    // Using text/plain avoids CORS preflight while still delivering raw JSON
    // to Google Apps Script doPost(e) via JSON.parse(e.postData.contents).
    await fetch(webhookUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(payload),
    });

    return { delivered: true, mode: 'webhook' };
  } catch {
    return { delivered: false, mode: 'fallback' };
  }
}
