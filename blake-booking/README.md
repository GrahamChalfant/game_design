# Blake Chalfant: booking page

A "Book a Session" page for [blakechalfant.com](https://www.blakechalfant.com) (Squarespace),
plus the setup guide for the scheduling behind it.

| File | What it is |
|---|---|
| [`index.html`](index.html) | The booking page, styled to match the site. Open it in a browser to preview. The section between `COPY FROM HERE` and `COPY TO HERE` can be pasted into a Squarespace Code block. |
| [`SETUP.md`](SETUP.md) | Step-by-step setup: Google Calendar, Cal.com, availability, the two sessions, Squarespace. |

## The approach

No custom booking system to maintain. The pieces:

- **Squarespace**: the `/book` page explaining the two options, with a button for each.
- **[Cal.com](https://cal.com)** (free plan): handles times, time zones, approvals,
  recurring bookings, reminder emails, video links, and later payment via Stripe.
- **Google Calendar**: a dedicated `Coaching` calendar that bookings land on.

| Need | How it's covered |
|---|---|
| 20-min intro call (free) and 60-min session (price TBD) | Two Cal.com event types |
| Blake confirms every booking | "Requires confirmation" on both event types |
| Recurring sessions | Recurring event on the coaching session: client picks weekly, up to a max Blake sets |
| Blake sets his days and hours | Weekly availability schedule (e.g. Wed/Thu 10–4) plus date overrides |
| Blake blocks off time, one-off or recurring | Any event on his Google calendar marks the time as busy |

Why not Calendly or Google's appointment schedules: neither has a real "approve before
it's booked" step, and recurring bookings are limited. Why not Squarespace Scheduling
(Acuity): it costs extra and doesn't fit the approval flow as well.

## Preview locally

```bash
cd blake-booking
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Placeholders to replace
- Cal.com links: `cal.com/blakechalfant/intro-call` and `cal.com/blakechalfant/coaching-session`
- `$TBD` session price
- Cancellation notice ("24 hours")
