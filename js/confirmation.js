(() => {
  'use strict';

  const buildQrSvg = (seedText) => {
    const size = 21;
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${size} ${size}`);
    svg.setAttribute('aria-hidden', 'true');

    const isFinderCell = (r, c, top, left) => {
      const dr = r - top;
      const dc = c - left;
      if (dr < 0 || dr > 6 || dc < 0 || dc > 6) return null;
      if (dr === 0 || dr === 6 || dc === 0 || dc === 6) return true;
      if (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4) return true;
      return false;
    };

    const isQuietZoneAroundFinder = (r, c) =>
      (r < 8 && c < 8) || (r < 8 && c >= size - 8) || (r >= size - 8 && c < 8);

    let hash = 2166136261;
    for (let i = 0; i < seedText.length; i += 1) {
      hash ^= seedText.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    const nextBit = () => {
      hash ^= hash << 13;
      hash ^= hash >>> 17;
      hash ^= hash << 5;
      return (hash >>> 0) % 2 === 0;
    };

    const bg = document.createElementNS(svgNS, 'rect');
    bg.setAttribute('width', String(size));
    bg.setAttribute('height', String(size));
    bg.setAttribute('fill', '#ffffff');
    svg.appendChild(bg);

    for (let row = 0; row < size; row += 1) {
      for (let col = 0; col < size; col += 1) {
        let filled = false;
        const topLeft = isFinderCell(row, col, 0, 0);
        const topRight = isFinderCell(row, col, 0, size - 7);
        const bottomLeft = isFinderCell(row, col, size - 7, 0);

        if (topLeft !== null) filled = topLeft;
        else if (topRight !== null) filled = topRight;
        else if (bottomLeft !== null) filled = bottomLeft;
        else if (isQuietZoneAroundFinder(row, col)) filled = false;
        else if (row === 6 || col === 6) filled = (row + col) % 2 === 0;
        else filled = nextBit();

        if (filled) {
          const cell = document.createElementNS(svgNS, 'rect');
          cell.setAttribute('x', String(col));
          cell.setAttribute('y', String(row));
          cell.setAttribute('width', '1');
          cell.setAttribute('height', '1');
          cell.setAttribute('fill', '#0f172a');
          svg.appendChild(cell);
        }
      }
    }

    return svg;
  };

  const showEmptyAndRedirect = (store) => {
    const emptyState = document.getElementById('empty-state');
    const messageEl = document.getElementById('empty-state-message');
    const returnLink = document.getElementById('empty-return-link');
    const session = store.getAuthSession();
    const targetUrl = session ? 'categories.html' : 'index.html?notice=sign-in-required';

    if (returnLink) returnLink.href = targetUrl;
    if (emptyState) emptyState.hidden = false;

    let secondsLeft = 3;
    const updateMsg = () => {
      if (messageEl) {
        messageEl.textContent = `We couldn't find any ticket details in this session. Redirecting in ${secondsLeft}s...`;
      }
    };

    updateMsg();

    const timer = window.setInterval(() => {
      secondsLeft -= 1;
      if (secondsLeft <= 0) {
        window.clearInterval(timer);
        window.location.href = targetUrl;
      } else {
        updateMsg();
      }
    }, 1000);
  };

  const renderTicket = (store, booking) => {
    const statusSection = document.getElementById('confirmation-status');
    const ticketCard = document.getElementById('ticket-card');
    const actionsBar = document.getElementById('confirmation-actions');

    const brandLabelEl = document.getElementById('ticket-brand-label');
    const tagEl = document.getElementById('ticket-tag');
    const iconEl = document.getElementById('ticket-category-icon');
    const eventTitleEl = document.getElementById('ticket-event-title');
    const bookingIdEl = document.getElementById('ticket-booking-id');
    const attendeeEl = document.getElementById('ticket-attendee-name');
    const venueLabelEl = document.getElementById('ticket-venue-label');
    const venueNameEl = document.getElementById('ticket-venue-name');
    const slotLabelEl = document.getElementById('ticket-slot-label');
    const showtimeEl = document.getElementById('ticket-showtime');
    const seatsEl = document.getElementById('ticket-seats');
    const qtyEl = document.getElementById('ticket-quantity');
    const dateTimeEl = document.getElementById('ticket-date-time');
    const subtotalLabelEl = document.getElementById('ticket-subtotal-label');
    const subtotalValueEl = document.getElementById('ticket-subtotal-value');
    const serviceFeeEl = document.getElementById('ticket-service-fee');
    const gstEl = document.getElementById('ticket-gst');
    const grandTotalEl = document.getElementById('ticket-grand-total');
    const qrContainer = document.getElementById('ticket-qr');
    const stubIdEl = document.getElementById('ticket-stub-id');
    const printBtn = document.getElementById('print-ticket-btn');

    const qty = Number(booking.quantity || (booking.seats ? booking.seats.length : 1));
    const { priceBreakdown } = booking;

    if (brandLabelEl) {
      brandLabelEl.textContent = `BookMyShowcase • ${booking.categoryName || 'Event'} Pass`;
    }
    if (tagEl) tagEl.textContent = booking.screenType || 'Confirmed';
    if (iconEl && booking.categoryIcon) iconEl.src = booking.categoryIcon;
    if (eventTitleEl) eventTitleEl.textContent = booking.eventTitle || 'Booked Event';
    if (bookingIdEl) bookingIdEl.textContent = booking.bookingId;
    if (attendeeEl) attendeeEl.textContent = booking.name;
    if (venueLabelEl) venueLabelEl.textContent = booking.venueSingular || 'Venue';
    if (venueNameEl) venueNameEl.textContent = booking.venueName || '-';
    if (slotLabelEl) slotLabelEl.textContent = booking.slotLabel || 'Timing';
    if (showtimeEl) showtimeEl.textContent = booking.showtime || '-';
    if (seatsEl) seatsEl.textContent = (booking.seats || []).join(', ') || '-';
    if (qtyEl) qtyEl.textContent = `${qty} ${qty === 1 ? 'Seat' : 'Seats'}`;
    if (dateTimeEl) dateTimeEl.textContent = booking.bookedAtDisplay || booking.bookedAtIso;

    if (subtotalLabelEl) {
      subtotalLabelEl.textContent = `Seats Subtotal (${qty} ${qty === 1 ? 'seat' : 'seats'})`;
    }
    if (subtotalValueEl) subtotalValueEl.textContent = store.formatCurrency(priceBreakdown.subtotal);
    if (serviceFeeEl) serviceFeeEl.textContent = store.formatCurrency(priceBreakdown.serviceFee);
    if (gstEl) gstEl.textContent = store.formatCurrency(priceBreakdown.gst);
    if (grandTotalEl) grandTotalEl.textContent = store.formatCurrency(priceBreakdown.grandTotal);

    if (qrContainer) {
      qrContainer.replaceChildren(buildQrSvg(`${booking.bookingId}|${(booking.seats || []).join(',')}`));
      qrContainer.setAttribute('aria-label', `QR code for booking ${booking.bookingId}`);
    }

    if (stubIdEl) {
      stubIdEl.textContent = `${booking.bookingId} • ${(booking.seats || []).join(', ')}`;
    }

    if (printBtn) {
      printBtn.addEventListener('click', () => {
        window.print();
      });
    }

    if (statusSection) statusSection.hidden = false;
    if (ticketCard) ticketCard.hidden = false;
    if (actionsBar) actionsBar.hidden = false;
  };

  document.addEventListener('DOMContentLoaded', () => {
    const store = window.BMSStore;
    store.initTheme();

    const signOutBtn = document.getElementById('sign-out-btn');
    if (signOutBtn) {
      signOutBtn.addEventListener('click', () => {
        store.clearAuthSession();
        window.location.href = 'index.html?notice=signed-out';
      });
    }

    const booking = store.getLastBooking();
    if (!booking || !booking.bookingId || !booking.priceBreakdown) {
      showEmptyAndRedirect(store);
      return;
    }

    renderTicket(store, booking);
  });
})();
