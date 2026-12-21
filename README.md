# OSK Meeting Rooms

Meeting room booking for Level 13, Plaza OSK. Prototype: sample rooms, people and bookings. No real bookings, emails or payments.

## Open it

- Visitor page: open `site/index.html`
- Staff and admin: open `site/internal/index.html` and pick a sample account

There is no build step. Changes are kept in the browser for the day, so a visitor booking shows up in the admin console when both are open in the same browser. "Reset sample bookings" on the sign-in page clears them.

## Where things are

| Path | What it holds |
|---|---|
| `site/assets/core.js` | Rooms, opening rules, sample calendar, saved changes |
| `site/assets/plan.js` | 3D floor plan |
| `site/assets/app.js` | Pages used by both: home, availability board, my bookings |
| `site/assets/booking.js` | Visitor booking and payment |
| `site/internal/login.js` | Demo sign-in |
| `site/internal/app/` | Staff booking, admin console, sample people |

Rooms, floor plan and calendar exist once, in `site/assets`, and both entrances load them.

**Rule:** everyone can read `site/index.html` and `site/assets/`, so nothing about staff, admin or approvals goes there, comments included. This check should print nothing:

```
grep -rniE "staff|admin|internal|approv|login|osk\.com\.my" site/index.html site/assets
```

## Deploy

Point the web root at `site/`, not at the repository. Then `/` is the visitor page and `/internal` the staff entrance. `/internal` must redirect to `/internal/` (the default in IIS, nginx and Apache).

Do not list `/internal` in `robots.txt` or a sitemap: that would announce it.

## Before go-live

1. **Real sign-in.** The demo sign-in checks nothing. Replace `site/internal/login.js` with the company sign-in (SSO).
2. **Protect it on the server.** The server must refuse `/internal/app/` to anyone not signed in. Until then, anyone who knows the address can download those files. Limiting `/internal` to the office network or VPN also hides the sign-in page.
3. **Shared bookings.** Replace `Store` in `core.js` with a booking API. It must check permissions itself, and send visitors only room, time and status, never names or meeting titles.
