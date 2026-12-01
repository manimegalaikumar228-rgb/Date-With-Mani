# Date with Mani — Interactive Mini-Park & Date Booking Web App

## 1. Project Overview & Concept
**Date with Mani** is a cozy, *Animal Crossing*-inspired interactive web experience designed for both desktop (keyboard navigation) and mobile (touch/scroll navigation). Visitors explore a sunlit summer mini-park in first-person floating cursor/guide mode, interact with whimsical park spots (a duck pond, seed-pecking birds, a playground, and a wildflower bed), and eventually find **Mani** sitting on a wooden park bench wearing her signature yellow tie-shoulder sundress with white floral embroidery and half-up, half-down hair.

Once seated beside Mani on the bench, the visitor can gift her a bouquet of flowers (triggering a custom animation, speech bubble, and Web Audio sparkle chime) and open an interactive date-proposal modal. Submitting the date generates a downloadable `.ics` calendar invite (**"Date with Mani"**) for the visitor and silently triggers an instant email notification to Mani with all booking details.

---

## 2. Recommended Tech Stack (Cloudflare Pages Ready)
To keep hosting **$0/month**, ultra-fast, and easy to deploy on **Cloudflare Pages**, use a zero-build or lightweight Vite static stack:

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend Core** | HTML5 Canvas + Vanilla ES6+ JS + CSS3 (or Vite + React) | Smooth 60fps 2.5D top-down/isometric park rendering, HUD overlays, and modal UI. |
| **Art & Sprites** | Custom SVG / 2D Canvas Vector Sprites + Parallax Layers | Crisp, scalable *Animal Crossing*-style trees, cobblestone paths, flowers, pond water ripples, and Mani's bench sprite. |
| **Audio Engine** | Web Audio API (`AudioContext`) | Zero-asset synthesized *Animalese*-style dialogue blips, footsteps, bird chirps, water splashes, and flower-gift chimes (with mute toggle). |
| **Calendar Invite** | Client-Side `.ics` Blob Generator | Generates an RFC 5545 compliant `date-with-mani.ics` file titled `"Date with Mani"` with no default location. |
| **Email Notification** | **Cloudflare Pages Functions** (`/functions/api/book.js`) + **Resend API** (or Web3Forms / Formspree) | Keeps your email address and API key private on the edge while sending formatted booking emails to you upon submission. |

---

## 3. Repository Structure (Cloudflare Pages)
```text
date-with-mani/
├── public/
│   ├── index.html              # Entry point, HUD, Flower Picker, and Date Proposal Modal
│   ├── styles.css              # Cozy Animal Crossing UI styling (rounded cream cards, leaf badges)
│   └── js/
│       ├── main.js             # Game loop, state machine, input controller (keyboard + mobile scroll/drag)
│       ├── world.js            # Mini-park map layout, collision bounds, pathways, trees & butterflies
│       ├── entities.js         # Interactive POIs (Pond, Birds, Playground, Flower Bed, Mani's Bench)
│       ├── audio.js            # Web Audio API synthesizer (dialogue blips, chimes, ambient chirps)
│       └── calendar.js         # .ics file generator & download trigger
├── functions/
│   └── api/
│       └── book.js             # Cloudflare Pages Function to forward booking details to your email
└── wrangler.toml               # Optional Cloudflare configuration
```

---

## 4. Park World Design & Exploration Mechanics

### 4.1 First-Person Floating Guide & Controls
Instead of a rigid avatar, the player moves a **floating leaf/heart cursor guide** with a soft shadow on the ground and a subtle camera pan across a **1600px × 1200px** sunlit park canvas:
* **Desktop Controls:** `Arrow Keys` or `WASD` to glide along paths; `Space` or `Enter` to interact when an action prompt (`[E] / Tap to Interact`) appears.
* **Mobile Controls:** Smooth **touch-drag / virtual joystick** OR **scroll-to-advance** along the main cobblestone trail, plus direct **tap-on-object** support for nearby points of interest.
* **Onboarding Toast:** On load, a warm wooden signpost banner fades in:
  > *"Welcome to Sunny Meadow Park! Use Arrow Keys / WASD (or drag/scroll on mobile) to explore the park and find Mani on her bench."*

### 4.2 Interactive Park Zones (Points of Interest)
The park features branching cobblestone pathways so visitors can wander freely before sitting with Mani:

1. **The Duck Pond (West Clearing):**
   * Animated turquoise water ripples and lily pads.
   * **Interaction:** Tapping/pressing interact tosses breadcrumbs, making two little ducks swim over with a splash sound and a cozy caption: *"The ducks look happy! Maybe Mani likes feeding them too."*
