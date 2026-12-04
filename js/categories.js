(() => {
  'use strict';

  const initCategoriesHub = () => {
    const store = window.BMSStore;
    const session = store.getAuthSession();

    if (!session) {
      window.location.href = 'index.html?notice=sign-in-required';
      return;
    }

    const navUserPill = document.getElementById('nav-user-pill');
    const navUserName = document.getElementById('nav-user-name');
    const navUserRole = document.getElementById('nav-user-role');
    const navAdminLink = document.getElementById('nav-admin-link');
    const signOutBtn = document.getElementById('sign-out-btn');
    const greetingEl = document.getElementById('hub-greeting');
    const gridEl = document.getElementById('categories-grid');

    if (navUserPill && navUserName && navUserRole) {
      navUserName.textContent = session.name;
      navUserRole.textContent = session.role === 'admin' ? 'Admin' : 'User';
      navUserPill.hidden = false;
    }
    if (navAdminLink && session.role === 'admin') {
      navAdminLink.hidden = false;
    }
    if (greetingEl) {
      greetingEl.textContent = `Welcome, ${session.name} — choose an event category`;
    }
    if (signOutBtn) {
      signOutBtn.addEventListener('click', () => {
        store.clearAuthSession();
        window.location.href = 'index.html?notice=signed-out';
      });
    }

    if (!gridEl) return;

    const categories = store.getAllCategories();
    const fragment = document.createDocumentFragment();

    categories.forEach((cat) => {
      const events = store.getEventsByCategory(cat.id);
      const venues = store.getVenuesByCategory(cat.id);
      const minPrice =
        events.length > 0 ? Math.min(...events.map((e) => Number(e.price) || 0)) : 0;

      const link = document.createElement('a');
      link.href = `booking.html?category=${encodeURIComponent(cat.id)}`;
      link.className = 'category-card';
      link.dataset.categoryId = cat.id;

      link.innerHTML = `
        <div class="category-card__top">
          <img src="${cat.icon}" alt="" class="category-card__icon" width="52" height="52">
          <span class="category-card__count">${events.length} Events &bull; ${venues.length} Venues</span>
        </div>
        <h2 class="category-card__title">${cat.name}</h2>
        <p class="category-card__desc">${cat.tagline}</p>
        <div class="category-card__footer">
          <span class="category-card__price">From ${store.formatUnitPrice(minPrice)}</span>
          <span class="category-card__cta">Open ${cat.shortName} Booking &rarr;</span>
        </div>
      `;

      fragment.appendChild(link);
    });

    gridEl.replaceChildren(fragment);
  };

  document.addEventListener('DOMContentLoaded', () => {
    window.BMSStore.initTheme();
    initCategoriesHub();
  });
})();
