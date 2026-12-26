const BASE_IMG_URL = "https://balloonmasters.github.io/balloonmasters/";

window.BM_DEFAULT_DATA = {
  brand: {
    name: "Vigu Celebration",
    tagline: "Private Theatre & Event Atelier",
    logoMonogram: "VC",
    logoUrl: "",
    phoneRaw: "916360411377",
    phoneDisplay: "+91 63604 11377",
    email: "",
    location: "Private Theatre Lounge & On-Site Event Decor",
    instagramHandle: "@balloon__masters",
    instagramUrl: "https://www.instagram.com/balloon__masters?utm_source=qr&igsh=MTR5bjVzY3F3eTV5Zg==",
    experienceYears: "6+ Years",
    ratingText: "5.0★ Avg Rating",
    heroTitle: "Private Theatre & Bespoke Celebrations",
    heroSubtitle: "Celebrate inside our luxury private mini-cinema suites with 4K projection, custom balloon arches, and candlelit styling—or book our decorators to transform your home or banquet hall.",
    footerDescription: "Private celebration theatre suites, luxury balloon artistry, themed birthday worlds, traditional florals, and corporate event styling. Trusted by thousands of happy hosts with a 5.0★ average rating.",
    marqueeItems: [
      "Private Theatre & Mini-Cinema Suites",
      "Romantic Proposal & Birthday Screenings",
      "Customized Balloon Decorations",
      "6+ Years Experience & 5.0★ Avg Rating",
      "Same-Day Setup Available",
      "Haldi, Mehndi & Traditional Florals"
    ]
  },

  theatreSuites: [
    {
      id: "suite-vigu-private",
      badge: "INTIMATE PRIVATE THEATRE • SAMPLE PREVIEW",
      title: "Vigu Cozy Private Theatre",
      capacity: "2 – 6 Guests",
      duration: "3 Hours Private Slot",
      description: "Our intimate private mini-cinema crafted for surprise birthdays, romantic proposals, anniversaries, and cozy movie nights—styled exclusively for your celebration.",
      inclusions: [
        "4K private cinema screening with custom welcome message",
        "Balloon arch, LED marquee & rose-petal / candle styling",
        "Dedicated cake & celebration table arrangement",
        "Customizable decor theme for birthday, anniversary, or proposal"
      ],
      price: 2499,
      mrp: 3499,
      img: "./assets/theatre-celebration.jpg"
    }
  ],

  offers: [
    {
      id: "offer-theatre-combo",
      active: true,
      badge: "PRIVATE THEATRE SPECIAL",
      title: "Theatre Suite + Custom Balloon Arch Bundle",
      description: "Book any Private Theatre celebration slot and add custom name marquee, cake table styling, or candid photography at special bundle pricing.",
      promoCode: "VIGUTHEATRE",
      ctaText: "Claim Theatre Offer",
      img: "./assets/theatre-celebration.jpg"
    },
    {
      id: "offer-same-day",
      active: true,
      badge: "LIMITED TIME OFFER",
      title: "Celebrate Today — Same-Day & Express Setup",
      description: "Planning a last-minute birthday or anniversary surprise at home or in our theatre lounge? Lock priority same-day crew dispatch.",
      promoCode: "EXPRESSVC",
      ctaText: "Claim Express Slot",
      img: `${BASE_IMG_URL}firstpage/card1.jpg`
    }
  ],

  occasions: [
    { title: "Private Theatre", img: "./assets/theatre-celebration.jpg", target: "#private-theatre" },
    { title: "Same Day Decor", img: `${BASE_IMG_URL}firstpage/card1.jpg`, target: "#cat-kids-birthday" },
    { title: "Diwali Special", img: `${BASE_IMG_URL}firstpage/card1_1.jpg`, target: "#cat-haldi-house" },
    { title: "Birthday Decor", img: `${BASE_IMG_URL}firstpage/card1_2.jpg`, target: "#cat-kids-birthday" },
    { title: "Kids Birthday", img: `${BASE_IMG_URL}firstpage/card1_3.jpg`, target: "#cat-themes" },
    { title: "Welcome Baby", img: `${BASE_IMG_URL}firstpage/card2.jpg`, target: "#cat-baby" },
    { title: "House Warming", img: `${BASE_IMG_URL}firstpage/card2_1.jpg`, target: "#cat-housewarming" },
    { title: "Haldi & Mehndi", img: `${BASE_IMG_URL}firstpage/card2_2.jpg`, target: "#cat-haldi-house" },
    { title: "Anniversary", img: `${BASE_IMG_URL}firstpage/card2_3.jpg`, target: "#cat-anniversary" },
    { title: "Commercial Events", img: `${BASE_IMG_URL}firstpage/card3.jpg`, target: "#portfolio" },
    { title: "Corporate Events", img: `${BASE_IMG_URL}firstpage/card3_1.jpg`, target: "#portfolio" },
    { title: "Games & Activities", img: `${BASE_IMG_URL}firstpage/card3_2.jpg`, target: "#cat-addons" },
    { title: "Photo & Return Gifts", img: `${BASE_IMG_URL}firstpage/card3_3.jpg`, target: "#cat-addons" }
  ],

  categories: [
    {
      id: "cat-kids-birthday",
      title: "Kids & Birthday Decorations",
      eyebrow: "MOST POPULAR",
      items: [
        { title: "Basic Birthday Balloon Decoration", price: 1399, mrp: 2000, img: `${BASE_IMG_URL}group/kids.jpeg` },
        { title: "Multi-Color Balloon Celebration", price: 1799, mrp: 2500, img: `${BASE_IMG_URL}group/kids1.jpeg` },
        { title: "Basic Butterfly Ring Decoration", price: 3499, mrp: 7000, img: `${BASE_IMG_URL}group/kids4.jpeg` },
        { title: "Gold Panel Premium Decoration", price: 4999, mrp: 7000, img: `${BASE_IMG_URL}group/kids2.jpeg` },
        { title: "Premium Birthday Backdrop Design", price: 5499, mrp: 8000, img: `${BASE_IMG_URL}group/kids3.jpeg` },
        { title: "18th Milestone Premium Decoration", price: 12999, mrp: 18000, img: `${BASE_IMG_URL}group/kids5.jpeg` }
      ]
    },
    {
      id: "cat-themes",
      title: "Curated Theme Installations",
      eyebrow: "STORYBOOK WORLDS",
      items: [
        { title: "Princess Theme Decoration", price: 2999, mrp: 5000, img: `${BASE_IMG_URL}group/theme.jpeg` },
        { title: "Space Explorer Theme Decoration", price: 5499, mrp: 8000, img: `${BASE_IMG_URL}group/theme1.jpeg` },
        { title: "Cocomelon Premium Decoration", price: 11999, mrp: 18000, img: `${BASE_IMG_URL}group/theme3.jpeg` },
        { title: "Mickey Mouse Premium Decoration", price: 13000, mrp: 20000, img: `${BASE_IMG_URL}group/theme5.jpeg` },
        { title: "1st Year Butterfly Theme Backdrop", price: 16999, mrp: 25000, img: `${BASE_IMG_URL}group/theme2.jpeg` },
        { title: "Butterfly High-Level Grand Setup", price: 29999, mrp: 40000, img: `${BASE_IMG_URL}group/theme4.jpeg` }
      ]
    },
    {
      id: "cat-anniversary",
      title: "Anniversary & Romantic Setups",
      eyebrow: "INTIMATE & GOLDEN",
      items: [
        { title: "Simple Anniversary Room Decoration", price: 2299, mrp: 3000, img: `${BASE_IMG_URL}group/anniversary10.jpeg` },
        { title: "Medium Anniversary Decoration", price: 2999, mrp: 3700, img: `${BASE_IMG_URL}group/anniversary11.jpeg` },
        { title: "Rose Petals Anniversary Decoration", price: 3799, mrp: 4500, img: `${BASE_IMG_URL}group/anniversary6.jpeg` },
        { title: "Amazing Anniversary Backdrop", price: 3999, mrp: 4500, img: `${BASE_IMG_URL}group/anniversary3.jpeg` },
        { title: "Romantic Canopy Anniversary Setup", price: 4499, mrp: 6000, img: `${BASE_IMG_URL}group/anniversary2.jpeg` },
        { title: "50th Golden Anniversary Backdrop", price: 9999, mrp: 12000, img: `${BASE_IMG_URL}group/anniversary7.jpeg` }
      ]
    },
    {
      id: "cat-baby",
      title: "Oh Baby & Baby Shower",
      eyebrow: "WELCOME LITTLE ONE",
      items: [
        { title: "Welcome Baby Arch Decoration", price: 2199, mrp: 3000, img: `${BASE_IMG_URL}group/birthday6.jpeg` },
        { title: "Welcome Baby Simple Decoration", price: 2799, mrp: 3500, img: `${BASE_IMG_URL}group/birthday1.jpeg` },
        { title: "Naming Ceremony Decoration", price: 5499, mrp: 8000, img: `${BASE_IMG_URL}group/birthday3.jpeg` },
        { title: "Baby Shower Ring Decoration", price: 6499, mrp: 10000, img: `${BASE_IMG_URL}group/birthday2.jpeg` },
        { title: "Dazzling Oh Baby Backdrop", price: 8499, mrp: 12000, img: `${BASE_IMG_URL}group/birthday.jpeg` },
        { title: "Baptism Premium Decoration", price: 14999, mrp: 20000, img: `${BASE_IMG_URL}group/birthday5.jpeg` }
      ]
    },
    {
      id: "cat-haldi-house",
      title: "Haldi & Mehndi Celebrations",
      eyebrow: "FESTIVE TRADITION",
      items: [
        { title: "Classic Haldi / Mehndi Setup", price: 5999, mrp: 8000, img: `${BASE_IMG_URL}group/haldi5.jpeg` },
        { title: "Floral Marigold Haldi Backdrop", price: 6999, mrp: 9000, img: `${BASE_IMG_URL}group/haldi6.jpeg` },
        { title: "Festive Courtyard Haldi Decor", price: 7999, mrp: 10000, img: `${BASE_IMG_URL}group/haldi1.jpeg` },
        { title: "Signature Haldi / Mehndi Stage", price: 9999, mrp: 15000, img: `${BASE_IMG_URL}group/haldi3.jpeg` },
        { title: "Premium Haldi / Mehndi Pavilion", price: 19999, mrp: 25000, img: `${BASE_IMG_URL}group/haldi2.jpeg` },
        { title: "Luxury Haldi / Mehndi Grand Stage", price: 21999, mrp: 28000, img: `${BASE_IMG_URL}group/haldi4.jpeg` }
      ]
    },
    {
      id: "cat-housewarming",
      title: "Traditional House Warming & Florals",
      eyebrow: "SACRED BEGINNINGS",
      items: [
        { title: "New Building Flower Decoration", price: null, mrp: null, img: `${BASE_IMG_URL}group/House.jpeg` },
        { title: "Entrance & House Warming Decor", price: null, mrp: null, img: `${BASE_IMG_URL}group/House2.jpeg` },
        { title: "Traditional Pooja Room Florals", price: null, mrp: null, img: `${BASE_IMG_URL}group/House3.jpeg` },
        { title: "Traditional House Warming Chapra", price: null, mrp: null, img: `${BASE_IMG_URL}group/House4.jpeg` },
        { title: "Premium House Warming Chapra", price: null, mrp: null, img: `${BASE_IMG_URL}group/House5.jpeg` },
        { title: "Luxury Entrance Flower Decoration", price: null, mrp: null, img: `${BASE_IMG_URL}group/House6.jpeg` }
      ]
    },
    {
      id: "cat-addons",
      title: "Photography, Games & Live Counters",
      eyebrow: "COMPLETE PARTY EXPERIENCES",
      items: [
        { title: "Bespoke Balloon Artistry", price: null, mrp: null, img: `${BASE_IMG_URL}secondPage/firstSlideMain.jpeg` },
        { title: "Candid Event Photography", price: null, mrp: null, img: `${BASE_IMG_URL}secondPage/secondSlide.jpg` },
        { title: "All Kids Activities Zone", price: null, mrp: null, img: `${BASE_IMG_URL}secondPage/thirdSlide.jpeg` },
        { title: "Fun Entertainers & Mascots", price: null, mrp: null, img: `${BASE_IMG_URL}secondPage/fourthSlide.jpeg` },
        { title: "Live Eateries & Snack Stalls", price: null, mrp: null, img: `${BASE_IMG_URL}secondPage/fifthSlide.jpeg` },
        { title: "Carnival Games Stalls", price: null, mrp: null, img: `${BASE_IMG_URL}secondPage/sixthSlide.jpeg` },
        { title: "Fun Party Activities & Hosts", price: null, mrp: null, img: `${BASE_IMG_URL}secondPage/sevenSlide.jpeg` }
      ]
    }
  ],

  signaturePackages: [
    {
      badge: "SIGNATURE",
      title: "Butterfly Grand Atelier",
      description: "Our highest-tier bespoke birthday installation featuring layered pastel organic arches, 3D butterfly accents, custom neon signage, and pedestal styling.",
      inclusions: [
        "Full-width organic pastel balloon & arch installation",
        "Custom name board & illuminated celebration signage",
        "Themed cake pedestals, florals & butterfly props",
        "3–5 hour professional crew setup & next-day pickup"
      ],
      price: 29999,
      img: `${BASE_IMG_URL}group/theme4.jpeg`
    },
    {
      badge: "FESTIVE FAVORITE",
      title: "Luxury Haldi & Mehndi Stage",
      description: "A vibrant traditional courtyard centerpiece blending lush marigold blooms, draped canopy textures, and seating styling for unforgettable family rituals.",
      inclusions: [
        "Grand floral backdrop with cascading marigold garlands",
        "Styled brass & floral accents for bride/groom seating",
        "Coordinated ambient lighting & entrance highlights",
        "Custom color palette tailored to your attire"
      ],
      price: 21999,
      img: `${BASE_IMG_URL}group/haldi4.jpeg`
    },
    {
      badge: "MILESTONE EDIT",
      title: "50th Golden Anniversary Backdrop",
      description: "An elevated champagne-and-gold celebration frame honoring five decades of togetherness with refined typography and warm ambient glow.",
      inclusions: [
        "Metallic gold & ivory layered balloon ring backdrop",
        "Custom '50th Anniversary' marquee & floral accents",
        "Warm fairy-light & pedestal photo-zone styling",
        "Available for both indoor halls & home lounges"
      ],
      price: 9999,
      img: `${BASE_IMG_URL}group/anniversary7.jpeg`
    }
  ],

  portfolio: [
    { img: "./assets/theatre-celebration.jpg", category: "theatre", label: "Private Theatre", title: "Vigu Cozy Private Theatre (Sample Preview)" },

    { img: `${BASE_IMG_URL}final/1.jpg`, category: "birthday", label: "Birthday Decorations", title: "Organic Pastel Arch & Neon Backdrop" },
    { img: `${BASE_IMG_URL}final/5.jpg`, category: "birthday", title: "Milestone Ring & Balloon Garland", label: "Birthday Decorations" },
    { img: `${BASE_IMG_URL}final/12.jpg`, category: "birthday", title: "Themed Kids Birthday World", label: "Birthday Decorations" },
    { img: `${BASE_IMG_URL}final/18.jpg`, category: "birthday", title: "Gold & Ivory Celebration Frame", label: "Birthday Decorations" },
    { img: `${BASE_IMG_URL}final/24.jpg`, category: "birthday", title: "First Birthday Pastel Installation", label: "Birthday Decorations" },
    { img: `${BASE_IMG_URL}final/32.jpg`, category: "birthday", title: "Custom Character Backdrop Setup", label: "Birthday Decorations" },
    { img: `${BASE_IMG_URL}final/40.jpg`, category: "birthday", title: "Evening Shimmer & Balloon Stage", label: "Birthday Decorations" },
    { img: `${BASE_IMG_URL}final/48.jpg`, category: "birthday", title: "Grand Banquet Birthday Arch", label: "Birthday Decorations" },

    { img: `${BASE_IMG_URL}final/nail1.jpg`, category: "entertainment", title: "Kids Art & Activity Corner", label: "Entertainments" },
    { img: `${BASE_IMG_URL}final/nail4.jpg`, category: "entertainment", title: "Interactive Party Games & Hosts", label: "Entertainments" },
    { img: `${BASE_IMG_URL}final/nail8.jpg`, category: "entertainment", title: "Fun Mascot & Kids Engagement", label: "Entertainments" },
    { img: `${BASE_IMG_URL}final/nail12.jpg`, category: "entertainment", title: "Carnival Stall & Nail Art Bar", label: "Entertainments" },
    { img: `${BASE_IMG_URL}final/nail16.jpg`, category: "entertainment", title: "Live Party Entertainment Zone", label: "Entertainments" },
    { img: `${BASE_IMG_URL}final/nail20.jpg`, category: "entertainment", title: "Themed Activity Booth Setup", label: "Entertainments" },

    { img: `${BASE_IMG_URL}final/g1.jpg`, category: "flowers", title: "Traditional Marigold Entrance Decor", label: "Flower Decorations" },
    { img: `${BASE_IMG_URL}final/g3.jpg`, category: "flowers", title: "Sacred Pooja Room Floral Styling", label: "Flower Decorations" },
    { img: `${BASE_IMG_URL}final/g6.jpg`, category: "flowers", title: "Heritage House Warming Chapra", label: "Flower Decorations" },
    { img: `${BASE_IMG_URL}final/g9.jpg`, category: "flowers", title: "Festive Floral Staircase & Doorway", label: "Flower Decorations" },
    { img: `${BASE_IMG_URL}final/g12.jpg`, category: "flowers", title: "Fresh Blossom Haldi Pavilion", label: "Flower Decorations" },
    { img: `${BASE_IMG_URL}final/g14.jpg`, category: "flowers", title: "Grand Traditional Courtyard Florals", label: "Flower Decorations" },

    { img: `${BASE_IMG_URL}final/c1.jpg`, category: "corporate", title: "Corporate Brand Launch Arch", label: "Corporate / Private" },
    { img: `${BASE_IMG_URL}final/c5.jpg`, category: "corporate", title: "Commercial Storefront Balloon Pillars", label: "Corporate / Private" },
    { img: `${BASE_IMG_URL}final/c9.jpg`, category: "corporate", title: "Office Milestone & Team Celebration", label: "Corporate / Private" },
    { img: `${BASE_IMG_URL}final/c14.jpg`, category: "corporate", title: "Private Gala Entrance Styling", label: "Corporate / Private" },
    { img: `${BASE_IMG_URL}final/c18.jpg`, category: "corporate", title: "Showroom Opening Balloon Canopy", label: "Corporate / Private" },
    { img: `${BASE_IMG_URL}final/c21.jpg`, category: "corporate", title: "Executive Event Stage & Branding", label: "Corporate / Private" }
  ]
};

window.BM_DATA = window.BM_DEFAULT_DATA;
