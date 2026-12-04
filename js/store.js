(() => {
  'use strict';

  const STORAGE_KEYS = Object.freeze({
    theme: 'bookmyshowcase_theme',
    auth: 'bookmyshowcase_auth',
    events: 'bookmyshowcase_events_v2',
    venues: 'bookmyshowcase_venues_v2',
    allBookings: 'bookmyshowcase_all_bookings_v2',
    lastBooking: 'bookmyshowcase_booking'
  });

  const CONFIG = Object.freeze({
    locale: 'en-IN',
    currencySymbol: '\u20B9',
    serviceFeeRate: 0.05,
    gstRate: 0.18,
    minNameLength: 3,
    maxSeatsPerBooking: 10,
    rows: ['A', 'B', 'C', 'D', 'E', 'F'],
    cols: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    vipRows: ['E', 'F'],
    demoUsers: {
      user: {
        role: 'user',
        name: 'Aarav Sharma',
        email: 'user@bookmyshowcase.com',
        password: 'User@123'
      },
      admin: {
        role: 'admin',
        name: 'Priya Nair',
        email: 'admin@bookmyshowcase.com',
        password: 'Admin@123'
      }
    }
  });

  const CATEGORY_META = Object.freeze({
    movie: {
      id: 'movie',
      name: 'Movies',
      shortName: 'Movie',
      icon: 'assets/movie.svg',
      theme: 'indigo',
      tagline: 'Blockbuster cinema screenings in IMAX Laser & Dolby Atmos.',
      itemStepTitle: 'Select a Movie',
      itemSingular: 'Movie',
      venueStepTitle: 'Choose Theatre & Showtime',
      venueSingular: 'Theatre',
      slotLabel: 'Showtime',
      stageLabel: 'SCREEN THIS WAY',
      classicTierName: 'Classic Rows A–D',
      vipTierName: 'VIP Recliner Rows E–F',
      vipSurcharge: 120
    },
    concert: {
      id: 'concert',
      name: 'Live Concerts',
      shortName: 'Concert',
      icon: 'assets/concert.svg',
      theme: 'rose',
      tagline: 'Arena tours, indie festivals, and symphonic live nights.',
      itemStepTitle: 'Select a Concert',
      itemSingular: 'Concert',
      venueStepTitle: 'Choose Arena & Performance Slot',
      venueSingular: 'Arena / Venue',
      slotLabel: 'Performance Slot',
      stageLabel: 'MAIN CONCERT STAGE',
      classicTierName: 'Silver Arena Rows A–D',
      vipTierName: 'Golden Front Pit Rows E–F',
      vipSurcharge: 750
    },
    comedy: {
      id: 'comedy',
      name: 'Stand-Up Comedy',
      shortName: 'Comedy',
      icon: 'assets/comedy.svg',
      theme: 'amber',
      tagline: 'Headliner specials, improv nights, and intimate comedy clubs.',
      itemStepTitle: 'Select a Comedy Show',
      itemSingular: 'Comedy Show',
      venueStepTitle: 'Choose Comedy Club & Showtime',
      venueSingular: 'Comedy Club',
      slotLabel: 'Showtime',
      stageLabel: 'COMEDY SPOTLIGHT STAGE',
      classicTierName: 'Standard Club Rows A–D',
      vipTierName: 'Front Lounge VIP Rows E–F',
      vipSurcharge: 250
    },
    conference: {
      id: 'conference',
      name: 'Tech Conferences',
      shortName: 'Tech Conf',
      icon: 'assets/conference.svg',
      theme: 'cyan',
      tagline: 'AI summits, developer keynotes, and hands-on engineering tracks.',
      itemStepTitle: 'Select a Tech Conference',
      itemSingular: 'Conference',
      venueStepTitle: 'Choose Convention Hall & Track',
      venueSingular: 'Convention Center',
      slotLabel: 'Session Track',
      stageLabel: 'KEYNOTE PODIUM & SCREEN',
      classicTierName: 'Delegate Pass Rows A–D',
      vipTierName: 'Executive VIP Rows E–F',
      vipSurcharge: 600
    },
    sports: {
      id: 'sports',
      name: 'Sports Matches',
      shortName: 'Sports',
      icon: 'assets/sports.svg',
      theme: 'emerald',
      tagline: 'Cricket derbies, football finals, and pro badminton clashes.',
      itemStepTitle: 'Select a Sports Match',
      itemSingular: 'Match',
      venueStepTitle: 'Choose Stadium & Match Slot',
      venueSingular: 'Stadium',
      slotLabel: 'Match Kickoff / Toss',
      stageLabel: 'STADIUM PITCH / ARENA',
      classicTierName: 'General Stand Rows A–D',
      vipTierName: 'VIP Hospitality Box Rows E–F',
      vipSurcharge: 500
    },
    theatre: {
      id: 'theatre',
      name: 'Theatre Plays',
      shortName: 'Theatre',
      icon: 'assets/theatre.svg',
      theme: 'violet',
      tagline: 'Classic stage dramas, contemporary musicals, and repertory shows.',
      itemStepTitle: 'Select a Theatre Play',
      itemSingular: 'Theatre Play',
      venueStepTitle: 'Choose Playhouse & Curtain Time',
      venueSingular: 'Playhouse',
      slotLabel: 'Curtain Time',
      stageLabel: 'PROSCENIUM STAGE',
      classicTierName: 'Stalls Rows A–D',
      vipTierName: 'Royal Circle VIP Rows E–F',
      vipSurcharge: 300
    }
  });

  const DEFAULT_EVENTS = [
    // Movies
    {
      id: 'neon-odyssey',
      categoryId: 'movie',
      title: 'Neon Odyssey',
      subType: 'Sci-Fi / Action',
      filterLabel: 'English',
      duration: '2h 28m',
      rating: 'UA 13+',
      price: 280,
      tagline: 'A rogue pilot crosses a fractured galaxy to rescue a lost colony.',
      badge: 'IMAX Ready',
      theme: 'indigo'
    },
    {
      id: 'monsoon-raga',
      categoryId: 'movie',
      title: 'Monsoon Raga',
      subType: 'Musical Drama',
      filterLabel: 'Hindi',
      duration: '2h 15m',
      rating: 'U',
      price: 240,
      tagline: 'Two street musicians compose an unforgettable symphony in Mumbai rains.',
      badge: 'Top Rated',
      theme: 'rose'
    },
    {
      id: 'phantom-act',
      categoryId: 'movie',
      title: 'The Phantom Act',
      subType: 'Mystery Thriller',
      filterLabel: 'English',
      duration: '2h 05m',
      rating: 'UA 16+',
      price: 300,
      tagline: 'Every curtain call hides a clue in a century-old theatre mystery.',
      badge: 'Dolby Atmos',
      theme: 'violet'
    },
    {
      id: 'midnight-express',
      categoryId: 'movie',
      title: 'Midnight Express',
      subType: 'Action Comedy',
      filterLabel: 'Tamil / Hindi',
      duration: '2h 18m',
      rating: 'UA 13+',
      price: 220,
      tagline: 'One missed train turns an ordinary night into a hilarious citywide chase.',
      badge: 'Fan Favorite',
      theme: 'amber'
    },

    // Concerts
    {
      id: 'electric-horizons',
      categoryId: 'concert',
      title: 'Electric Horizons World Tour',
      subType: 'Electronic / Pop',
      filterLabel: 'Arena Tour',
      duration: '3h 00m',
      rating: 'All Ages',
      price: 1500,
      tagline: 'Laser choreography, live synth ensembles, and 360-degree stadium audio.',
      badge: 'Selling Fast',
      theme: 'rose'
    },
    {
      id: 'rhythm-unplugged',
      categoryId: 'concert',
      title: 'Sufi & Indie Unplugged',
      subType: 'Acoustic / Indie',
      filterLabel: 'Live Band',
      duration: '2h 30m',
      rating: 'All Ages',
      price: 1200,
      tagline: 'An intimate open-air evening of soulful acoustic melodies and strings.',
      badge: 'Special Edition',
      theme: 'indigo'
    },
    {
      id: 'symphony-starlight',
      categoryId: 'concert',
      title: 'Symphony Under Starlight',
      subType: 'Orchestral',
      filterLabel: 'Philharmonic',
      duration: '2h 15m',
      rating: 'All Ages',
      price: 1800,
      tagline: '80-piece live philharmonic performing iconic cinema soundtracks.',
      badge: 'Premium',
      theme: 'violet'
    },
    {
      id: 'rock-revival-fest',
      categoryId: 'concert',
      title: 'Rock Revival Fest',
      subType: 'Alternative Rock',
      filterLabel: 'Festival',
      duration: '4h 00m',
      rating: '16+',
      price: 1400,
      tagline: 'Four powerhouse rock bands sharing one explosive double-stage lineup.',
      badge: 'Headliner',
      theme: 'amber'
    },

    // Stand-Up Comedy
    {
      id: 'quarter-life-chaos',
      categoryId: 'comedy',
      title: 'Quarter-Life Chaos',
      subType: 'Observational Stand-Up',
      filterLabel: 'English',
      duration: '1h 30m',
      rating: '18+',
      price: 500,
      tagline: 'Sharp takes on remote work, startups, weddings, and questionable life choices.',
      badge: 'Housefull Alert',
      theme: 'amber'
    },
    {
      id: 'crowd-work-royale',
      categoryId: 'comedy',
      title: 'Crowd Work Royale',
      subType: 'Improv & Crowd Work',
      filterLabel: 'Hindi / English',
      duration: '1h 45m',
      rating: '16+',
      price: 600,
      tagline: 'Zero script, pure audience banter—every single show is completely original.',
      badge: 'Interactive',
      theme: 'rose'
    },
    {
      id: 'late-night-mic',
      categoryId: 'comedy',
      title: 'The Midnight Roast Club',
      subType: 'Ensemble Lineup',
      filterLabel: 'Hindi',
      duration: '2h 00m',
      rating: '18+',
      price: 450,
      tagline: 'Five touring comedians test brand-new sets back-to-back.',
      badge: '5 Comics',
      theme: 'indigo'
    },
    {
      id: 'parenting-decoded',
      categoryId: 'comedy',
      title: 'Family Group Chat Live',
      subType: 'Clean Comedy',
      filterLabel: 'Family Friendly',
      duration: '1h 25m',
      rating: 'U',
      price: 550,
      tagline: 'Hilarious family stories you can actually bring your parents to watch.',
      badge: 'Clean Set',
      theme: 'emerald'
    },

    // Tech Conferences
    {
      id: 'ai-builders-summit',
      categoryId: 'conference',
      title: 'AI Builders Summit 2026',
      subType: 'Artificial Intelligence',
      filterLabel: 'Full Day Pass',
      duration: '7h 00m',
      rating: 'Pro Track',
      price: 1200,
      tagline: 'Production LLM architectures, agentic workflows, and live engineering demos.',
      badge: 'Keynote + Labs',
      theme: 'cyan'
    },
    {
      id: 'frontend-next-conf',
      categoryId: 'conference',
      title: 'Web & Design Systems Conf',
      subType: 'Frontend & UX',
      filterLabel: 'Developer Track',
      duration: '6h 00m',
      rating: 'All Levels',
      price: 800,
      tagline: 'Deep dives into modern CSS, accessibility, performance, and micro-interactions.',
      badge: 'Workshop Included',
      theme: 'indigo'
    },
    {
      id: 'cloud-sec-forum',
      categoryId: 'conference',
      title: 'CloudScale & Security Forum',
      subType: 'Cloud / DevSecOps',
      filterLabel: 'Architecture',
      duration: '6h 30m',
      rating: 'Enterprise',
      price: 1000,
      tagline: 'Zero-trust infrastructure, Kubernetes resilience, and observability at scale.',
      badge: 'CPE Credits',
      theme: 'emerald'
    },
    {
      id: 'startup-product-day',
      categoryId: 'conference',
      title: 'Founders & Product Day',
      subType: 'Product Strategy',
      duration: '5h 30m',
      filterLabel: 'Leadership',
      rating: 'Founders',
      price: 900,
      tagline: 'Product growth playbooks, design critiques, and live founder fireside chats.',
      badge: 'Networking',
      theme: 'violet'
    },

    // Sports Matches
    {
      id: 't20-super-derby',
      categoryId: 'sports',
      title: 'T20 Premier Super Derby',
      subType: 'Cricket',
      filterLabel: 'Floodlit T20',
      duration: '3h 45m',
      rating: 'Stadium Live',
      price: 800,
      tagline: 'Arch-rivals collide under the lights in a high-stakes league clash.',
      badge: 'Derby Night',
      theme: 'emerald'
    },
    {
      id: 'champions-football',
      categoryId: 'sports',
      title: 'National Football Cup Final',
      subType: 'Football',
      filterLabel: 'Championship',
      duration: '2h 15m',
      rating: 'Knockout',
      price: 700,
      tagline: 'Ninety minutes plus extra-time drama for the season silverware.',
      badge: 'Cup Final',
      theme: 'cyan'
    },
    {
      id: 'pro-badminton-open',
      categoryId: 'sports',
      title: 'India Masters Badminton Open',
      subType: 'Badminton',
      filterLabel: 'Quarter Finals',
      duration: '4h 00m',
      rating: 'Indoor Arena',
      price: 600,
      tagline: 'World top-10 shuttlers battling across thrilling back-to-back court matches.',
      badge: 'Courtside',
      theme: 'indigo'
    },
    {
      id: 'pro-kabaddi-clash',
      categoryId: 'sports',
      title: 'Pro Kabaddi Twin Header',
      subType: 'Kabaddi',
      filterLabel: 'Double Header',
      duration: '3h 00m',
      rating: 'Prime Time',
      price: 500,
      tagline: 'Two electrifying mat-side encounters packed with super raids and tackles.',
      badge: '2 Matches',
      theme: 'amber'
    },

    // Theatre Plays
    {
      id: 'glass-menagerie-live',
      categoryId: 'theatre',
      title: 'The Glass Clockwork',
      subType: 'Contemporary Drama',
      filterLabel: 'English',
      duration: '2h 05m',
      rating: '12+',
      price: 600,
      tagline: 'An acclaimed family drama staged with rotating sets and live cello score.',
      badge: 'Critics Choice',
      theme: 'violet'
    },
    {
      id: 'bombay-musical',
      categoryId: 'theatre',
      title: 'Lights of Broadway: Mumbai',
      subType: 'Broadway Musical',
      filterLabel: 'Musical',
      duration: '2h 30m',
      rating: 'All Ages',
      price: 950,
      tagline: 'Live ensemble choreography, dazzling costumes, and 18 original songs.',
      badge: 'Grand Musical',
      theme: 'rose'
    },
    {
      id: 'courtroom-14',
      categoryId: 'theatre',
      title: 'Twelve Jurors at Dusk',
      subType: 'Courtroom Thriller',
      filterLabel: 'Hindi',
      duration: '1h 55m',
      rating: '14+',
      price: 550,
      tagline: 'A gripping single-room jury deliberation where every vote counts.',
      badge: 'Standing Ovation',
      theme: 'indigo'
    },
    {
      id: 'shakespeare-reimagined',
      categoryId: 'theatre',
      title: 'Tempest Reimagined',
      subType: 'Classic Repertory',
      filterLabel: 'English',
      duration: '2h 10m',
      rating: 'All Ages',
      price: 650,
      tagline: 'Shakespeare’s timeless storm brought alive with aerial rigging and shadow puppetry.',
      badge: 'Festival Pick',
      theme: 'cyan'
    }
  ];

  const DEFAULT_VENUES = [
    // Movies
    {
      id: 'pvr-imax',
      categoryId: 'movie',
      name: 'PVR IMAX Phoenix',
      location: 'Lower Parel, Central Plaza',
      screenType: 'IMAX Laser 4K',
      amenities: 'Recliner Rows • Gourmet Cafe',
      showtimes: ['10:15 AM', '01:45 PM', '05:30 PM', '09:15 PM']
    },
    {
      id: 'inox-atmos',
      categoryId: 'movie',
      name: 'INOX Laserplex',
      location: 'City Centre Mall, Level 4',
      screenType: 'Dolby Atmos',
      amenities: 'Wheelchair Access • Express Check-in',
      showtimes: ['11:00 AM', '02:30 PM', '06:15 PM', '09:45 PM']
    },
    {
      id: 'cinepolis-gold',
      categoryId: 'movie',
      name: 'Cinepolis Gold Lounge',
      location: 'Westgate Promenade',
      screenType: 'Luxury Gold Screen',
      amenities: 'In-Seat Dining • Extra Legroom',
      showtimes: ['12:00 PM', '03:45 PM', '07:30 PM', '10:30 PM']
    },

    // Concerts
    {
      id: 'dy-patil-arena',
      categoryId: 'concert',
      name: 'Metro Dome Stadium Arena',
      location: 'Navi Central Boulevard',
      screenType: '360° Concert Rig',
      amenities: 'Wristband Entry • Food Courts',
      showtimes: ['05:30 PM (Sunset Gate)', '07:30 PM (Main Show)']
    },
    {
      id: 'jio-garden-stage',
      categoryId: 'concert',
      name: 'Emerald Open-Air Amphitheatre',
      location: 'BKC Cultural District',
      screenType: 'Line-Array Acoustics',
      amenities: 'Open Lawn & VIP Deck • Bar Lounge',
      showtimes: ['06:00 PM (Doors Open)', '08:00 PM (Headliner)']
    },
    {
      id: 'symphony-hall',
      categoryId: 'concert',
      name: 'Grand Philharmonic Hall',
      location: 'Nariman Point Arts Wing',
      screenType: 'Acoustic Concert Hall',
      amenities: 'Tiered Seating • Coat Check',
      showtimes: ['04:00 PM (Matinee)', '07:45 PM (Evening)']
    },

    // Comedy
    {
      id: 'canvas-laugh-club',
      categoryId: 'comedy',
      name: 'The Velvet Mic Comedy Club',
      location: 'Bandra West, Hill Road',
      screenType: 'Intimate Club (120 Seats)',
      amenities: 'Table Service • Zero Bad Sightlines',
      showtimes: ['06:00 PM', '08:00 PM', '10:00 PM']
    },
    {
      id: 'habitat-studio',
      categoryId: 'comedy',
      name: 'Studio Spotlight Basement',
      location: 'Khar Cultural Hub',
      screenType: 'Live Recording Room',
      amenities: 'Cabaret Seating • Quick Entry',
      showtimes: ['05:30 PM', '07:45 PM', '09:45 PM']
    },
    {
      id: 'balgandharva-auditorium',
      categoryId: 'comedy',
      name: 'City Playhouse Auditorium',
      location: 'MG Road Cultural Square',
      screenType: 'Main Auditorium',
      amenities: 'Balcony & Orchestra • Snack Bar',
      showtimes: ['04:30 PM', '07:30 PM']
    },

    // Tech Conferences
    {
      id: 'convene-grand-hall',
      categoryId: 'conference',
      name: 'Convene Grand Convention Center',
      location: 'Tech Park Phase 2',
      screenType: 'Keynote Hall A (4K LED Wall)',
      amenities: 'High-Speed Wi-Fi • Coffee & Lunch Included',
      showtimes: ['09:00 AM (Full-Day Track)', '01:30 PM (Afternoon Labs)']
    },
    {
      id: 'nexus-innovation-hub',
      categoryId: 'conference',
      name: 'Nexus Innovation Auditorium',
      location: 'Cyber Corridor Tower B',
      screenType: 'Interactive Demo Theatre',
      amenities: 'Power Outlets at Every Seat • Networking Lounge',
      showtimes: ['09:30 AM (Main Track)', '02:00 PM (Deep Dive)']
    },
    {
      id: 'global-expo-pavilion',
      categoryId: 'conference',
      name: 'Global Expo Pavilion 3',
      location: 'Exhibition Grounds East',
      screenType: 'Multi-Track Hall',
      amenities: 'Expo Booth Access • Swag Kit',
      showtimes: ['10:00 AM (Day 1 Pass)', '10:00 AM (Day 2 Pass)']
    },

    // Sports Matches
    {
      id: 'wankhede-pavilion',
      categoryId: 'sports',
      name: 'National Cricket Stadium',
      location: 'Marine Drive Sports Zone',
      screenType: 'North-South Floodlit Stands',
      amenities: 'Digital Turnstile • Hydration Zones',
      showtimes: ['03:30 PM (Afternoon Match)', '07:30 PM (Night Match)']
    },
    {
      id: 'city-football-arena',
      categoryId: 'sports',
      name: 'City Municipal Football Arena',
      location: 'Andheri Sports Complex',
      screenType: 'Covered East & West Stands',
      amenities: 'Fan Zone • Team Merch Kiosks',
      showtimes: ['05:00 PM (Kickoff)', '08:00 PM (Prime Kickoff)']
    },
    {
      id: 'indira-indoor-dome',
      categoryId: 'sports',
      name: 'Apex Indoor Sports Dome',
      location: 'Olympic Enclave',
      screenType: 'Air-Conditioned Court Arena',
      amenities: '360° Bowl View • Courtside Screens',
      showtimes: ['02:00 PM (Session 1)', '06:30 PM (Finals Session)']
    },

    // Theatre Plays
    {
      id: 'prithvi-playhouse',
      categoryId: 'theatre',
      name: 'Heritage Courtyard Playhouse',
      location: 'Juhu Theatre Lane',
      screenType: 'Thrust Stage',
      amenities: 'Intimate Acoustics • Book Cafe',
      showtimes: ['05:00 PM (Matinee)', '08:00 PM (Evening)']
    },
    {
      id: 'ncpa-tata-theatre',
      categoryId: 'theatre',
      name: 'Grand Lyric Repertory Theatre',
      location: 'South Arts Promenade',
      screenType: 'Proscenium & Orchestra Pit',
      amenities: 'Tiered Balcony • Intermission Lounge',
      showtimes: ['03:30 PM (Matinee)', '07:00 PM (Gala Show)']
    },
    {
      id: 'rangsharda-stage',
      categoryId: 'theatre',
      name: 'Crown Royal Stagehouse',
      location: 'Central Civic Boulevard',
      screenType: 'Classic Proscenium',
      amenities: 'Wheelchair Seating • Valet Parking',
      showtimes: ['04:00 PM', '07:30 PM']
    }
  ];

  const readJson = (storage, key, fallback) => {
    try {
      const raw = storage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  };

  const writeJson = (storage, key, value) => {
    try {
      storage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  };

  const roundCurrency = (value) => Math.round(value * 100) / 100;

  const formatCurrency = (amount) => {
    const formatted = Number(amount || 0).toLocaleString(CONFIG.locale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
    return `${CONFIG.currencySymbol}${formatted}`;
  };

  const formatUnitPrice = (amount) => {
    const formatted = Number(amount || 0).toLocaleString(CONFIG.locale, {
      maximumFractionDigits: 0
    });
    return `${CONFIG.currencySymbol}${formatted}`;
  };

  const initTheme = () => {
    const toggleBtn = document.getElementById('theme-toggle');
    const moonIcon = document.getElementById('theme-icon-moon');
    const sunIcon = document.getElementById('theme-icon-sun');
    const labelEl = document.getElementById('theme-toggle-label');

    const applyTheme = (theme) => {
      const isDark = theme === 'dark';
      document.documentElement.setAttribute('data-theme', theme);
      if (!toggleBtn) return;

      toggleBtn.setAttribute('aria-pressed', String(isDark));
      toggleBtn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
      if (moonIcon) moonIcon.hidden = isDark;
      if (sunIcon) sunIcon.hidden = !isDark;
      if (labelEl) labelEl.textContent = isDark ? 'Light' : 'Dark';
    };

    let savedTheme = null;
    try {
      savedTheme = localStorage.getItem(STORAGE_KEYS.theme);
    } catch {
      savedTheme = null;
    }

    const systemPrefersDark =
      window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(savedTheme || (systemPrefersDark ? 'dark' : 'light'));

    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme') || 'light';
        const next = current === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        try {
          localStorage.setItem(STORAGE_KEYS.theme, next);
        } catch {
          // Ignore storage errors
        }
      });
    }
  };

  const getAuthSession = () => readJson(sessionStorage, STORAGE_KEYS.auth, null);
  const setAuthSession = (session) => writeJson(sessionStorage, STORAGE_KEYS.auth, session);
  const clearAuthSession = () => {
    try {
      sessionStorage.removeItem(STORAGE_KEYS.auth);
    } catch {
      // Ignore
    }
  };

  const getAllCategories = () => Object.values(CATEGORY_META);
  const getCategoryMeta = (categoryId) => CATEGORY_META[categoryId] || CATEGORY_META.movie;

  const getAllEvents = () => {
    const stored = readJson(localStorage, STORAGE_KEYS.events, null);
    if (Array.isArray(stored) && stored.length > 0) return stored;
    writeJson(localStorage, STORAGE_KEYS.events, DEFAULT_EVENTS);
    return DEFAULT_EVENTS.map((e) => ({ ...e }));
  };

  const saveAllEvents = (events) => writeJson(localStorage, STORAGE_KEYS.events, events);
  const getEventsByCategory = (categoryId) =>
    getAllEvents().filter((e) => e.categoryId === categoryId);

  const getAllVenues = () => {
    const stored = readJson(localStorage, STORAGE_KEYS.venues, null);
    if (Array.isArray(stored) && stored.length > 0) return stored;
    writeJson(localStorage, STORAGE_KEYS.venues, DEFAULT_VENUES);
    return DEFAULT_VENUES.map((v) => ({ ...v, showtimes: [...v.showtimes] }));
  };

  const saveAllVenues = (venues) => writeJson(localStorage, STORAGE_KEYS.venues, venues);
  const getVenuesByCategory = (categoryId) =>
    getAllVenues().filter((v) => v.categoryId === categoryId);

  const getAllBookings = () => {
    const stored = readJson(localStorage, STORAGE_KEYS.allBookings, []);
    return Array.isArray(stored) ? stored : [];
  };

  const addBooking = (booking) => {
    const all = getAllBookings();
    all.unshift(booking);
    writeJson(localStorage, STORAGE_KEYS.allBookings, all);
    writeJson(sessionStorage, STORAGE_KEYS.lastBooking, booking);
  };

  const removeBooking = (bookingId) => {
    const all = getAllBookings().filter((b) => b.bookingId !== bookingId);
    writeJson(localStorage, STORAGE_KEYS.allBookings, all);

    const last = getLastBooking();
    if (last && last.bookingId === bookingId) {
      try {
        sessionStorage.removeItem(STORAGE_KEYS.lastBooking);
      } catch {
        // Ignore
      }
    }
    return all;
  };

  const getLastBooking = () => readJson(sessionStorage, STORAGE_KEYS.lastBooking, null);

  const getBookedSeatsForShow = (eventId, venueId, slot) => {
    const seed = `${eventId}|${venueId}|${slot}`;
    let hash = 2166136261;
    for (let i = 0; i < seed.length; i += 1) {
      hash ^= seed.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    const occupied = new Set();
    const allSeats = [];
    CONFIG.rows.forEach((row) => {
      CONFIG.cols.forEach((col) => {
        allSeats.push(`${row}${col}`);
      });
    });

    for (let i = 0; i < 8; i += 1) {
      hash ^= hash << 13;
      hash ^= hash >>> 17;
      hash ^= hash << 5;
      occupied.add(allSeats[(hash >>> 0) % allSeats.length]);
    }

    getAllBookings().forEach((b) => {
      if (b.eventId === eventId && b.venueId === venueId && b.showtime === slot) {
        (b.seats || []).forEach((seat) => occupied.add(seat));
      }
    });

    return occupied;
  };

  const getSeatPrice = (basePrice, seatId, categoryId) => {
    const meta = getCategoryMeta(categoryId);
    const isVip = CONFIG.vipRows.includes(seatId.charAt(0));
    return isVip ? basePrice + meta.vipSurcharge : basePrice;
  };

  const calculateSeatOrder = (basePrice, selectedSeats, categoryId) => {
    const meta = getCategoryMeta(categoryId);
    if (!basePrice || !Array.isArray(selectedSeats) || selectedSeats.length === 0) {
      return {
        classicCount: 0,
        vipCount: 0,
        classicUnit: basePrice || 0,
        vipUnit: (basePrice || 0) + meta.vipSurcharge,
        subtotal: 0,
        serviceFee: 0,
        gst: 0,
        grandTotal: 0
      };
    }

    let classicCount = 0;
    let vipCount = 0;
    let subtotal = 0;

    selectedSeats.forEach((seatId) => {
      if (CONFIG.vipRows.includes(seatId.charAt(0))) {
        vipCount += 1;
      } else {
        classicCount += 1;
      }
      subtotal += getSeatPrice(basePrice, seatId, categoryId);
    });

    subtotal = roundCurrency(subtotal);
    const serviceFee = roundCurrency(subtotal * CONFIG.serviceFeeRate);
    const gst = roundCurrency(subtotal * CONFIG.gstRate);
    const grandTotal = roundCurrency(subtotal + serviceFee + gst);

    return {
      classicCount,
      vipCount,
      classicUnit: basePrice,
      vipUnit: basePrice + meta.vipSurcharge,
      subtotal,
      serviceFee,
      gst,
      grandTotal
    };
  };

  const generateBookingId = (dateObj = new Date()) => {
    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const day = String(dateObj.getDate()).padStart(2, '0');
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let suffix = '';
    for (let i = 0; i < 4; i += 1) {
      suffix += alphabet.charAt(Math.floor(Math.random() * alphabet.length));
    }
    return `BMS-${year}${month}${day}-${suffix}`;
  };

  const resetAllDemoData = () => {
    writeJson(localStorage, STORAGE_KEYS.events, DEFAULT_EVENTS);
    writeJson(localStorage, STORAGE_KEYS.venues, DEFAULT_VENUES);
    writeJson(localStorage, STORAGE_KEYS.allBookings, []);
    try {
      sessionStorage.removeItem(STORAGE_KEYS.lastBooking);
    } catch {
      // Ignore
    }
  };

  window.BMSStore = Object.freeze({
    CONFIG,
    STORAGE_KEYS,
    CATEGORY_META,
    initTheme,
    formatCurrency,
    formatUnitPrice,
    roundCurrency,
    getAuthSession,
    setAuthSession,
    clearAuthSession,
    getAllCategories,
    getCategoryMeta,
    getAllEvents,
    saveAllEvents,
    getEventsByCategory,
    getAllVenues,
    saveAllVenues,
    getVenuesByCategory,
    getAllBookings,
    addBooking,
    removeBooking,
    getLastBooking,
    getBookedSeatsForShow,
    getSeatPrice,
    calculateSeatOrder,
    generateBookingId,
    resetAllDemoData
  });
})();
