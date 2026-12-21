# Setup guide: booking for blakechalfant.com

About an hour, start to finish. You need: Blake's Google account, his Squarespace login,
and (later, once the session price is set) a Stripe account for payments.

How the pieces fit:

```
blakechalfant.com/book  ──button──▶  Cal.com booking page  ──▶  Blake approves by email
   (Squarespace page)                 (picks a time)              │
                                                                  ▼
                                         "Coaching" Google Calendar + confirmation email to client
```

---

## Step 1. Make a "Coaching" calendar in Google Calendar (5 min)

Simplest option: a second calendar inside Blake's **existing** Google account, so there's
one login and it shows up on his phone automatically.

1. Open [calendar.google.com](https://calendar.google.com) on a computer.
2. Left sidebar, **Other calendars → + → Create new calendar**. Name it `Coaching`.
3. Give it its own color so client sessions stand out.

> Prefer a completely separate Gmail (e.g. a business inbox)? That works too: create the
> account, make the `Coaching` calendar there, and share it with his personal account
> (**Settings → Share with specific people → Make changes to events**). It's one more
> login to manage, so only do this if he wants a separate business email anyway.

**Blocking off time:** Blake creates a normal event on his Google calendar (one-off or
repeating, using Google's own "Does not repeat / Weekly / ..." menu). Cal.com treats it as
busy and hides those slots. No extra tool needed.

## Step 2. Create the Cal.com account (10 min)

1. Sign up at [cal.com](https://cal.com) with Blake's Google account. The free individual
   plan covers everything below; check current plans when signing up.
2. Pick a username. `blakechalfant` makes the links `cal.com/blakechalfant/...`.
   If it's taken, choose another and update the two links in `index.html`.
3. Set his **time zone** correctly (Settings → General).
4. **Settings → Calendars → connect Google Calendar**, then:
   - **Add to calendar:** `Coaching`. New bookings land there.
   - **Check for conflicts:** turn on his main calendar *and* `Coaching`, so personal
     plans block booking times.

## Step 3. Set his availability (5 min)

**Availability → New schedule**, name it `Coaching hours`:

- Turn on only the days he coaches, e.g. **Wednesday 10:00–16:00** and **Thursday 10:00–16:00**.
  A day can have several ranges (e.g. 9–12 and 2–5) using the **+** next to it.
- **Date overrides** (same page): mark vacation days unavailable, or add hours on a day he
  doesn't normally work. These are one-off. Recurring changes go in the weekly hours.
- Make this the default schedule.

## Step 4. Create the two event types (15 min)

**Event Types → New**. Create both, then check the settings below on each.

### Intro Call
| Setting | Value |
|---|---|
| Title / URL | `Intro Call` / `intro-call` |
| Duration | 20 minutes |
| Location | Google Meet (or Cal Video, built in) |
| Description | "A free, no-pressure conversation to see if we're a fit." |
| Availability tab | `Coaching hours` |
| Limits tab | Before event: 0 · After event buffer: **10 min** · Minimum notice: **24 hours** · Limit future bookings: **60 days** |
| Advanced tab | **Requires confirmation: ON** |
| Advanced tab, booking questions | Name, email, plus one optional question: "What would you like to focus on?" |

### Coaching Session
| Setting | Value |
|---|---|
| Title / URL | `Coaching Session` / `coaching-session` |
| Duration | 60 minutes |
| Location | Google Meet (or Cal Video) |
| Availability tab | `Coaching hours` |
| Limits tab | After event buffer: **15 min** · Minimum notice: **24 hours** · Optional: limit to N sessions per day |
| Advanced tab | **Requires confirmation: ON** |
| Recurring tab | **Recurring event: ON**, repeats every **1 week**, max **12** occurrences (pick what feels right). The client chooses how many weeks, up to this max. |
| Apps tab (later) | Once the price is set: install **Stripe**, set the price, and payment is collected when booking. Then change `$TBD` in `index.html` to the real price. |

**How confirming works:** when someone books, Blake gets an email with **Confirm** and
**Reject** buttons (also under **Bookings → Unconfirmed** in the Cal.com app). The client
gets a "request received" email, then a confirmation with the video link once he approves.
Unconfirmed requests still hold the slot so nobody else grabs it.

**Test it:** book each type yourself with a different email, including a 3-week recurring
coaching session. Confirm them, and check they land on the `Coaching` calendar with a Meet
link. Then cancel the tests.

## Step 5. Add the page to Squarespace (15 min)

1. **Pages → +** under the main navigation → **Blank page**. Title `Book`, URL slug `/book`.
2. Build the content. Two ways:

   **A. Squarespace's own blocks (recommended).** Add Text and Button blocks, using the
   wording from `index.html`. The page then automatically uses the site's fonts and colors,
   and Blake can edit it like any other page. Point the two buttons at the Cal.com links
   (set them to open in a new tab).

   **B. Paste the designed page.** Add a **Code** block, then paste everything between
   `COPY FROM HERE` and `COPY TO HERE` in `index.html`. Code blocks need a paid Squarespace
   plan that allows custom code. Check his plan if the option is missing.

3. Point the existing **Learn more / Work with me** buttons on the home page at `/book`.
4. Optional: in Cal.com, **Event type → ⋯ → Embed** gives Squarespace code that opens the
   calendar *inside* the page instead of a new tab. Nice to have; the plain link works fine.

## Step 6. Day-to-day for Blake

- **New request:** tap Confirm or Reject in the email.
- **Time off:** add a busy event to his Google calendar, or add a date override in Cal.com.
- **Changing regular hours:** edit `Coaching hours` in Cal.com.
- **Price change:** update it in the Coaching Session event (Apps → Stripe) and on the page.
- **Phone:** the Cal.com mobile app shows requests and bookings.

---

### Before going live, decide
- [ ] Session price, and whether payment is taken at booking
- [ ] Cancellation policy (the page currently says "at least 24 hours' notice")
- [ ] Max number of weeks in a recurring series
- [ ] Video tool: Google Meet, Zoom, or Cal Video
- [ ] Whether the intro call should also need his approval (currently yes, as requested)
