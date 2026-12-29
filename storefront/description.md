# Shor — Check the noise without waking the ad farm

Most sound meter apps make you sit through a banner ad, dismiss a pro-upgrade popup, and wonder why a decibel checker wants internet access and an account. **Shor** opens straight to a calm, honest radial gauge, taps your mic only while you're measuring, and keeps every byte of audio inside your device's memory.

---

### Why It Hits Different

Tap **Start Measuring** and the 270° dial comes alive immediately—no splash screen, no login wall, no "rate us" ambush. Sound is filtered through a lightweight IEC A-weighting cascade with fast-attack, slow-release smoothing, so sudden claps or mixer spikes register right away without turning the readout into jittery slot-machine numbers.

As the room shifts, the entire gauge, live status dot, and scrolling 60-bar sparkline quietly shift through four human-readable zones: **Quiet** (emerald), **Moderate** (steel blue), **Loud** (warm amber), and **Harmful** (coral red). Cross your chosen alert threshold and the card border pulses red with a subtle vibration buzz—you notice it from across the desk without staring at the screen.

---

### What's Inside

- **Instant dBA gauge with plain-English context:** Shows live estimated dBA alongside real-world anchors—*"Quiet room / Library"*, *"Normal conversation"*, *"Heavy traffic / Mixer"*, or *"Very loud / Harmful"*—plus short guidance tips so numbers actually mean something.
- **Live MIN / AVG / PEAK session tracking:** Settles disputes and tracks room drift over time with rock-steady `tabular-nums` alignment that never shifts left and right as digits change.
- **Scrolling 60-bar history sparkline:** Faint reference lines at 45, 70, and 85 dBA let you watch a quiet room spike and settle at a glance.
- **Hidden live FFT spectrum mode:** Flip one switch in Settings (*"Show live frequency spectrum"*) to swap the sparkline for a crisp 48-bar live frequency visualizer.
- **One-tap English & Hindi (हिंदी) UI:** Built with Devanagari font support (`Noto Sans Devanagari`) so every label, zone tip, and snapshot placeholder feels native in both languages.
- **Light & Dark themes that match the room:** Switch between crisp daylight paper (`#F6F7FB`) and quiet obsidian dark (`#0E1015`)—complete with dynamic browser theme-color syncing.
- **Saved Snapshots stored locally:** Freeze a session's average, minimum, peak, and zone with a custom label like *"Ceiling fan (speed 3)"* or *"Evening balcony traffic"*. Holds up to 100 entries on-device with one-tap delete or clear-all.
- **Mic calibration offset (`-20` to `+20 dB`):** Phone mics vary wildly by model. Shor admits it up front and gives you a manual slider to align against a quiet room (~30 dB) or reference meter.
- **Custom visual & haptic alerts (`50` to `100 dBA`):** Pick your personal cutoff; when crossed while listening, Shor pulses the frame red and sends a debounced vibration nudge every 3 seconds.

#### Little Details You'll Notice

- **Raw microphone pipeline:** Explicitly disables `echoCancellation`, `noiseSuppression`, and `autoGainControl` so your browser doesn't quietly "clean up" the very noise you're trying to measure.
- **Automatic Screen Wake Lock:** Keeps your phone screen awake while you're actively measuring and releases the lock the moment you pause or switch tabs.
- **Safe hardware release:** Hide the tab or lock your phone and Shor automatically pauses the measurement, disconnects the `AudioContext`, and releases your microphone track.
- **Bilingual care & honest disclaimers:** Even the Settings and About sheets tell you clearly when vibration isn't supported on a browser and why phone mics aren't lab-calibrated SPL hardware.

---

> **Zero-Friction Trust Bar**
>
> - **100% client-side audio:** Sound is analyzed live in memory and never recorded, saved, or uploaded anywhere.
> - **Offline-first PWA:** Precached assets run smoothly even with airplane mode on after your first visit.
> - **No account, no ads, no trackers:** Zero analytics scripts, zero login walls, zero popups.
> - **Local data ownership:** Settings and up to 100 snapshots live strictly in your browser's `localStorage`.
> - **Open-source (FOSS):** Inspect every line on [GitHub](https://github.com/bp-atelier/shor). Built by BP Atelier.

---

### Made For Moments Like This

- **The "is my fan actually getting louder?" test:** Save a snapshot at speed 1, speed 3, and speed 5. Compare the real numbers in your history list instead of guessing.
- **Checking a noisy balcony or street-facing flat before signing the lease:** Stand by the open window for ten seconds during rush hour, save *"Balcony 6 PM"*, and you have receipts you can actually remember later.
- **Parents, teachers, and shared-flat roommates:** Switch on Hindi or English, set the alert threshold to 80 dBA, and let the subtle red border pulse do the gentle *"hey, maybe turn it down a notch"* work for you.

---

### Screenshot Walkthrough

![Shor live light-mode gauge measuring normal conversation at 46 dBA with color-coded sparkline](./screenshots/01-hero.png)
*Open it, tap once, and get a calm, readable room check with live MIN/AVG/PEAK stats and a scrolling history bar.*

![Shor crossing the 80 dBA alert threshold with red border pulse and harmful zone warning](./screenshots/02-core-flow.png)
*Cross your alert limit and the gauge, tip, and pulsing red frame warn you immediately—plus a gentle vibration nudge on supported phones.*

![Shor running in Hindi mode with the live 48-bar FFT frequency spectrum enabled](./screenshots/03-standout-feature.png)
*Flip to Hindi (हिंदी) in one tap and swap the sparkline for a live 48-bar frequency spectrum visualizer.*

![Shor Dark Mode displaying the Settings modal with calibration offset, alerts, haptics, and spectrum toggles](./screenshots/04-theme-or-customization.png)
*Dial in mic calibration (`-20` to `+20 dB`), set your alert ceiling, or toggle haptics and Pro spectrum view in quiet Dark Mode.*

![Shor Saved Snapshots history list displaying labeled kitchen mixer, balcony traffic, ceiling fan, and bedroom readings](./screenshots/05-payoff.png)
*Save labeled moments directly on your device—color-coded by zone with timestamps, MIN/PEAK context, and zero cloud sync.*
