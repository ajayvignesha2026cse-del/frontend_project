(() => {
  'use strict';

  const prefersReducedMotion = () =>
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const createNumberAnimator = (formatFn) => {
    const activeFrames = new WeakMap();
    const currentValues = new WeakMap();

    return (element, targetValue) => {
      if (!element) return;
      const startValue = currentValues.has(element) ? currentValues.get(element) : targetValue;

      if (activeFrames.has(element)) {
        cancelAnimationFrame(activeFrames.get(element));
      }

      if (prefersReducedMotion() || startValue === targetValue) {
        currentValues.set(element, targetValue);
        element.textContent = formatFn(targetValue);
        return;
      }

      const duration = 240;
      const startTime = performance.now();

      const step = (now) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const interpolated = startValue + (targetValue - startValue) * eased;

        element.textContent = formatFn(interpolated);

        if (progress < 1) {
          activeFrames.set(element, requestAnimationFrame(step));
        } else {
          currentValues.set(element, targetValue);
          element.textContent = formatFn(targetValue);
          activeFrames.delete(element);
        }
      };

      activeFrames.set(element, requestAnimationFrame(step));
    };
  };

  const initBookingFlow = () => {
    const store = window.BMSStore;
    const session = store.getAuthSession();

    if (!session) {
      window.location.href = 'index.html?notice=sign-in-required';
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const requestedCategory = params.get('category') || 'movie';
    const categoryMeta = store.getCategoryMeta(requestedCategory);
    const categoryId = categoryMeta.id;

    document.title = `${categoryMeta.name} — BookMyShowcase`;

    // Navbar user state
    const navUserPill = document.getElementById('nav-user-pill');
    const navUserName = document.getElementById('nav-user-name');
    const navUserRole = document.getElementById('nav-user-role');
    const navAdminLink = document.getElementById('nav-admin-link');
    const signOutBtn = document.getElementById('sign-out-btn');

    if (navUserPill && navUserName && navUserRole) {
      navUserName.textContent = session.name;
      navUserRole.textContent = session.role === 'admin' ? 'Admin' : 'User';
      navUserPill.hidden = false;
    }
    if (navAdminLink && session.role === 'admin') {
      navAdminLink.hidden = false;
    }
    if (signOutBtn) {
      signOutBtn.addEventListener('click', () => {
        store.clearAuthSession();
        window.location.href = 'index.html?notice=signed-out';
      });
    }

    // Apply category-specific labels across steps and sections
    const navStepEvents = document.getElementById('nav-step-events');
    const navStepVenues = document.getElementById('nav-step-venues');
    const step1Label = document.getElementById('step-1-label');
    const step2Label = document.getElementById('step-2-label');
    const eventsEyebrow = document.getElementById('events-eyebrow');
    const eventsHeading = document.getElementById('events-heading');
    const venuesHeading = document.getElementById('venues-heading');
    const venuesPlaceholder = document.getElementById('venues-placeholder');
    const seatsPlaceholder = document.getElementById('seats-placeholder');
    const stageDirectionLabel = document.getElementById('stage-direction-label');

    if (navStepEvents) navStepEvents.textContent = categoryMeta.name;
    if (navStepVenues) navStepVenues.textContent = `${categoryMeta.venueSingular}s`;
    if (step1Label) step1Label.textContent = `Choose ${categoryMeta.itemSingular}`;
    if (step2Label) step2Label.textContent = `${categoryMeta.venueSingular} & ${categoryMeta.slotLabel}`;
    if (eventsEyebrow) eventsEyebrow.textContent = `Step 1 • ${categoryMeta.name}`;
    if (eventsHeading) eventsHeading.textContent = categoryMeta.itemStepTitle;
    if (venuesHeading) venuesHeading.textContent = categoryMeta.venueStepTitle;
    if (venuesPlaceholder) {
      venuesPlaceholder.textContent = `Select a ${categoryMeta.itemSingular.toLowerCase()} from Step 1 to view available ${categoryMeta.venueSingular.toLowerCase()}s and timings.`;
    }
    if (seatsPlaceholder) {
      seatsPlaceholder.textContent = `Select a ${categoryMeta.venueSingular.toLowerCase()} and ${categoryMeta.slotLabel.toLowerCase()} in Step 2 to pick your seats (up to 10 seats per booking).`;
    }
    if (stageDirectionLabel) {
      stageDirectionLabel.textContent = categoryMeta.stageLabel;
    }

    const events = store.getEventsByCategory(categoryId);
    const venues = store.getVenuesByCategory(categoryId);
    const animateCurrency = createNumberAnimator(store.formatCurrency);

    const state = {
      filterValue: 'All',
      selectedEventId: null,
      selectedVenueId: null,
      selectedSlot: null,
      selectedSeats: []
    };

    const stepEls = [
      document.getElementById('step-1'),
      document.getElementById('step-2'),
      document.getElementById('step-3'),
      document.getElementById('step-4')
    ];

    const filtersContainer = document.getElementById('event-filters');
    const eventsGrid = document.getElementById('events-grid');

    const venuesSection = document.getElementById('venues-section');
    const venuesSubtitle = document.getElementById('venues-subtitle');
    const venuesList = document.getElementById('venues-list');

    const seatsSection = document.getElementById('seats-section');
    const seatsSubtitle = document.getElementById('seats-subtitle');
    const seatsPanel = document.getElementById('seats-panel');
    const seatMapEl = document.getElementById('seat-map');
    const seatFeedbackEl = document.getElementById('seat-feedback');
    const legendClassicEl = document.getElementById('legend-classic-label');
    const legendVipEl = document.getElementById('legend-vip-label');

    const form = document.getElementById('booking-form');
    const nameField = document.getElementById('field-full-name');
    const nameInput = document.getElementById('full-name');
    const nameErrorEl = document.getElementById('full-name-error');
    const selectionTextEl = document.getElementById('checkout-selection-text');
    const seatCountEl = document.getElementById('checkout-seat-count');
    const seatChipsEl = document.getElementById('selected-seats-chips');
    const submitBtn = document.getElementById('submit-btn');

    const summaryBadgeEl = document.getElementById('summary-event-badge');
    const summaryClassicLabelEl = document.getElementById('summary-classic-label');
    const summaryClassicTotalEl = document.getElementById('summary-classic-total');
    const summaryVipLabelEl = document.getElementById('summary-vip-label');
    const summaryVipTotalEl = document.getElementById('summary-vip-total');
    const summaryFeeEl = document.getElementById('summary-service-fee');
    const summaryGstEl = document.getElementById('summary-gst');
    const summaryGrandEl = document.getElementById('summary-grand-total');

    let nameTouched = true;
    if (nameInput) {
      nameInput.value = session.name || '';
    }

    const getSelectedEvent = () => events.find((e) => e.id === state.selectedEventId) || null;
    const getSelectedVenue = () => venues.find((v) => v.id === state.selectedVenueId) || null;

    const validateName = (value) => {
      const trimmed = value.trim();
      if (!trimmed) return { valid: false, message: 'Please enter attendee full name.' };
      if (trimmed.length < store.CONFIG.minNameLength) {
        return {
          valid: false,
          message: `Full name must be at least ${store.CONFIG.minNameLength} characters.`
        };
      }
      return { valid: true, message: '' };
    };

    const scrollIntoViewSmooth = (el) => {
      if (!el) return;
      el.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'start'
      });
    };

    const updateStepIndicators = () => {
      const hasEvent = Boolean(state.selectedEventId);
      const hasVenueSlot = Boolean(state.selectedVenueId && state.selectedSlot);
      const hasSeats = state.selectedSeats.length > 0;

      const flags = [
        { done: hasEvent, active: !hasEvent },
        { done: hasVenueSlot, active: hasEvent && !hasVenueSlot },
        { done: hasSeats, active: hasVenueSlot && !hasSeats },
        { done: false, active: hasSeats }
      ];

      stepEls.forEach((el, idx) => {
        if (!el) return;
        el.classList.remove('flow-step--done', 'flow-step--active');
        if (flags[idx].done) el.classList.add('flow-step--done');
        if (flags[idx].active) el.classList.add('flow-step--active');
      });
    };

    const renderFilters = () => {
      if (!filtersContainer) return;
      const filterOptions = ['All', ...new Set(events.map((e) => e.filterLabel).filter(Boolean))];

      const fragment = document.createDocumentFragment();
      filterOptions.forEach((label) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `filter-pill${state.filterValue === label ? ' filter-pill--active' : ''}`;
        btn.textContent = label;
        btn.addEventListener('click', () => {
          state.filterValue = label;
          renderFilters();
          renderEvents();
        });
        fragment.appendChild(btn);
      });
      filtersContainer.replaceChildren(fragment);
    };

    const renderEvents = () => {
      if (!eventsGrid) return;
      const visible =
        state.filterValue === 'All'
          ? events
          : events.filter((e) => e.filterLabel === state.filterValue);

      if (visible.length === 0) {
        eventsGrid.innerHTML = `<div class="section-placeholder">No ${categoryMeta.name.toLowerCase()} available right now. Check Admin Panel to add some!</div>`;
        return;
      }

      const fragment = document.createDocumentFragment();

      visible.forEach((item) => {
        const isSelected = item.id === state.selectedEventId;
        const card = document.createElement('button');
        card.type = 'button';
        card.className = `movie-card${isSelected ? ' movie-card--selected' : ''}`;
        card.setAttribute('aria-pressed', String(isSelected));
        card.dataset.eventId = item.id;

        card.innerHTML = `
          <div class="movie-card__poster movie-card__poster--${item.theme || categoryMeta.theme}">
            <div class="movie-card__poster-top">
              <span class="movie-card__badge">${item.badge || categoryMeta.shortName}</span>
              <span class="movie-card__rating">${item.rating || 'Live'}</span>
            </div>
            <h2 class="movie-card__poster-title">${item.title}</h2>
          </div>
          <div class="movie-card__body">
            <div class="movie-card__meta">
              <span class="movie-card__chip">${item.subType}</span>
              <span class="movie-card__chip">${item.filterLabel}</span>
              <span class="movie-card__chip">${item.duration}</span>
            </div>
            <p class="movie-card__tagline">${item.tagline}</p>
            <div class="movie-card__footer">
              <span class="movie-card__price">From ${store.formatUnitPrice(item.price)}</span>
              <span class="movie-card__cta">${isSelected ? 'Selected' : `Select ${categoryMeta.itemSingular} \u2192`}</span>
            </div>
          </div>
        `;

        card.addEventListener('click', () => {
          if (state.selectedEventId !== item.id) {
            state.selectedEventId = item.id;
            state.selectedVenueId = null;
            state.selectedSlot = null;
            state.selectedSeats = [];
          }
          renderEvents();
          renderVenues();
          renderSeatMap();
          updateCheckoutUI();
          scrollIntoViewSmooth(venuesSection);
        });

        fragment.appendChild(card);
      });

      eventsGrid.replaceChildren(fragment);
    };

    const renderVenues = () => {
      const selectedEvent = getSelectedEvent();
      if (!venuesList || !venuesPlaceholder || !venuesSubtitle) return;

      if (!selectedEvent) {
        venuesSubtitle.textContent = `Pick a ${categoryMeta.itemSingular.toLowerCase()} above to unlock available ${categoryMeta.venueSingular.toLowerCase()}s and timings.`;
        venuesPlaceholder.hidden = false;
        venuesList.hidden = true;
        return;
      }

      venuesSubtitle.textContent = `Available ${categoryMeta.venueSingular.toLowerCase()}s for "${selectedEvent.title}" (${selectedEvent.filterLabel}).`;
      venuesPlaceholder.hidden = true;
      venuesList.hidden = false;

      const fragment = document.createDocumentFragment();
      venues.forEach((venue) => {
        const isVenueSelected = venue.id === state.selectedVenueId;
        const card = document.createElement('article');
        card.className = `theatre-card${isVenueSelected ? ' theatre-card--selected' : ''}`;
        card.dataset.venueId = venue.id;

        const top = document.createElement('div');
        top.className = 'theatre-card__top';
        top.innerHTML = `
          <div class="theatre-card__header">
            <h3 class="theatre-card__name">${venue.name}</h3>
            <span class="theatre-card__screen">${venue.screenType}</span>
          </div>
          <p class="theatre-card__location">${venue.location}</p>
          <p class="theatre-card__amenities">${venue.amenities}</p>
        `;

        const slotsWrap = document.createElement('div');
        slotsWrap.className = 'showtimes';

        venue.showtimes.forEach((slot) => {
          const isSlotSelected = isVenueSelected && state.selectedSlot === slot;
          const slotBtn = document.createElement('button');
          slotBtn.type = 'button';
          slotBtn.className = `showtime-pill${isSlotSelected ? ' showtime-pill--selected' : ''}`;
          slotBtn.textContent = slot;
          slotBtn.setAttribute('aria-pressed', String(isSlotSelected));

          slotBtn.addEventListener('click', () => {
            state.selectedVenueId = venue.id;
            state.selectedSlot = slot;
            state.selectedSeats = [];
            if (seatFeedbackEl) seatFeedbackEl.textContent = '';

            renderVenues();
            renderSeatMap();
            updateCheckoutUI();
            scrollIntoViewSmooth(seatsSection);
          });

          slotsWrap.appendChild(slotBtn);
        });

        card.appendChild(top);
        card.appendChild(slotsWrap);
        fragment.appendChild(card);
      });

      venuesList.replaceChildren(fragment);
    };

    const renderSeatMap = () => {
      const selectedEvent = getSelectedEvent();
      const selectedVenue = getSelectedVenue();

      if (!seatsPlaceholder || !seatsPanel || !seatMapEl || !seatsSubtitle) return;

      if (!selectedEvent || !selectedVenue || !state.selectedSlot) {
        seatsSubtitle.textContent = `Choose a ${categoryMeta.venueSingular.toLowerCase()} and ${categoryMeta.slotLabel.toLowerCase()} to load the interactive seating chart.`;
        seatsPlaceholder.hidden = false;
        seatsPanel.hidden = true;
        return;
      }

      seatsSubtitle.textContent = `${selectedEvent.title} at ${selectedVenue.name} • ${state.selectedSlot}`;
      seatsPlaceholder.hidden = true;
      seatsPanel.hidden = false;

      if (legendClassicEl) {
        legendClassicEl.textContent = `${categoryMeta.classicTierName} (${store.formatUnitPrice(selectedEvent.price)})`;
      }
      if (legendVipEl) {
        legendVipEl.textContent = `${categoryMeta.vipTierName} (${store.formatUnitPrice(
          selectedEvent.price + categoryMeta.vipSurcharge
        )})`;
      }

      const bookedSeats = store.getBookedSeatsForShow(
        selectedEvent.id,
        selectedVenue.id,
        state.selectedSlot
      );

      const fragment = document.createDocumentFragment();

      store.CONFIG.rows.forEach((rowLetter) => {
        const isVipRow = store.CONFIG.vipRows.includes(rowLetter);
        const rowEl = document.createElement('div');
        rowEl.className = 'seat-row';

        const labelLeft = document.createElement('span');
        labelLeft.className = 'seat-row__label';
        labelLeft.textContent = rowLetter;
        rowEl.appendChild(labelLeft);

        const leftGroup = document.createElement('div');
        leftGroup.className = 'seat-row__group';

        const rightGroup = document.createElement('div');
        rightGroup.className = 'seat-row__group';

        store.CONFIG.cols.forEach((colNum) => {
          const seatId = `${rowLetter}${colNum}`;
          const isBooked = bookedSeats.has(seatId);
          const isSelected = state.selectedSeats.includes(seatId);

          const seatBtn = document.createElement('button');
          seatBtn.type = 'button';
          seatBtn.className = 'seat-btn';
          if (isVipRow) seatBtn.classList.add('seat-btn--vip');
          if (isBooked) seatBtn.classList.add('seat-btn--booked');
          if (isSelected) seatBtn.classList.add('seat-btn--selected');

          seatBtn.textContent = String(colNum);
          seatBtn.disabled = isBooked;
          seatBtn.setAttribute(
            'aria-label',
            `Seat ${seatId} ${isVipRow ? 'VIP' : 'Standard'} ${
              isBooked ? 'Booked' : isSelected ? 'Selected' : 'Available'
            }`
          );
          seatBtn.setAttribute('aria-pressed', String(isSelected));

          seatBtn.addEventListener('click', () => {
            if (seatFeedbackEl) seatFeedbackEl.textContent = '';

            if (state.selectedSeats.includes(seatId)) {
              state.selectedSeats = state.selectedSeats.filter((s) => s !== seatId);
            } else {
              if (state.selectedSeats.length >= store.CONFIG.maxSeatsPerBooking) {
                if (seatFeedbackEl) {
                  seatFeedbackEl.textContent = `Maximum ${store.CONFIG.maxSeatsPerBooking} seats allowed per booking.`;
                }
                return;
              }
              state.selectedSeats = [...state.selectedSeats, seatId].sort((a, b) => {
                if (a.charAt(0) !== b.charAt(0)) return a.charCodeAt(0) - b.charCodeAt(0);
                return Number(a.slice(1)) - Number(b.slice(1));
              });
            }

            renderSeatMap();
            updateCheckoutUI();
          });

          if (colNum <= 5) {
            leftGroup.appendChild(seatBtn);
          } else {
            rightGroup.appendChild(seatBtn);
          }
        });

        const aisle = document.createElement('span');
        aisle.className = 'seat-row__aisle';
        aisle.setAttribute('aria-hidden', 'true');

        rowEl.appendChild(leftGroup);
        rowEl.appendChild(aisle);
        rowEl.appendChild(rightGroup);
        fragment.appendChild(rowEl);
      });

      seatMapEl.replaceChildren(fragment);
    };

    const updateCheckoutUI = () => {
      updateStepIndicators();

      const selectedEvent = getSelectedEvent();
      const selectedVenue = getSelectedVenue();
      const nameRes = validateName(nameInput.value);

      if (nameField && nameInput && nameErrorEl) {
        nameField.classList.remove('form-field--valid', 'form-field--invalid');
        if (nameTouched) {
          if (nameRes.valid) {
            nameField.classList.add('form-field--valid');
            nameErrorEl.textContent = '';
            nameInput.setAttribute('aria-invalid', 'false');
          } else {
            nameField.classList.add('form-field--invalid');
            nameErrorEl.textContent = nameRes.message;
            nameInput.setAttribute('aria-invalid', 'true');
          }
        }
      }

      if (selectionTextEl) {
        if (selectedEvent && selectedVenue && state.selectedSlot) {
          selectionTextEl.textContent = `${selectedEvent.title} • ${selectedVenue.name} (${state.selectedSlot})`;
        } else if (selectedEvent) {
          selectionTextEl.textContent = `${selectedEvent.title} • Choose a ${categoryMeta.venueSingular.toLowerCase()} & timing above`;
        } else {
          selectionTextEl.textContent = `No ${categoryMeta.itemSingular.toLowerCase()} or ${categoryMeta.venueSingular.toLowerCase()} selected yet.`;
        }
      }

      if (seatCountEl) {
        seatCountEl.textContent = `${state.selectedSeats.length} / ${store.CONFIG.maxSeatsPerBooking} selected`;
      }

      if (seatChipsEl) {
        if (state.selectedSeats.length === 0) {
          seatChipsEl.innerHTML = '<span class="form-field__hint">No seats chosen yet.</span>';
        } else {
          const frag = document.createDocumentFragment();
          state.selectedSeats.forEach((seatId) => {
            const chip = document.createElement('span');
            chip.className = 'seat-chip';
            chip.textContent = seatId;
            frag.appendChild(chip);
          });
          seatChipsEl.replaceChildren(frag);
        }
      }

      if (summaryBadgeEl) {
        summaryBadgeEl.textContent = selectedEvent ? selectedEvent.title : `No ${categoryMeta.itemSingular.toLowerCase()} selected`;
      }

      const breakdown = store.calculateSeatOrder(
        selectedEvent ? selectedEvent.price : 0,
        state.selectedSeats,
        categoryId
      );

      if (summaryClassicLabelEl) {
        summaryClassicLabelEl.textContent =
          breakdown.classicCount > 0
            ? `${categoryMeta.classicTierName.split(' Rows')[0]} (${store.formatUnitPrice(breakdown.classicUnit)} \u00D7 ${breakdown.classicCount})`
            : `${categoryMeta.classicTierName.split(' Rows')[0]} (\u00D7 0)`;
      }
      if (summaryVipLabelEl) {
        summaryVipLabelEl.textContent =
          breakdown.vipCount > 0
            ? `${categoryMeta.vipTierName.split(' Rows')[0]} (${store.formatUnitPrice(breakdown.vipUnit)} \u00D7 ${breakdown.vipCount})`
            : `${categoryMeta.vipTierName.split(' Rows')[0]} (\u00D7 0)`;
      }

      const classicTotal = store.roundCurrency(breakdown.classicCount * breakdown.classicUnit);
      const vipTotal = store.roundCurrency(breakdown.vipCount * breakdown.vipUnit);

      animateCurrency(summaryClassicTotalEl, classicTotal);
      animateCurrency(summaryVipTotalEl, vipTotal);
      animateCurrency(summaryFeeEl, breakdown.serviceFee);
      animateCurrency(summaryGstEl, breakdown.gst);
      animateCurrency(summaryGrandEl, breakdown.grandTotal);

      const readyToSubmit =
        nameRes.valid &&
        Boolean(selectedEvent && selectedVenue && state.selectedSlot) &&
        state.selectedSeats.length > 0;

      submitBtn.disabled = !readyToSubmit;
      return { readyToSubmit, selectedEvent, selectedVenue, breakdown };
    };

    if (nameInput) {
      nameInput.addEventListener('input', () => {
        nameTouched = true;
        updateCheckoutUI();
      });
      nameInput.addEventListener('blur', () => {
        nameTouched = true;
        updateCheckoutUI();
      });
    }

    if (form) {
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        nameTouched = true;
        const { readyToSubmit, selectedEvent, selectedVenue, breakdown } = updateCheckoutUI();
        if (!readyToSubmit) return;

        const now = new Date();
        const bookingRecord = {
          bookingId: store.generateBookingId(now),
          userEmail: session.email,
          name: nameInput.value.trim(),
          categoryId,
          categoryName: categoryMeta.name,
          categoryIcon: categoryMeta.icon,
          venueSingular: categoryMeta.venueSingular,
          slotLabel: categoryMeta.slotLabel,
          eventId: selectedEvent.id,
          eventTitle: selectedEvent.title,
          venueId: selectedVenue.id,
          venueName: selectedVenue.name,
          screenType: selectedVenue.screenType,
          showtime: state.selectedSlot,
          seats: [...state.selectedSeats],
          quantity: state.selectedSeats.length,
          priceBreakdown: breakdown,
          bookedAtIso: now.toISOString(),
          bookedAtDisplay: now.toLocaleString(store.CONFIG.locale, {
            dateStyle: 'medium',
            timeStyle: 'short'
          })
        };

        store.addBooking(bookingRecord);
        window.location.href = 'confirmation.html';
      });
    }

    renderFilters();
    renderEvents();
    renderVenues();
    renderSeatMap();
    updateCheckoutUI();
  };

  document.addEventListener('DOMContentLoaded', () => {
    window.BMSStore.initTheme();
    initBookingFlow();
  });
})();
