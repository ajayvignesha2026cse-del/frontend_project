# BookMyShowcase

A multi-page event ticket booking web application built with semantic **HTML5**, modern **CSS3**, and **Vanilla ES6+ JavaScript**—zero frameworks and zero build steps required.

## Features

- **Role-Based Sign-In Portal (`index.html`)**: Separate **User Sign In** and **Admin Sign In** tabs with inline validation, demo quick-fill credentials, and session routing.
- **Event Categories Hub (`categories.html`)**: Dedicated cards for **Movies**, **Live Concerts**, **Stand-Up Comedy**, **Tech Conferences**, **Sports Matches**, and **Theatre Plays**. Clicking any category opens its dedicated booking page (`booking.html?category=<id>`).
- **Category-Aware Booking Flow (`booking.html`)**:
  - **Step 1**: Browse events/shows with category filters.
  - **Step 2**: Choose category-appropriate venues (theatres, concert arenas, comedy clubs, convention centers, stadiums, playhouses) and timings.
  - **Step 3**: Interactive 60-seat map (`A1`–`F10`) with category-specific Standard & VIP tiers and persistent locked seats.
  - **Step 4**: Live order summary with 5% service fee, 18% GST, and Grand Total.
- **Printable E-Ticket Confirmation (`confirmation.html`)**: Animated checkmark, event/venue/seat details, deterministic QR-code SVG pass, and `@media print` styling.
- **Admin Dashboard (`admin.html`)**: Live KPIs, add/remove events and venues across all 6 categories, view/cancel bookings, and reset demo data.
- **Dark & Light Mode**: Theme toggle persisted in `localStorage` with `prefers-color-scheme` and `prefers-reduced-motion` support.

## Demo Credentials

- **User**: `user@bookmyshowcase.com` / `User@123` *(or any valid email + 6+ char password)*
- **Admin**: `admin@bookmyshowcase.com` / `Admin@123`

## How to Run Locally

Open `index.html` directly in your browser:
```powershell
Start-Process .\index.html
```
Or serve locally over HTTP:
```powershell
npx serve .
```

## Folder Structure

```text
frontend_project/
├── index.html          # Sign-In portal (User & Admin tabs)
├── categories.html     # Event category hub (6 event categories)
├── booking.html        # Dynamic category booking flow + interactive seat map
├── confirmation.html   # Printable QR e-ticket confirmation page
├── admin.html          # Admin portal for all categories, venues & bookings
├── css/
│   ├── style.css
│   ├── auth.css
│   ├── categories.css
│   ├── booking.css
│   ├── confirmation.css
│   └── admin.css
├── js/
│   ├── store.js
│   ├── auth.js
│   ├── categories.js
│   ├── booking.js
│   ├── confirmation.js
│   └── admin.js
├── assets/
├── README.md
└── .gitignore
```