2. **Seed-Pecking Birds (North-West Oak Tree):**
   * Three sparrows hopping near a wooden bird feeder.
   * **Interaction:** Scatters golden seeds; the birds chirp a tiny melody and flutter briefly before landing back down.
3. **Nostalgic Playground (North-East Corner):**
   * Pastel wooden swing set and spring rider.
   * **Interaction:** Gives the swing a gentle push, playing a creak-and-breeze sound effect with a playful note: *"10/10 swing physics. Still waiting for a co-pilot."*
4. **Wildflower Meadow Bed (South-East Garden):**
   * Vibrant patch of swaying tulips, daisies, and cosmos with animated monarch butterflies drifting overhead.
   * **Interaction:** *"Such pretty summer blooms! You could pick a bouquet to bring to Mani..."* (Optionally lets them "gather" inspiration before visiting the bench).
5. **Mani's Park Bench (Center-East Scenic Overlook):**
   * Set beside a classic dark-green wrought-iron streetlamp, flowering bushes, and dappled tree shade.
   * **Character Visual:** Mani is seated on the right side of the wooden slat bench, wearing her **yellow tie-shoulder sundress with white embroidered florals**, brown sandals, watch, and **half-up, half-down dark wavy hair** with a soft yellow ribbon—leaving an inviting open spot on the left side of the bench.

---

## 5. The Bench Sequence: Sitting, Flowers & Date Modal

### Step 1: Sitting Next to Mani
When the floating cursor enters the bench radius:
* A prompt appears: **`Sit next to Mani`**.
* Clicking/pressing interact smoothly centers the camera on the bench, places a cozy cushion/indicator on the empty left seat, and opens a bottom *Animal Crossing*-style rounded cream dialogue box with Mani's name tag in warm gold:
  > **Mani:** *"Hey! You found me! The weather is so nice today—thank you for coming to say hi."*

### Step 2: Giving Flowers (Interactive Bouquet Picker)
Two action buttons appear beside the dialogue box: **`Give Flowers`** and **`Ask on a Date`**.
Clicking **`Give Flowers`** opens a 4-card visual selector:
1. **Sunflowers** 🌻 — *"Bright, warm, and full of summer energy"*
2. **Roses** 🌹 — *"Classic, romantic, and timeless"*
3. **Tulips** 🌷 — *"Sweet, cheerful, and effortless"*
4. **Wildflowers** 💐 — *"Playful, spontaneous, and hand-picked"*

**Animation & Reaction Sequence:**
* The chosen bouquet floats from the visitor's side into Mani's hands.
* Heart and sparkle particles burst upward around the bench while a major-9th harp/marimba arpeggio plays via Web Audio.
* Mani's sprite shifts to a big beaming smile with rosy cheeks, and her dialogue updates dynamically based on the flower:
  * *Sunflowers:* *"Sunflowers!! They match my dress! You already know my vibe."*
  * *Roses:* *"Aww, roses! That is seriously so sweet—thank you!"*
  * *Tulips:* *"Tulips are my absolute favorite! You have great taste."*
  * *Wildflowers:* *"A hand-picked wildflower bouquet?! That's the cutest thing ever."*

### Step 3: "Ask Me Out" Date Proposal Pop-Up
Clicking **`Ask on a Date`** opens a clean, friendly modal card with the following fields:

1. **Your Name & Contact (Email or Handle):** *(Required so you know who booked and can reply!)*
2. **Preferred Date & Time:**
   * HTML5 `<input type="date">` + `<input type="time">` (e.g., Saturday at 4:00 PM).
3. **What Kind of Date?** *(Single-select pill chips + custom input)*:
   * `Coffee`
   * `Walk`
   * `Picnic`
   * `Museum`
   * `Other...` *(Reveals or enables a custom text field: "Suggest your own date idea!")*
4. **Outfit Theme for the Meetup** *(Single-select pill chips + custom input)*:
   * `Casual`
   * `Dressed Up`
   * `Sporty`
   * `Custom Theme` *(Blank text field for the visitor to fill in, e.g., "Matching yellow & white", "90s vintage", etc.)*
5. **Flower Gifted (Auto-filled):** Displays whichever bouquet they gave Mani on the bench (or *"None yet"* if they skipped straight to asking).

---

## 6. Calendar Invite (`.ics`) & Email Notification Architecture

### 6.1 Visitor Downloadable `.ics` Calendar Invite
Immediately upon clicking **"Confirm Date!"**, client-side JavaScript constructs a valid `.ics` file in memory and triggers an automatic download (`Date-with-Mani.ics`), alongside a manual **"Download Calendar Invite Again"** button on the confirmation screen.

**`.ics` Specification:**
* **SUMMARY:** `Date with Mani`
* **LOCATION:** *(Left blank/omitted as requested)*
* **DTSTART / DTEND:** Formatted from the visitor's chosen date & time (defaulting to a 2-hour block in UTC/local format).
* **DESCRIPTION:** Includes the chosen Date Activity, Outfit Theme, and Flower Gifted.

