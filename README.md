# Creators — creator booking platform (frontend assignment)

A frontend build of the creator registration/login flow and the creator
dashboard (bookings + availability), matching the supplied Figma (45 desktop
frames: creator registration/login + bookings).

**Live demo:** https://vineetpathar.github.io/purplemerit-assignment/

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
```

Stack: Next.js (App Router) + TypeScript + Tailwind CSS. No backend — auth,
OTP, uploads, bookings and refunds are simulated in the browser; profile and
availability state are kept in localStorage.

## Demo credentials

- **Existing account:** `aanya@creators.app` / `password123`
- **New account:** enter any other valid email and set a password
- **Phone login:** any Indian mobile number; any 6-digit OTP works
  (`000000` deliberately shows the wrong-code error)

The in-app "Demo guide" (top right of every auth screen) lists all of this
plus how to trigger each error state.

## What's built

- Landing page (dummy marketing page with creator cards)
- Identifier-first entry with email/phone toggle
  - existing email → password screen (wrong-password error, escalating hint)
  - new email → create password (strength meter, weak-password error)
  - phone → 6-box OTP entry (paste support, resend timer, wrong-OTP error)
  - invalid email / invalid phone errors
- Forgot password → check-your-inbox → reset password
- Profile completion: photo upload with crop modal (zoom + reposition),
  first/last name, username with live `creators.app/<username>` preview and
  suggestion pills when a username is taken
  - photo-required, photo-too-large (>5 MB), and crop-upload-failed
    (2–5 MB photo fails once, retry succeeds) error states
- Website preview/customize: browser-style live preview, color swatches
  (Purple/Charcoal/Orange/Red), font picker (Geist/Figtree/DM Sans/Urbanist),
  benefits checklist, "Complete Building the Website" / "Skip to Dashboard"
- Dashboard after publishing (sidebar, live link, overview stat cards)
- Bookings: stat cards, Brands/Fans toggle, needs-response list with amber
  respond-by pills, upcoming calls, next-call rail and AI assistant card
  - request detail drawer; accept moves a request to upcoming
  - decline modal (reasons, optional message, full-refund note) with a
    declined + refund toast that has Undo
  - live call (Join now) and 10-minute join-window states, seeded relative
    to the current time so they're always visible; bell notifications plus
    toasts for the 10-minute reminder and the live call
  - first-time setup state (checklist + empty bookings) via the
    "Preview the first-time setup state" link under the lists
- Availability: weekly hours editor (day toggles, add/remove ranges, time
  dropdowns that label already-used times "in use", overlap validation),
  copy-hours popover (days that already match are marked and disabled),
  add-unavailable-days modal (calendar range picker that warns when a booked
  call falls inside the range), saving/saved toast, and unsaved-changes
  guards when switching tabs or leaving the page; saved hours persist in
  localStorage
- Pricing / Settings are simple placeholder panels (no Figma frame)
- Shared components: buttons, inputs, cards, pills, modal, drawer, toasts

## Design decisions

The Figma mixes identities across frames (Karina Dang in the sidebar,
`creator.link/aisha`, Maya Chen in the preview). I used **one consistent
identity everywhere — Aanya Kapoor, `creators.app/aanya`** — so the flow reads
as one product. The auth steps follow the frames' layout: a white centered
card over a blurred dummy landing page, the entered email/phone carried as a
pill with an Edit action, black primary buttons through login, and purple
only from profile completion onwards.

## Mocked / not in the Figma

- Google / Apple sign-in buttons are visual only
- No real email, SMS, payments or public booking checkout
- Pricing and Settings tabs have no frame in the Figma, so they're
  placeholder panels
- Booking data is seeded sample data (one identity, Aanya Kapoor) and the
  video call room, refunds and notifications are simulated in the browser
- The Bookings layout uses the C1 variant (stat cards + Next call + AI card)
  with the Brands/Fans toggle from the other variant added on top, since the
  Figma shows both iterations
