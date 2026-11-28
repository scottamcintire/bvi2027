/* =====================================================================
   BVI 2027 · ANDIAMO TUTTI — trip content (PUBLIC-SAFE)
   ---------------------------------------------------------------------
   This is the one file to edit for itinerary, menus, drinks and dates.
   Everything here can appear on a public page, so it deliberately
   contains NO traveler names, flight numbers, lodging details, booking
   links, allergy disclosures, contact details or financial info.

   Guest-only details live in  private/guest.js  (never committed) and
   are merged in only for the guest build. See README.md.

   Plain JavaScript object: keep quotes and commas tidy. After editing,
   run  python3 tools/build.py  and open dist/guest/index.html to check.
   ===================================================================== */

window.TRIP = {
  meta: {
    brand: "BVI 2027",
    yacht: "Andiamo Tutti",
    tagline: "",
    place: "British Virgin Islands",
    datesLabel: "January 5–10, 2027",
    datesShort: "Jan 5–10",
    // All countdown maths uses BVI local time: America/Tortola, UTC−04:00, no daylight saving.
    utcOffsetHours: -4,
    charterStart: "2027-01-05", // countdown target: midnight starting this BVI calendar day
    charterEnd: "2027-01-10",   // last charter day (inclusive)
    travelDay: "2027-01-03",    // secondary countdown
    nights: 5,
    guests: 6
  },

  yacht: {
    name: "Andiamo Tutti",
    model: "2023 Leopard 50",
    cabins: 3,
    guests: 6,
    style: "Private crewed charter · all-inclusive with crew and chef",
    galleryUrl: "https://www.ritzycharters.com/yacht/5736/andiamo-tutti",
    galleryAltUrl: "https://mybvicharter.com/yacht/crewed-yacht/andiamo-tutti-50-ft-leopard/",
    // Drop an APPROVED photo of Andiamo Tutti at docs/assets/img/hero.jpg (about 2400px wide)
    // and set heroImage to "assets/img/hero.jpg". Until then the illustrated hero is used.
    heroImage: "assets/img/hero-aerial.webp",
    heroImageAlt: "Andiamo Tutti, a Leopard 50 catamaran, at anchor in the British Virgin Islands"
  },

  /* ------------------------------------------------------------------
     GUEST SUGGESTIONS — Google Form (responses go to an owner-only Sheet)
     formId:        the long id in https://docs.google.com/forms/d/e/<formId>/viewform
     categoryEntry: the pre-fill key for the Category question, e.g. "entry.1234567890"
     Leave formId as null to show the honest "not connected yet" state.
     ------------------------------------------------------------------ */
  suggestions: {
    formId: null,
    categoryEntry: null,
    categories: [
      "Breakfast", "Lunch", "Dinner", "Dessert", "Snacks/Appetizers",
      "Beer", "Wine", "Cocktails", "Non-alcoholic", "Itinerary/Activities", "Other"
    ]
  },

  /* ------------------------------------------------------------------
     PROPOSED SAILING ITINERARY — captain and weather dependent.
     lat/lon are approximate anchorage positions for the schematic map.
     ------------------------------------------------------------------ */
  itinerary: [
    {
      day: 1, date: "2027-01-05", label: "Tue · Jan 5",
      place: "Norman Island", anchorage: "The Bight",
      underway: "~1–1.5 hr",
      lead: "Welcome aboard, then a short first hop across the channel to a sheltered, storied bay.",
      highlights: [
        "Welcome aboard Andiamo Tutti",
        "Lunch aboard, depending on boarding time",
        "Snorkel the Norman Island Caves",
        "Sunset and dinner aboard"
      ],
      optional: ["The Willy T floating bar"],
      lat: 18.3147, lon: -64.6188
    },
    {
      day: 2, date: "2027-01-06", label: "Wed · Jan 6",
      place: "Cooper Island", anchorage: "Manchioneel Bay",
      underway: "~1.5–2 hr",
      lead: "Reef mornings, beach-club evenings.",
      highlights: [
        "Snorkel The Indians",
        "Swim and paddleboard",
        "Cocktails at Cooper Island Beach Club",
        "Sunset"
      ],
      optional: ["Salt Island and the wreck of the RMS Rhone, if conditions and activity suitability allow"],
      lat: 18.3859, lon: -64.5118
    },
    {
      day: 3, date: "2027-01-07", label: "Thu · Jan 7",
      place: "Virgin Gorda", anchorage: "North Sound",
      underway: "~2–3 hr",
      lead: "An early start for the granite grottoes, then on to the island's great sheltered sound.",
      highlights: [
        "Early visit to The Baths — granite grottoes and Devil's Bay",
        "Saba Rock",
        "Bitter End Yacht Club",
        "Dinner aboard"
      ],
      optional: ["Tarpon feeding, subject to schedule"],
      note: "If sea conditions prevent safe water access at The Baths, land access via Spanish Town.",
      lat: 18.5031, lon: -64.3578
    },
    {
      day: 4, date: "2027-01-08", label: "Fri · Jan 8",
      place: "Marina Cay", anchorage: "or a sheltered nearby anchorage",
      underway: "~1.5–2 hr",
      lead: "The flexible day — slow, quiet and entirely ours.",
      highlights: [
        "Quiet water sports",
        "A slow lunch",
        "Relaxation",
        "Private chef dinner"
      ],
      optional: ["Reef snorkeling at The Dogs"],
      note: "Flexible day.",
      lat: 18.4610, lon: -64.5253
    },
    {
      day: 5, date: "2027-01-09", label: "Sat · Jan 9",
      place: "Jost Van Dyke", anchorage: "Great Harbour",
      underway: "~2–3 hr",
      lead: "Barefoot bars, white sand and the original Painkiller.",
      highlights: [
        "Final dinner aboard"
      ],
      optional: [
        "Monkey Point",
        "Sandy Spit",
        "White Bay and a Soggy Dollar Painkiller",
        "Foxy's, if desired"
      ],
      note: "We may spend the final night in Soper's Hole instead if the next morning's transfer requires it.",
      lat: 18.4430, lon: -64.7513
    },
    {
      day: 6, date: "2027-01-10", label: "Sun · Jan 10",
      place: "West End", anchorage: "Return to Tortola",
      underway: "~45–60 min",
      lead: "Early breakfast and a gentle return.",
      highlights: [
        "Early breakfast",
        "Disembarkation",
        "Transfer coordinated for flights"
      ],
      optional: [],
      note: "About 45–60 minutes underway if departing Great Harbour. Captain to optimize the actual route and timing.",
      lat: 18.3875, lon: -64.7013
    }
  ],

  itineraryNotes: [
    "Proposed route — captain and weather dependent, not a confirmed schedule.",
    "Underway times are rough estimates that exclude stops and may vary.",
    "Anegada is skipped on this five-night charter."
  ],

  // Departure / return point and optional stops (approximate) for the map.
  mapPlaces: {
    start: { name: "West End · Soper's Hole", lat: 18.3875, lon: -64.7013 },
    stops: [
      { name: "The Indians", lat: 18.3280, lon: -64.6270, side: "w" },
      { name: "RMS Rhone", lat: 18.3667, lon: -64.5367, side: "w" },
      { name: "The Baths", lat: 18.4294, lon: -64.4454, side: "w" },
      { name: "The Dogs", lat: 18.4850, lon: -64.4640, side: "n" },
      { name: "Monkey Point", lat: 18.4705, lon: -64.5820, side: "n" },
      { name: "Sandy Spit", lat: 18.4497, lon: -64.7085, side: "e" },
      { name: "White Bay", lat: 18.4426, lon: -64.7640, side: "s" }
    ]
  },

  /* ------------------------------------------------------------------
     FOOD — source of truth: BVI_Food_Preferences_Revised.pdf
     Proposed only; chef creativity encouraged.
     ------------------------------------------------------------------ */
  food: {
    intro: "Five nights of relaxed breakfasts, light lunches, sunset appetizers and elevated dinners aboard. We expect to dine aboard for essentially all meals — beach bars are for drinks and exploring. Fresh Caribbean-inspired dishes, quality meats, fresh produce, homemade desserts and the chef's signature creations are very welcome.",
    rhythm: [
      { time: "Early", title: "Coffee", text: "Ready for early risers." },
      { time: "~8:30 AM", title: "Breakfast", text: "Alternating lighter and cooked mornings." },
      { time: "~12:30–1:00", title: "Light lunch", text: "Fresh, bright and easy." },
      { time: "Sunset", title: "Hors d'oeuvres", text: "Rotating appetizers with cocktails." },
      { time: "~7:00–7:30 PM", title: "Dinner", text: "Upscale, Caribbean-inspired, with dessert." }
    ],
    rhythmNote: "All meal times are flexible around each day's plans.",
    breakfast: {
      groups: [
        { name: "Fresh", items: ["Tropical fruit", "Berries", "Greek yogurt", "Granola", "Oatmeal"] },
        { name: "From the stove", items: ["Eggs Benedict", "Omelets", "Breakfast sandwiches", "Bacon", "Sausage"] },
        { name: "Griddle & bakery", items: ["French toast", "Pancakes", "Waffles", "Pastries", "Muffins"] }
      ],
      also: "Good coffee and fresh juices. Alternate lighter and cooked breakfasts."
    },
    lunch: [
      "Blackened fish tacos with mango salsa",
      "Grilled chicken Caesar salad",
      "Grilled mahi-mahi sandwiches",
      "Mediterranean chicken wraps",
      "Tuna poke bowls, if appropriate",
      "Gourmet sandwiches",
      "Caribbean jerk chicken salad"
    ],
    proteins: ["Mahi-mahi", "Tuna", "Snapper or grouper (if tolerated)", "Filet mignon", "Chicken", "Pork tenderloin"],
    sides: ["Grilled asparagus", "Brussels sprouts", "Green beans", "Caesar salad", "Mediterranean salad", "Seasonal vegetables", "Roasted potatoes", "Coconut rice"],
    snacks: {
      everyday: ["Chips, salsa and guacamole", "Nuts", "Fruit", "Hummus and pita", "Cheese and crackers", "Cookies"],
      sunset: ["Charcuterie", "Bruschetta", "Caprese skewers", "Seared tuna bites (if tolerated)"],
      note: "A rotating selection of freshly prepared appetizers for sunset cocktails."
    },
    dinners: [
      { key: "jan5", date: "Tue, Jan 5", dish: "Grilled mahi-mahi", with: "mango salsa and coconut rice" },
      { key: "jan6", date: "Wed, Jan 6", dish: "Filet mignon", with: "roasted potatoes and asparagus" },
      { key: "jan7", date: "Thu, Jan 7", dish: "Caribbean-style grilled snapper or grouper", with: "vegetables and rice" },
      { key: "jan8", date: "Fri, Jan 8", dish: "Pan-seared chicken or finfish", with: "over lemon-herb risotto" },
      { key: "jan9", date: "Sat, Jan 9", dish: "Filet and grilled mahi-mahi", with: "or the chef's signature dinner" }
    ],
    desserts: ["Key lime pie", "Crème brûlée", "Chocolate lava cake", "Cheesecake", "Homemade ice cream", "Sorbet", "Warm brownies"],
    dessertNote: "Served with dinner.",
    dietaryNote: "Dietary needs or allergies? Please send them privately to the organizer — not through the suggestion form — so they reach the chef directly."
  },

  /* ------------------------------------------------------------------
     DRINKS — source of truth: BVI_Beverage_Preferences_Revised.pdf
     Split is a provisioning preference draft for group review, not a target.
     ------------------------------------------------------------------ */
  drinks: {
    intro: "An all-inclusive standard bar, stocked to the group's taste. If a requested brand isn't available, the crew will find the closest alternative.",
    split: [
      { name: "Beer", pct: 40 },
      { name: "Liquor & cocktails", pct: 40 },
      { name: "Wine", pct: 20 }
    ],
    splitNote: "Relative stocking preference — a draft for group review, not a consumption target.",
    signature: {
      name: "Painkiller",
      kicker: "The BVI classic",
      text: "Dark rum, pineapple, orange and cream of coconut, finished with fresh nutmeg — the drink most associated with these islands, and the Soggy Dollar Bar on Jost Van Dyke."
    },
    cocktails: [
      { name: "Painkiller", note: "The BVI classic", featured: true },
      { name: "Mudslide", note: "Vodka, Irish cream, coffee liqueur" },
      { name: "Bloody Mary", note: "Vodka and Bloody Mary mix" },
      { name: "Margarita", note: "Blanco tequila, triple sec, lime" },
      { name: "Caribbean rum punch", note: "Dark and white rum" },
      { name: "Mojito", note: "White rum and fresh lime" },
      { name: "Aperol spritz", note: "With Prosecco" },
      { name: "Gin & tonic", note: "Crisp and simple" },
      { name: "Frosé", note: "If possible — subject to crew capability", maybe: true }
    ],
    beer: ["Corona", "Michelob Ultra", "Local Caribbean lager", "American pale ale"],
    spirits: ["Dark rum", "White rum", "Vodka", "Blanco tequila", "Gin", "Bourbon", "Irish cream", "Coffee liqueur", "Triple sec"],
    spiritsNote: "Bloody Mary mix as needed.",
    wine: [
      { name: "Sauvignon Blanc", note: "White" },
      { name: "Pinot Grigio", note: "White" },
      { name: "Prosecco", note: "Glera" },
      { name: "Rosé", note: "For frosé, if available" }
    ],
    wineRegions: "New Zealand, Italy, France, California (or similar)",
    wineNote: "No red wine requested.",
    barNote: "Standard included bar and wines — no premium upgrades without approval.",
    nonAlcoholic: [
      "Purified still water", "Sparkling water", "Diet Coke", "Coke", "Sprite", "Ginger ale",
      "Lemon & lime seltzer", "Club soda", "Lemonade", "Iced tea", "Orange juice", "Cranberry juice",
      "Fresh lime", "Coffee (regular & decaf)", "Milk", "Electrolyte drinks", "Celsius (peach & orange)"
    ],
    waterNote: "Most crewed yachts avoid single-use plastic and make fresh purified water aboard."
  },

  /* ------------------------------------------------------------------
     TRAVEL — public summary only. Exact flights, transfers and lodging
     are guest-only (private/guest.js).
     ------------------------------------------------------------------ */
  travelPublic: [
    { date: "Jan 3", title: "Travel day", text: "Fly to the Virgin Islands and settle in on Tortola." },
    { date: "Jan 5", title: "Charter begins", text: "Board Andiamo Tutti in the West End area of Tortola." },
    { date: "Jan 10", title: "Charter ends", text: "Morning disembarkation and transfers home." }
  ],
  travelPublicNote: "Exact flights, transfers and lodging are shared privately with guests."
};