```javascript
// Example client-side .ics generator logic (public/js/calendar.js)
export function downloadDateICS({ dateStr, timeStr, activity, outfit, flower }) {
  const start = new Date(`${dateStr}T${timeStr}`);
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000); // +2 hours

  const formatICSDate = (d) =>
    d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Date with Mani//Park Booking//EN',
    'BEGIN:VEVENT',
    `UID:${Date.now()}@datewithmani`,
    `DTSTAMP:${formatICSDate(new Date())}`,
    `DTSTART:${formatICSDate(start)}`,
    `DTEND:${formatICSDate(end)}`,
    'SUMMARY:Date with Mani',
    `DESCRIPTION:Activity: ${activity}\\nOutfit Theme: ${outfit}\\nFlowers Brought: ${flower || 'A warm smile'}`,
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'Date-with-Mani.ics';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
```

### 6.2 Email Notification via Cloudflare Pages Function
Because static sites cannot safely hide email API keys in browser JavaScript, Cloudflare Pages automatically turns any file inside `/functions/api/book.js` into a serverless edge endpoint.

**Flow:**
1. Visitor submits the form $\rightarrow$ `POST /api/book` with JSON payload (`visitorName`, `visitorContact`, `date`, `time`, `activity`, `outfit`, `flower`).
2. `functions/api/book.js` validates the payload and calls the **Resend API** (free tier: 3,000 emails/month) using `env.RESEND_API_KEY` and `env.MANI_EMAIL` stored securely in Cloudflare Dashboard Environment Variables.
3. You receive an instant email titled: **`New Date Request from [Visitor Name]! 🌻`** containing all their selected details.

```javascript
// functions/api/book.js (Cloudflare Pages Function)
export async function onRequestPost(context) {
  try {
    const data = await context.request.json();
    const { visitorName, visitorContact, date, time, activity, outfit, flower } = data;

    if (!visitorName || !date || !time || !activity) {
      return new Response(JSON.stringify({ error: 'Missing required fields' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const emailRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${context.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: 'Park Bench Bot <onboarding@resend.dev>',
        to: [context.env.MANI_EMAIL],
        subject: `🌻 Date with Mani Request from ${visitorName}!`,
        html: `
          <h2>Someone sat on your park bench and asked you out!</h2>
          <p><strong>From:</strong> ${visitorName} (${visitorContact || 'No contact provided'})</p>
          <p><strong>Date & Time:</strong> ${date} at ${time}</p>
          <p><strong>Date Idea:</strong> ${activity}</p>
          <p><strong>Outfit Theme:</strong> ${outfit || 'Surprise'}</p>
          <p><strong>Flowers Gifted:</strong> ${flower || 'None'}</p>
        `
      })
    });

    if (!emailRes.ok) {
      throw new Error('Failed to send notification email');
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
```

---

## 7. Web Audio API Sound Design (`audio.js`)
All sound effects are generated procedurally in-browser with zero external `.mp3` dependencies (preventing 404s and keeping page load instantaneous):
* **Dialogue Blips:** Short, pitched square/triangle wave bursts (`420Hz–580Hz`, 35ms each) triggered per character as Mani speaks.
* **Flower Sparkle Chime:** Ascending pentatonic triad (`C5 -> E5 -> G5 -> B5 -> D6`) with soft exponential decay.
* **Ambient Park Interactions:** Filtered pink-noise water splash at the pond, dual-oscillator frequency sweep for bird chirps, and soft percussive thuds for footsteps.
* **Mute Toggle:** A corner sound button (`🔊 / 🔇`) that initializes/resumes `AudioContext` on the user's first tap or keypress (respecting browser autoplay policies).

---

## 8. Cloudflare Deployment Checklist
1. **Push Code to GitHub:** Create a repository with `public/` and `functions/` folders.
2. **Connect to Cloudflare Pages:**
   * Log in to **Cloudflare Dashboard** $\rightarrow$ **Workers & Pages** $\rightarrow$ **Create** $\rightarrow$ **Pages** $\rightarrow$ **Connect to Git**.
   * Set **Build output directory** to `public` (no build command needed if using vanilla HTML/JS/CSS, or `npm run build` / `dist` if using Vite).
3. **Configure Environment Variables:**
   * Go to **Settings** $\rightarrow$ **Environment Variables** in your Cloudflare Pages project.
   * Add `RESEND_API_KEY` (from a free Resend account) and `MANI_EMAIL` (your email address).
4. **Deploy & Share:** Cloudflare provides an instant `*.pages.dev` URL (or attach your custom domain) ready to share!