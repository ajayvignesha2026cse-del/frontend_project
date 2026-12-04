(() => {
  'use strict';

  const slugify = (text) =>
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || `item-${Date.now()}`;

  const initAdmin = () => {
    const store = window.BMSStore;
    const session = store.getAuthSession();

    if (!session || session.role !== 'admin') {
      window.location.href = 'index.html?notice=admin-required';
      return;
    }

    const navPill = document.getElementById('nav-admin-pill');
    const navName = document.getElementById('nav-admin-name');
    const signOutBtn = document.getElementById('sign-out-btn');
    const resetDemoBtn = document.getElementById('reset-demo-btn');

    if (navPill && navName) {
      navName.textContent = session.name;
      navPill.hidden = false;
    }
    if (signOutBtn) {
      signOutBtn.addEventListener('click', () => {
        store.clearAuthSession();
        window.location.href = 'index.html?notice=signed-out';
      });
    }

    const kpiBookings = document.getElementById('kpi-bookings');
    const kpiSeats = document.getElementById('kpi-seats');
    const kpiRevenue = document.getElementById('kpi-revenue');
    const kpiCatalog = document.getElementById('kpi-catalog');

    const eventCategorySelect = document.getElementById('event-category');
    const venueCategorySelect = document.getElementById('venue-category');

    const eventForm = document.getElementById('add-event-form');
    const eventStatusEl = document.getElementById('event-form-status');
    const eventsListEl = document.getElementById('admin-events-list');

    const venueForm = document.getElementById('add-venue-form');
    const venueStatusEl = document.getElementById('venue-form-status');
    const venuesListEl = document.getElementById('admin-venues-list');

    const bookingsEmptyEl = document.getElementById('admin-bookings-empty');
    const bookingsWrapEl = document.getElementById('admin-bookings-wrap');
    const bookingsBodyEl = document.getElementById('admin-bookings-body');

    // Populate category dropdowns
    const categories = store.getAllCategories();
    [eventCategorySelect, venueCategorySelect].forEach((sel) => {
      if (!sel) return;
      categories.forEach((cat) => {
        const opt = document.createElement('option');
        opt.value = cat.id;
        opt.textContent = cat.name;
        sel.appendChild(opt);
      });
    });

    const renderAll = () => {
      const events = store.getAllEvents();
      const venues = store.getAllVenues();
      const bookings = store.getAllBookings();

      const totalSeats = bookings.reduce((sum, b) => sum + Number(b.quantity || 0), 0);
      const totalRevenue = bookings.reduce(
        (sum, b) => sum + Number(b.priceBreakdown?.grandTotal || 0),
        0
      );

      if (kpiBookings) kpiBookings.textContent = String(bookings.length);
      if (kpiSeats) kpiSeats.textContent = String(totalSeats);
      if (kpiRevenue) kpiRevenue.textContent = store.formatCurrency(totalRevenue);
      if (kpiCatalog) kpiCatalog.textContent = `${events.length} / ${venues.length}`;

      // Render Events
      if (eventsListEl) {
        const frag = document.createDocumentFragment();
        events.forEach((item) => {
          const catMeta = store.getCategoryMeta(item.categoryId);
          const sameCatCount = events.filter((e) => e.categoryId === item.categoryId).length;

          const row = document.createElement('div');
          row.className = 'admin-item';

          const info = document.createElement('div');
          info.innerHTML = `
            <p class="admin-item__title">${item.title}</p>
            <p class="admin-item__meta">[${catMeta.shortName}] &bull; ${item.subType} &bull; ${item.filterLabel} &bull; ${store.formatUnitPrice(item.price)}</p>
          `;

          const delBtn = document.createElement('button');
          delBtn.type = 'button';
          delBtn.className = 'btn btn--danger btn--sm';
          delBtn.textContent = 'Remove';
          delBtn.disabled = sameCatCount <= 1;
          delBtn.addEventListener('click', () => {
            const current = store.getAllEvents();
            if (current.filter((e) => e.categoryId === item.categoryId).length <= 1) return;
            store.saveAllEvents(current.filter((e) => e.id !== item.id));
            if (eventStatusEl) eventStatusEl.textContent = `Removed "${item.title}".`;
            renderAll();
          });

          row.append(info, delBtn);
          frag.appendChild(row);
        });
        eventsListEl.replaceChildren(frag);
      }

      // Render Venues
      if (venuesListEl) {
        const frag = document.createDocumentFragment();
        venues.forEach((venue) => {
          const catMeta = store.getCategoryMeta(venue.categoryId);
          const sameCatCount = venues.filter((v) => v.categoryId === venue.categoryId).length;

          const row = document.createElement('div');
          row.className = 'admin-item';

          const info = document.createElement('div');
          info.innerHTML = `
            <p class="admin-item__title">${venue.name}</p>
            <p class="admin-item__meta">[${catMeta.shortName}] &bull; ${venue.location} &bull; ${venue.screenType}</p>
          `;

          const delBtn = document.createElement('button');
          delBtn.type = 'button';
          delBtn.className = 'btn btn--danger btn--sm';
          delBtn.textContent = 'Remove';
          delBtn.disabled = sameCatCount <= 1;
          delBtn.addEventListener('click', () => {
            const current = store.getAllVenues();
            if (current.filter((v) => v.categoryId === venue.categoryId).length <= 1) return;
            store.saveAllVenues(current.filter((v) => v.id !== venue.id));
            if (venueStatusEl) venueStatusEl.textContent = `Removed "${venue.name}".`;
            renderAll();
          });

          row.append(info, delBtn);
          frag.appendChild(row);
        });
        venuesListEl.replaceChildren(frag);
      }

      // Render Bookings Table
      if (bookingsEmptyEl && bookingsWrapEl && bookingsBodyEl) {
        if (bookings.length === 0) {
          bookingsEmptyEl.hidden = false;
          bookingsWrapEl.hidden = true;
          bookingsBodyEl.replaceChildren();
        } else {
          bookingsEmptyEl.hidden = true;
          bookingsWrapEl.hidden = false;

          const frag = document.createDocumentFragment();
          bookings.forEach((booking) => {
            const tr = document.createElement('tr');

            const tdId = document.createElement('td');
            tdId.className = 'bookings-table__id';
            tdId.textContent = booking.bookingId;

            const tdName = document.createElement('td');
            tdName.textContent = booking.name;

            const tdCat = document.createElement('td');
            tdCat.textContent = booking.categoryName || 'Event';

            const tdEvent = document.createElement('td');
            tdEvent.textContent = booking.eventTitle || '-';

            const tdVenue = document.createElement('td');
            tdVenue.textContent = `${booking.venueName || '-'} (${booking.showtime || '-'})`;

            const tdSeats = document.createElement('td');
            tdSeats.textContent = (booking.seats || []).join(', ');

            const tdTotal = document.createElement('td');
            tdTotal.textContent = store.formatCurrency(booking.priceBreakdown?.grandTotal || 0);

            const tdAction = document.createElement('td');
            const cancelBtn = document.createElement('button');
            cancelBtn.type = 'button';
            cancelBtn.className = 'btn btn--danger btn--sm';
            cancelBtn.textContent = 'Cancel';
            cancelBtn.addEventListener('click', () => {
              store.removeBooking(booking.bookingId);
              renderAll();
            });
            tdAction.appendChild(cancelBtn);

            tr.append(tdId, tdName, tdCat, tdEvent, tdVenue, tdSeats, tdTotal, tdAction);
            frag.appendChild(tr);
          });

          bookingsBodyEl.replaceChildren(frag);
        }
      }
    };

    if (eventForm) {
      eventForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const categoryId = eventCategorySelect.value;
        const title = document.getElementById('event-title').value.trim();
        const subType = document.getElementById('event-subtype').value.trim();
        const filterLabel = document.getElementById('event-filter').value.trim();
        const duration = document.getElementById('event-duration').value.trim();
        const price = Number(document.getElementById('event-price').value);

        if (!categoryId || !title || !subType || !filterLabel || !duration || !Number.isFinite(price) || price < 100) {
          if (eventStatusEl) {
            eventStatusEl.textContent = 'Fill all event fields (minimum price ₹100).';
          }
          return;
        }

        const catMeta = store.getCategoryMeta(categoryId);
        const events = store.getAllEvents();
        const id = `${slugify(title)}-${Date.now().toString(36).slice(-4)}`;

        events.unshift({
          id,
          categoryId,
          title,
          subType,
          filterLabel,
          duration,
          rating: 'Featured',
          price: Math.round(price),
          tagline: `Newly added ${catMeta.shortName.toLowerCase()} in ${subType}.`,
          badge: 'New',
          theme: catMeta.theme
        });

        store.saveAllEvents(events);
        eventForm.reset();
        eventCategorySelect.value = categoryId;
        document.getElementById('event-price').value = '500';
        if (eventStatusEl) eventStatusEl.textContent = `Added "${title}" to ${catMeta.name}.`;
        renderAll();
      });
    }

    if (venueForm) {
      venueForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const categoryId = venueCategorySelect.value;
        const name = document.getElementById('venue-name').value.trim();
        const location = document.getElementById('venue-location').value.trim();
        const screenType = document.getElementById('venue-screen').value.trim();
        const showtimesRaw = document.getElementById('venue-showtimes').value.trim();

        const showtimes = showtimesRaw
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

        if (!categoryId || !name || !location || !screenType || showtimes.length === 0) {
          if (venueStatusEl) {
            venueStatusEl.textContent = 'Enter venue name, location, stage/hall type, and at least 1 slot.';
          }
          return;
        }

        const catMeta = store.getCategoryMeta(categoryId);
        const venues = store.getAllVenues();
        venues.unshift({
          id: `${slugify(name)}-${Date.now().toString(36).slice(-4)}`,
          categoryId,
          name,
          location,
          screenType,
          amenities: 'Digital QR Entry • Reserved Seating',
          showtimes
        });

        store.saveAllVenues(venues);
        venueForm.reset();
        venueCategorySelect.value = categoryId;
        document.getElementById('venue-showtimes').value =
          '10:30 AM, 02:00 PM, 06:30 PM, 09:45 PM';
        if (venueStatusEl) venueStatusEl.textContent = `Added "${name}" to ${catMeta.name}.`;
        renderAll();
      });
    }

    if (resetDemoBtn) {
      resetDemoBtn.addEventListener('click', () => {
        store.resetAllDemoData();
        if (eventStatusEl) eventStatusEl.textContent = 'Demo catalog & bookings restored.';
        if (venueStatusEl) venueStatusEl.textContent = '';
        renderAll();
      });
    }

    renderAll();
  };

  document.addEventListener('DOMContentLoaded', () => {
    window.BMSStore.initTheme();
    initAdmin();
  });
})();
