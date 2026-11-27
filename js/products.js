/* =========================================================
   HomisePro product catalog
   Edit this file to add / change products. Prices in USD.
   Images: Unsplash (free to use under the Unsplash License).
   Replace with your own product photography before launch.
   ========================================================= */
(function () {
  var U = function (id, w, extra) {
    return "https://images.unsplash.com/" + id + "?auto=format&fit=crop&w=" + (w || 900) + "&q=75" + (extra || "");
  };
  // gallery helper: main shot + two detail crops of the same photo
  var G = function (id) {
    return [
      U(id, 1100),
      U(id, 1100, "&crop=focalpoint&fp-x=.35&fp-y=.55&fp-z=1.7"),
      U(id, 1100, "&crop=focalpoint&fp-x=.65&fp-y=.4&fp-z=2.2")
    ];
  };

  window.HP_CATEGORIES = {
    ceramics: { name: "Ceramics", blurb: "Vases & vessels, hand-finished" },
    textiles: { name: "Textiles", blurb: "Throws & pillows to sink into" },
    candles: { name: "Candles", blurb: "Slow-burning, clean scents" },
    wall: { name: "Wall & Mirrors", blurb: "Light-bouncing statement pieces" }
  };

  window.HP_PRODUCTS = [
    {
      id: "sienna-terracotta-amphora",
      name: "Sienna Terracotta Amphora",
      cat: "ceramics",
      price: 68, compareAt: null, badge: "Bestseller",
      img: U("photo-1729625561980-be4546863105"),
      gallery: G("photo-1729625561980-be4546863105"),
      short: "A hand-thrown terracotta vessel with a Mediterranean silhouette and a raw, sun-baked finish.",
      desc: "Thrown on the wheel and left unglazed, the Sienna Amphora carries every mark of the maker's hands. Its warm earthen tone softens shelves, mantels and entry consoles, and it looks just as good empty as it does holding dried pampas or olive branches.",
      details: ["Unglazed terracotta, hand-thrown", "Approx. 14\" H × 8\" W", "Decorative use; not watertight", "Each piece varies slightly in tone and shape"],
      care: "Dust with a soft dry cloth. Keep away from standing water."
    },
    {
      id: "dune-sculpted-vase-trio",
      name: "Dune Sculpted Vase Trio",
      cat: "ceramics",
      price: 89, compareAt: 110, badge: "Sale",
      img: U("photo-1699662051194-3ad962273048"),
      gallery: G("photo-1699662051194-3ad962273048"),
      short: "Three matte stoneware forms in graduated heights — styled together or scattered room to room.",
      desc: "Inspired by mid-century studio pottery, the Dune trio pairs soft curves with a chalky matte glaze. Group all three on a sideboard for an instant vignette, or split them up across a bookshelf.",
      details: ["Matte-glazed stoneware", "Set of 3: 6\", 8\" and 10\" tall", "Glazed interior holds water", "Felt pads on base to protect surfaces"],
      care: "Hand wash with mild soap. Not dishwasher safe."
    },
    {
      id: "atelier-bud-vase-set",
      name: "Atelier Bud Vase Set",
      cat: "ceramics",
      price: 46, compareAt: null, badge: "New",
      img: U("photo-1758708536134-a40376876836"),
      gallery: G("photo-1758708536134-a40376876836"),
      short: "Small-batch bud vases for a single stem, a sprig of herbs or a wildflower from the walk home.",
      desc: "Our Atelier set brings together petite vessels in complementary glazes. They're made for the windowsill, the nightstand and the dinner table — anywhere a little life helps.",
      details: ["Glazed ceramic", "Set of 3, approx. 4\"–6\" tall", "Watertight", "Colors may vary slightly by batch"],
      care: "Hand wash. Change water every 2–3 days for fresh stems."
    },
    {
      id: "ember-linen-lumbar-pillow",
      name: "Ember Linen Lumbar Pillow",
      cat: "textiles",
      price: 54, compareAt: null, badge: null,
      img: U("photo-1567113463686-c2253e8210db"),
      gallery: G("photo-1567113463686-c2253e8210db"),
      short: "A rust-toned stonewashed linen lumbar that adds instant warmth to a neutral sofa or bed.",
      desc: "Garment-washed for a lived-in softness from day one, the Ember lumbar has a hidden zip and a generously filled insert that keeps its shape. It's the easiest color upgrade in the house.",
      details: ["Cover: 100% stonewashed linen", "14\" × 24\"", "Feather-down blend insert included", "Hidden YKK zipper"],
      care: "Cover machine washable cold, gentle. Tumble dry low or line dry."
    },
    {
      id: "cloud-boucle-cushion-set",
      name: "Cloud Bouclé Cushion Set",
      cat: "textiles",
      price: 129, compareAt: null, badge: null,
      img: U("photo-1615222599276-3d8149bc51ed"),
      gallery: G("photo-1615222599276-3d8149bc51ed"),
      short: "Three plush floor cushions in soft neutrals — for reading corners, meditation or extra guest seating.",
      desc: "Stack them, scatter them, sit on them. The Cloud set is wrapped in a nubby bouclé-style weave with a firm fill that holds up to everyday lounging.",
      details: ["Textured polyester-cotton weave", "Set of 3, each approx. 22\" round × 5\" thick", "Removable zip covers", "Firm high-resilience foam & fiber fill"],
      care: "Spot clean covers, or dry clean."
    },
    {
      id: "hearth-chunky-knit-throw",
      name: "Hearth Chunky Knit Throw",
      cat: "textiles",
      price: 98, compareAt: 124, badge: "Sale",
      img: U("photo-1731399211410-e3ffe1560310"),
      gallery: G("photo-1731399211410-e3ffe1560310"),
      short: "An oversized cable-knit throw built for long winter evenings and Sunday naps.",
      desc: "Heavy, cozy and beautifully textured, the Hearth throw drapes over a sofa arm or the foot of the bed and earns its place every single day from October to April.",
      details: ["Soft cotton-acrylic blend", "50\" × 60\"", "Chunky cable-knit texture", "Available in assorted warm tones"],
      care: "Machine wash cold in a laundry bag, gentle cycle. Lay flat to dry."
    },
    {
      id: "coastline-cotton-throw",
      name: "Coastline Cotton Throw",
      cat: "textiles",
      price: 72, compareAt: null, badge: null,
      img: U("photo-1600369672770-985fd30004eb"),
      gallery: G("photo-1600369672770-985fd30004eb"),
      short: "A breathable woven cotton throw in crisp white and coastal blue — light enough for all seasons.",
      desc: "Woven from soft cotton yarns, the Coastline throw brings a relaxed beach-house feeling to any room. Light enough for summer nights, layerable for winter.",
      details: ["100% cotton", "50\" × 70\"", "Hand-knotted fringe edges", "OEKO-TEX® certified yarns"],
      care: "Machine wash cold. Tumble dry low."
    },
    {
      id: "amber-hour-candle-duo",
      name: "Amber Hour Candle Duo",
      cat: "candles",
      price: 42, compareAt: null, badge: "Gift pick",
      img: U("photo-1643122966676-29e8597257f7"),
      gallery: G("photo-1643122966676-29e8597257f7"),
      short: "Two hand-poured soy candles in amber glass: Cedar & Fig and Smoked Vanilla.",
      desc: "Poured in small batches with a clean-burning soy blend and cotton wicks. Cedar & Fig is green and woody; Smoked Vanilla is warm and gently sweet. Reuse the amber jars when you're done.",
      details: ["Soy wax blend, cotton wick", "2 × 8 oz amber glass jars", "Approx. 45–50 hour burn time each", "Phthalate-free fragrance oils"],
      care: "Trim wick to 1/4\" before each burn. Never leave a burning candle unattended."
    },
    {
      id: "ridge-pillar-candle-set",
      name: "Ridge Pillar Candle Set",
      cat: "candles",
      price: 36, compareAt: null, badge: null,
      img: U("photo-1763888476830-75c71621c0bc"),
      gallery: G("photo-1763888476830-75c71621c0bc"),
      short: "Unscented banded pillars that bring a calm, gallery-like glow to tables and trays.",
      desc: "The Ridge set is unscented, so it plays nicely at the dinner table. Graphic dark bands give a quietly modern look whether lit or not.",
      details: ["Dripless wax blend", "Set of 4 in mixed heights (3\" to 6\")", "Unscented", "Approx. 30–60 hour burn depending on size"],
      care: "Burn on a heat-safe holder. Keep away from drafts, children and pets."
    },
    {
      id: "solstice-wall-mirror",
      name: "Solstice Wall Mirror",
      cat: "wall",
      price: 185, compareAt: null, badge: "Limited",
      img: U("photo-1669767834089-81bafcc9c8e6"),
      gallery: G("photo-1669767834089-81bafcc9c8e6"),
      short: "A minimalist statement mirror that bounces morning light deep into the room.",
      desc: "Hung above a console, a bed or a bathroom vanity, the Solstice mirror makes small rooms feel bigger and bright rooms feel brighter. Arrives ready to hang.",
      details: ["Beveled glass, slim metal frame", "Approx. 24\" across", "Pre-installed hanging hardware", "Ships in reinforced packaging"],
      care: "Clean with glass cleaner sprayed onto a cloth, not directly onto the mirror."
    }
  ];

  window.HP_IMG = {
    hero: U("photo-1546072255-7364230a18ba", 1400),
    heroSmall: U("photo-1588857605868-3d81c9dc8608", 700),
    sofa: U("photo-1558882224-dda166733046", 1200),
    pottery: U("photo-1758708536134-a40376876836", 1200)
  };
})();
