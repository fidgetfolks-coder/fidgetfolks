/* =====================================================================
   FidgetFolks by Stefano — CONTENT FILE
   =====================================================================

   THIS IS THE ONLY FILE A PARENT NEEDS TO EDIT.

   It holds all words, prices, stock labels, product names and glow
   colours. The design lives in css/styles.css. The behaviour lives in
   js/app.js. Keep the commas, quotes and braces as they are.

   HOW TO CHANGE A PRICE
   ---------------------
   Find the product below (search for its name, for example "Mochi").
   Change  price: 1,  to the new number, for example  price: 1.5,
   Use a dot for cents. Do not write the euro sign here.
   If the price is not ready yet, write:  price: null,

   HOW TO CHANGE AVAILABILITY
   --------------------------
   In the same product, change  availability: "In stock",
   to one of these three words:
     "In stock"   -> shows a green "In stock" label
     "Few left"   -> shows an orange "Few left" label
     "Sold out"   -> the Reserve button is switched off

   HOW TO ADD A REAL PHOTO
   -----------------------
   1. Put your photo in the folder  assets/img/products/
      (make it a .webp or .jpg, about 600-900 pixels wide).
   2. In the product below, change  photo: "assets/img/products/xxx.svg"
      to the path of your photo, for example
      photo: "assets/img/products/mochi-squishy.webp",
   3. Change  photoAlt:  to a short description of the photo.
   4. Change  photoNeeded:  to  null  (this removes the placeholder tag).
   5. Change  glow:  to the main colour of the photo (a hex code like
      "#E8798E"). Tip: pick the strongest colour in the photo.

   TEXTS IN [SQUARE BRACKETS] ARE PLACEHOLDERS.
   They are shown on the website on purpose. Replace them when you have
   the real words, photo or price. [Stefano: ...] marks words that
   Stefano must write himself.

   Product words are a first draft. Stefano and a parent should edit
   them. Nothing here makes a medical or therapy claim.
   ===================================================================== */

window.FIDGETFOLKS = {

  /* ------------------------------------------------------------------
     1. PAGE META (used for sharing and structured data)
     ------------------------------------------------------------------ */
  meta: {
    siteName: "FidgetFolks by Stefano",
    currency: "EUR",
    // The public address of the site. Used for the structured data and
    // for links made by the page. No / at the end.
    // Free Freebuff Sites address now. If you buy your own domain later, change
    // it here (and in index.html, robots.txt and sitemap.xml).
    siteUrl: "https://fidgetfolks-coder.github.io/fidgetfolks"
  },

  /* ------------------------------------------------------------------
     2. BRAND
     ------------------------------------------------------------------ */
  brand: {
    name: "FidgetFolks",
    byline: "by Stefano",
    logo: "assets/logo.svg",              // replace with your logo file when you have it
    logoAlt: "FidgetFolks by Stefano",
    instagramHandle: "@fidgetfolks_by_stefano",
    instagramUrl: "https://www.instagram.com/fidgetfolks_by_stefano/"
  },

  /* ------------------------------------------------------------------
     3. SMALL UI WORDS (buttons, labels, spoken text for screen readers)
     ------------------------------------------------------------------ */
  ui: {
    skip: "Skip to content",
    homeLabel: "FidgetFolks by Stefano, go to the top of the page",
    menuOpen: "Menu",
    menuClose: "Close menu",
    close: "Close",
    reserveOpen: "My reserve list ({count})",
    reserveOpenShort: "My list ({count})",
    opensNewTab: "Opens Instagram in a new tab.",
    goodToKnow: "Good to know",
    mainMenu: "Main menu",
    honeypot: "Leave this box empty",
    each: " each",
    placeholderTag: "Placeholder",
    photoTag: "Drawing",
    priceTbcShort: "[PLACEHOLDER: price]",
    // Words for screen readers in the show case
    productSpoken: "Product {n} of {total}: {name}, {price}",
    priceSpoken: function (price, product) {
      if (price === null || price === undefined) return "price to be announced";
      if (price === 1) return "1 euro";
      if (Number.isInteger(price)) return price + " euros";
      return price.toFixed(2).replace(".", ",") + " euros";
    },
    priceSign: function (price) {
      if (price === null || price === undefined) return "";
      return "€" + (Number.isInteger(price) ? String(price) : price.toFixed(2));
    }
  },

  /* ------------------------------------------------------------------
     4. LOADING SCREEN (never shown in Calm mode)
     ------------------------------------------------------------------ */
  loader: {
    text: "Getting the fidgets ready...",
    hint: "Tap anywhere to skip."
  },

  /* ------------------------------------------------------------------
     5. MENU
     ------------------------------------------------------------------ */
  nav: [
    { id: "home", label: "Home" },
    { id: "stefano", label: "Meet Stefano" },
    { id: "the-book", label: "The Book" },
    { id: "shop", label: "Shop" },
    { id: "bundles", label: "Gift bundles" },
    { id: "order", label: "How to order" },
    { id: "follow", label: "Follow us" }
  ],

  /* ------------------------------------------------------------------
     6. HERO
     ------------------------------------------------------------------ */
  hero: {
    titleLine1: "Not dumb.",
    titleLine2: "Just different.",
    subline: "Books and fidgets from a kid who gets it.",
    primary: { label: "See the shop", href: "#shop" },
    secondary: { label: "Meet Stefano", href: "#stefano" },
    chips: [
      "Written by a 12-year-old",
      "A grown-up confirms every order",
      "Easy-to-read book"
    ],
    // Decorative pictures floating in the hero. They are drawings, not
    // photos yet. alt="" because they are decoration.
    artNote: "Drawings, not photos yet.",
    floaters: [
      "assets/img/products/mochi-squishy.svg",
      "assets/img/products/pop-keychain-heart.svg",
      "assets/img/products/spinning-top.svg"
    ]
  },

  /* ------------------------------------------------------------------
     7. MEET STEFANO
     ------------------------------------------------------------------ */
  stefano: {
    eyebrow: "Meet Stefano",
    title: "The kid behind FidgetFolks",
    intro: "Stefano is 12. He wrote a book, loves basketball, and starts a lot of businesses. FidgetFolks is his newest one.",
    illustration: "assets/img/stefano.svg",
    illustrationAlt: "Illustration of a basketball and a fidget spinner",
    story: [
      "He wrote the book Not Dumb, Just Different.",
      "When he is not building something, he is usually playing basketball. FidgetFolks is not his first business. He has started more than ten businesses.",
      "FidgetFolks is the newest one: a community for kids whose brains and hands do not like to sit still."
    ],
    // Stefano wrote these two cards in his own words.
    voice: [
      {
        heading: "Why I started FidgetFolks",
        text: "I started FidgetFolks because I honestly wanted to earn money. But as I got deeper into the business, I realised how important this could be for other kids and parents who are going through the same thing as me.",
        note: "In Stefano's own words."
      },
      {
        heading: "My favourite fidget and why",
        text: "I would say that the mesh squeeze tube is my favourite because it is easy to play around with and small and quiet. Nobody would come up to me asking me to try it, and no teachers would see it, so they would not take it away.",
        note: "In Stefano's own words."
      }
    ]
  },

  /* ------------------------------------------------------------------
     8. THE BOOK
     ------------------------------------------------------------------ */
  book: {
    eyebrow: "The Book",
    title: "Not Dumb, Just Different",
    byline: "Written by Stefano, age 12",
    cover: "assets/img/book-front-cover.svg",
    coverAlt: "Front cover of Not Dumb, Just Different",
    backCover: "assets/img/book-back-cover.svg",
    backCoverAlt: "Back cover of Not Dumb, Just Different",
    intro: "A funny, honest guide to ADHD, dyslexia and dysgraphia, written by a kid who has been there.",
    points: [
      "Big words explained simply.",
      "What RSD is.",
      "The fidgets Stefano uses.",
      "Tips for kids, parents and teachers.",
      "Designed to be easy to read for kids with dyslexia.",
      "Editions in English, German, French and Italian.",
      "Comes as a printed book or a PDF."
    ],
    editionLabel: "Edition",
    editions: ["English", "German", "French", "Italian"],
    // Front and back cover in each language. The cover pictures change when a reader picks an edition.
    editionCovers: {
      English: { front: "assets/img/book-front-cover.svg", back: "assets/img/book-back-cover.svg", frontAlt: "Front cover of Not Dumb, Just Different (English edition)", backAlt: "Back cover of Not Dumb, Just Different (English edition)" },
      German: { front: "assets/img/book-front-cover-de.svg", back: "assets/img/book-back-cover-de.svg", frontAlt: "Front cover of Not Dumb, Just Different (German edition)", backAlt: "Back cover of Not Dumb, Just Different (German edition)" },
      French: { front: "assets/img/book-front-cover-fr.svg", back: "assets/img/book-back-cover-fr.svg", frontAlt: "Front cover of Not Dumb, Just Different (French edition)", backAlt: "Back cover of Not Dumb, Just Different (French edition)" },
      Italian: { front: "assets/img/book-front-cover-it.svg", back: "assets/img/book-back-cover-it.svg", frontAlt: "Front cover of Not Dumb, Just Different (Italian edition)", backAlt: "Back cover of Not Dumb, Just Different (Italian edition)" }
    },
    formatLabel: "Format",
    formats: ["Printed", "PDF"],
    // The book costs the same in every language. Only the format changes the price.
    pricesByFormat: { Printed: 5, PDF: 3 },
    priceTemplate: "€{price}",
    reserveLabel: "Reserve this book",
    reserveAdded: "Added to My reserve list.",
    peek: {
      title: "Quotes from the book",
      text: "Three short lines from inside Not Dumb, Just Different.",
      frames: [
        "“For my mom, who fought for me every single year.”",
        "“My brain just worked differently.”",
        "“It's just steps to perfection.”"
      ]
    }
  },

  /* ------------------------------------------------------------------
     9. THE SHOP (showcase words and labels)
     ------------------------------------------------------------------ */
  shop: {
    eyebrow: "The Shop",
    title: "Pick your fidget",
    intro: "Drag, swipe or use the arrow keys to look along the row. Tap the one in the middle to open it.",
    introGrid: "Pick the one you like. Tap Reserve to add it to My reserve list.",
    calmLink: "Prefer a simple list? Show the simple grid",
    calmLinkBack: "Show the product row instead",
    stage: {
      carouselLabel: "FidgetFolks shop products",
      listLabel: "Products",
      prev: "Show the previous product",
      next: "Show the next product",
      dot: "Go to product {n}: {name}",
      openHint: "Open details",
      midHint: "Bring to the middle",
      close: "Close details",
      panelLabel: "Product details",
      categoryFallback: "Fidget",
      whatYouGet: "What you get",
      quantity: "How many?",
      minus: "One less",
      plus: "One more",
      reserve: "Reserve",
      added: "Added to My reserve list.",
      soldOut: "Sold out",
      soldOutNote: "This one is sold out right now. Send us a message on Instagram if you would like one.",
      back: "Back",
      nextProduct: "Next",
      availability: {
        in: "In stock",
        few: "Few left",
        out: "Sold out"
      }
    },
    grid: {
      label: "Simple product list",
      whatYouGet: "What you get",
      reserve: "Reserve",
      added: "Added",
      quantity: "How many?"
    }
  },

  /* ------------------------------------------------------------------
     10. PRODUCTS
     ------------------------------------------------------------------
     Price rule: one price per item. The fidget toys (€2), pop keychains
     (€2) and mochi squishies (€1) use the prices from Stefano's market
     table. Sensory stones have no market price yet, so €2.50 is used
     (the lowest of the suggested range). The book is €5 printed and
     €3 as a PDF, in every language.

     availability: "In stock" | "Few left" | "Sold out"
     ------------------------------------------------------------------ */
  products: [

    /* ---------- Fidget toys from the 50-piece mixed pack ---------- */
    {
      id: "spinning-top",
      category: "Fidget toy",
      name: "Spinning Top",
      price: 2,
      short: "Give it a twist and watch it go. It wobbles, it spins, then it slows down.",
      long: "Hold the middle, twist, and let go. Watch it spin and wobble. Then try it on a different table and see what happens.",
      whatYouGet: "1 spinning top from the mixed fidget box.",
      photo: "assets/img/products/spinning-top.svg",
      photoAlt: "Drawing of a mechanical gyro fidget with six blue arms",
      photoNeeded: "Photo of the spinning top on a plain table",
      glow: "#D9941E",
      availability: "In stock"
    },
    {
      id: "twisty-ruler",
      category: "Fidget toy",
      name: "Twisty Ruler",
      price: 2,
      short: "Bend it, twist it, then click it back into a straight line.",
      long: "It bends in lots of places, so you can make letters, numbers and shapes. When you are done, flatten it out again.",
      whatYouGet: "1 twisty ruler from the mixed fidget box.",
      photo: "assets/img/products/twisty-ruler.svg",
      photoAlt: "Drawing of a blue and white folding magic ruler",
      photoNeeded: "Photo of the twisty ruler on a plain table",
      glow: "#3E8ED0",
      availability: "In stock"
    },
    {
      id: "snake-puzzle",
      category: "Fidget toy",
      name: "Snake Puzzle",
      price: 2,
      short: "Twist the pieces to change its shape. Can you make a ball, then a long, straight snake?",
      long: "A long snake made of small blocks. Twist them round one by one. There are lots of shapes to find.",
      whatYouGet: "1 snake puzzle from the mixed fidget box.",
      photo: "assets/img/products/snake-puzzle.svg",
      photoAlt: "Drawing of a green and orange snake puzzle",
      photoNeeded: "Photo of the snake puzzle on a plain table",
      glow: "#2FA36B",
      availability: "In stock"
    },
    {
      id: "stretchy-dino",
      category: "Fidget toy",
      name: "Stretchy Dino Cord",
      price: 2,
      short: "Grab both ends and pull. It stretches long, then shrinks back.",
      long: "There is a little dino in the middle. Pull it, wiggle it, and let it spring back into shape.",
      whatYouGet: "1 stretchy dino cord from the mixed fidget box. Colours may vary.",
      photo: "assets/img/products/stretchy-dino.svg",
      photoAlt: "Drawing of a green stretchy dino with a long tail",
      photoNeeded: "Photo of the stretchy dino cord on a plain table",
      glow: "#7CB342",
      availability: "In stock"
    },
    {
      id: "stretchy-string",
      category: "Fidget toy",
      name: "Stretchy String",
      price: 2,
      short: "Wiggly, bendy and soft. Wrap the rainbow cord round your fingers, pull it long, then let it go.",
      long: "A soft rainbow cord. Twist it, pull it and see how long it gets. Then let it spring back.",
      whatYouGet: "1 rainbow stretchy cord from the mixed fidget box. Colours may vary.",
      photo: "assets/img/products/stretchy-string.svg",
      photoAlt: "Drawing of a rainbow stretchy cord",
      photoNeeded: "Photo of the stretchy string on a plain table",
      glow: "#D94F70",
      availability: "In stock"
    },
    {
      id: "pop-bracelet",
      category: "Fidget toy",
      name: "Pop Bracelet",
      price: 2,
      short: "Wear it on your wrist and press the bubbles. Flip it round and pop them back.",
      long: "It goes on like a watch and comes off in a second. Press every bubble, then turn it over and start again.",
      whatYouGet: "1 pop bracelet from the mixed fidget box. Colours may vary.",
      photo: "assets/img/products/pop-bracelet.svg",
      photoAlt: "Drawing of a rainbow pop bracelet",
      photoNeeded: "Photo of the pop bracelet on a plain table",
      glow: "#8E5BD0",
      availability: "In stock"
    },
    {
      id: "marble-net-ball",
      category: "Fidget toy",
      name: "Mesh Squeeze Tube",
      price: 2,
      short: "Squish it flat, then let it spring back. It is a stretchy tube inside a colourful net.",
      long: "A stretchy tube inside a colourful net. Squeeze it, twist it, roll it between your hands, and watch it bounce back into shape.",
      whatYouGet: "1 mesh squeeze tube from the mixed fidget box. Colours may vary.",
      photo: "assets/img/products/marble-net-ball.svg",
      photoAlt: "Drawing of a rainbow mesh squeeze tube",
      photoNeeded: "Photo of the mesh squeeze tube on a plain table",
      glow: "#2BA6A0",
      availability: "In stock"
    },
    {
      id: "mystery-fidget",
      category: "Fidget toy",
      name: "Mystery Fidget",
      price: 2,
      short: "Surprise! One fidget picked from Stefano's box. You will not know which one until it arrives.",
      long: "The rest of Stefano's big fidget box has stretchy figures, monster mochis, sensory rings, sticky balls and mini finger skateboards. Pick this card and we pick one for you.",
      whatYouGet: "1 fidget picked at random: a stretchy figure, a monster mochi, a sensory ring, a sticky ball or a mini finger skateboard.",
      photo: "assets/img/products/mystery-fidget.svg",
      photoAlt: "Drawing of a surprise bag with a monster mochi and a spiky ball",
      photoNeeded: "Photo of a few fidgets from the mixed box on a plain table",
      glow: "#C2703D",
      availability: "In stock"
    },

    /* ---------- Mochi squishies ---------- */
    {
      id: "mochi-squishy",
      category: "Squishy",
      name: "Mochi Squishy: Surprise Pick",
      price: 1,
      short: "Soft, squishy and slow to spring back. Squeeze it, stretch it, see what shape it makes.",
      long: "Stefano's box has lots of different mochi designs: animals, fruit and other cute shapes. Each one is about 3–5 cm, so it fits in a pencil case.",
      whatYouGet: "1 mochi squishy, picked at random from Stefano's box. About 3–5 cm.",
      photo: "assets/img/products/mochi-squishy.svg",
      photoAlt: "Drawing of a mochi squishy whale and duck",
      photoNeeded: "Photo of a mochi squishy on a plain table",
      glow: "#E8798E",
      availability: "In stock"
    },

    /* ---------- Pop keychains ---------- */
    {
      id: "pop-keychain-round",
      category: "Pop keychain",
      name: "Round Pop Keychain",
      price: 2,
      short: "Press the bubbles, one by one, then flip it and press them back. It clips on your bag, so it comes with you.",
      long: "Round, soft and full of bubbles. Hook the clip on your school bag, your keys or your coat, and pop it wherever you go.",
      whatYouGet: "1 round pop keychain on a clip. About 4 cm wide. Colour picked at random.",
      photo: "assets/img/products/pop-keychain-round.svg",
      photoAlt: "Drawing of a round blue pop keychain with three bubbles",
      photoNeeded: "Photo of the round pop keychain on a plain table",
      glow: "#3F9BD9",
      availability: "In stock"
    },
    {
      id: "pop-keychain-heart",
      category: "Pop keychain",
      name: "Heart Pop Keychain",
      price: 2,
      short: "A heart full of bubbles. Press them down, flip it over and pop them back again.",
      long: "A soft heart with a clip on top. Pop it on the bus, on the sofa, or wherever you are.",
      whatYouGet: "1 heart pop keychain on a clip. About 4 cm wide. Colour picked at random.",
      photo: "assets/img/products/pop-keychain-heart.svg",
      photoAlt: "Drawing of a pink heart pop keychain with three bubbles",
      photoNeeded: "Photo of the heart pop keychain on a plain table",
      glow: "#E0517A",
      availability: "In stock"
    },
    {
      id: "pop-keychain-square",
      category: "Pop keychain",
      name: "Square Pop Keychain",
      price: 2,
      short: "Small, square and very poppable. Press every bubble, then turn it round and start again.",
      long: "A little square of bubbles with a clip on top. It fits in your pocket and on your bag.",
      whatYouGet: "1 square pop keychain on a clip. About 4 cm wide. Colour picked at random.",
      photo: "assets/img/products/pop-keychain-square.svg",
      photoAlt: "Drawing of a purple square pop keychain with four bubbles",
      photoNeeded: "Photo of the square pop keychain on a plain table",
      glow: "#7C6CE0",
      availability: "In stock"
    },

    /* ---------- Sensory stones ---------- */
    {
      id: "sensory-stone",
      category: "Sensory stone",
      name: "Sensory Stone",
      price: 2.5,
      short: "Smooth, cool, fits in your palm. Rub it, roll it, keep it in your pocket.",
      long: "A soft, smooth stone that fits in your palm. Hold it, roll it between your hands, or keep it in your pocket.",
      whatYouGet: "1 sensory stone, picked at random from the pack of 12 silicone stones. 6 colours: purple, yellow, green, red, blue and orange.",
      photo: "assets/img/products/sensory-stone.svg",
      photoAlt: "Drawing of three silicone sensory stones",
      photoNeeded: "Photo of the sensory stones on a plain table",
      glow: "#39A0A8",
      availability: "In stock"
    },

    /* ---------- The book (also shown in The Book section) ---------- */
    {
      id: "book",
      category: "Book",
      name: "Not Dumb, Just Different",
      price: null,
      priceLabel: "€3 PDF · €5 printed",
      short: "A funny, honest guide to ADHD, dyslexia and dysgraphia, written by a kid who has been there.",
      long: "Big words explained simply. Inside: what RSD is, the fidgets Stefano uses, and tips for kids, parents and teachers. Designed to be easy to read for kids with dyslexia.",
      whatYouGet: "1 copy of Not Dumb, Just Different. Choose your edition and format.",
      options: [
        { key: "edition", label: "Edition", choices: ["English", "German", "French", "Italian"] },
        { key: "format", label: "Format", choices: ["Printed", "PDF"] }
      ],
      photo: "assets/img/book-front-cover.svg",
      photoAlt: "Front cover of Not Dumb, Just Different by Stefano Coluccia",
      photoNeeded: null,
      glow: "#2F7D5B",
      availability: ""
    }
  ],

  /* ------------------------------------------------------------------
     11. GIFT BUNDLES
     ------------------------------------------------------------------
     Each bundle has a name, what is inside, a price line and a list of
     versions. The price of each version is the sum of the single prices.
     The party bag is the one exception: €4 for 1 bag saves €1 on the
     single prices.
     ------------------------------------------------------------------ */
  bundles: {
    eyebrow: "Gift bundles",
    title: "Bundles to make someone smile",
    intro: "A bundle puts a few things together. Pick the version you like. The party bag saves €1 per bag.",
    askLabel: "Add this bundle",
    variantLabel: "Pick your version",
    added: "Added to My reserve list. A grown-up will reply with the details.",
    items: [
      {
        id: "bundle-book-fidget",
        idea: "Book + fidget",
        icon: "book",
        glow: "#3E8ED0",
        name: "Book + Fidget",
        contents: "1 copy of Not Dumb, Just Different and 1 fidget toy from the shop. The book comes in English, German, French or Italian.",
        priceLabel: "€7 with printed book · €5 with PDF",
        variants: [
          { label: "Printed book + 1 fidget", price: 7 },
          { label: "PDF + 1 fidget", price: 5 }
        ]
      },
      {
        id: "bundle-book-mochi",
        idea: "Book + mochi squishy",
        icon: "squishy",
        glow: "#E8798E",
        name: "Book + Mochi Squishy",
        contents: "1 copy of Not Dumb, Just Different and 1 mochi squishy, picked at random from Stefano's box. The book comes in English, German, French or Italian.",
        priceLabel: "€6 with printed book · €4 with PDF",
        variants: [
          { label: "Printed book + 1 mochi squishy", price: 6 },
          { label: "PDF + 1 mochi squishy", price: 4 }
        ]
      },
      {
        id: "bundle-party-bag",
        idea: "Party bag set",
        icon: "gift",
        glow: "#E0A021",
        name: "Party Bag",
        contents: "Each bag has 1 fidget toy, 1 mochi squishy and 1 pop keychain. Pick 1 bag or a set of 5 bags for your party. Each bag saves €1.",
        priceLabel: "€4 for 1 bag · €20 for 5 bags",
        variants: [
          { label: "1 party bag", price: 4 },
          { label: "5 party bags", price: 20 }
        ]
      }
    ]
  },

  /* ------------------------------------------------------------------
     12. HOW TO ORDER
     ------------------------------------------------------------------ */
  order: {
    eyebrow: "How to order",
    title: "Three easy steps",
    steps: [
      { icon: "tap", title: "Tap \"Reserve\" on what you like.", text: "Choose how many you want. It goes into My reserve list." },
      { icon: "send", title: "Send your reserve list.", text: "Fill in the short form. A grown-up adds their email or phone." },
      { icon: "chat", title: "A grown-up from FidgetFolks replies.", text: "They will arrange payment and pick-up with you." }
    ],
    collect: "Pick up or post. A grown-up agrees which one with you.",
    note: "No payment is taken on this website.",
    under18: "Under 18? Ask a grown-up to send the request."
  },

  /* ------------------------------------------------------------------
     13. FOLLOW US
     ------------------------------------------------------------------ */
  follow: {
    eyebrow: "Follow us",
    title: "Come and say hi",
    text: "We share new fidgets and news on Instagram.",
    buttonLabel: "Find us on Instagram",
    handleNote: "@fidgetfolks_by_stefano"
  },

  /* ------------------------------------------------------------------
     14. FOOTER
     ------------------------------------------------------------------ */
  footer: {
    disclaimer: "FidgetFolks is not part of ISL.",
    privacyLink: "Privacy and how orders work",
    copyright: "© 2026 FidgetFolks by Stefano",
    logoAlt: "FidgetFolks by Stefano"
  },

  /* ------------------------------------------------------------------
     15. PRIVACY AND HOW ORDERS WORK (shown in a pop-up window)
     ------------------------------------------------------------------ */
  privacy: {
    title: "Privacy and how orders work",
    intro: "Short version: we only use your details to reply to your reserve request.",
    blocks: [
      {
        heading: "What we collect",
        text: "Your name, a grown-up's email or phone number, how you would like to get your items, anything else you write in the form, and your list of items and quantities."
      },
      {
        heading: "Why we collect it",
        text: "Only to reply to your request and to arrange payment and pick-up. We do not send newsletters or adverts."
      },
      {
        heading: "Who sees it",
        text: "A parent from FidgetFolks sees it. The form service that sends the email (Formspree) processes it on our behalf. Nobody else sees it."
      },
      {
        heading: "How long we keep it",
        text: "We keep order emails and details for 6 months, then delete them."
      },
      {
        heading: "Cookies and tracking",
        text: "This website uses no cookies and no tracking or advertising scripts. Your reserve list and your reading comfort choices are saved in your own browser only."
      },
      {
        heading: "How to ask for deletion",
        text: "Reply to the email from FidgetFolks, or send a direct message on Instagram @fidgetfolks_by_stefano, and ask us to delete your details."
      },
      {
        heading: "How orders work",
        text: "Reserving is not a payment. No money is taken on this website. A parent confirms every order before anything is paid or picked up. Pick up or post: a grown-up agrees with you which one."
      }
    ]
  },

  /* ------------------------------------------------------------------
     16. RESERVE LIST AND ORDER FORM
     ------------------------------------------------------------------ */
  reserve: {
    title: "My reserve list",
    emptyTitle: "Nothing here yet. Pick something squishy!",
    emptyCta: "Go to the shop",
    remove: "Remove",
    removeLabel: "Remove {name} from My reserve list",
    minus: "One less",
    plus: "One more",
    totalTemplate: "Estimated total: €{total}. You pay a grown-up later.",
    totalWithTbcTemplate: "Estimated total so far: €{total}, plus items marked [PLACEHOLDER: price]. You pay a grown-up later.",
    totalNoPrices: "Estimated total: [PLACEHOLDER: price]. You pay a grown-up later.",
    formTitle: "Send your reserve list",
    formIntro: "A grown-up from FidgetFolks will read this and reply. No payment is taken on this website.",
    privacyNote: "Your details go to Formspree, a form service, and to a parent's inbox. We use them only to reply. To have them deleted, reply to our email or send us an Instagram message @fidgetfolks_by_stefano.",
    fields: {
      name: { label: "Your name", requiredError: "Please add your name." },
      contact: {
        label: "A grown-up's email or phone",
        hint: "Under 18? Ask a grown-up to fill this in.",
        requiredError: "Please add a grown-up's email or phone, so we can reply."
      },
      pickup: {
        label: "How would you like to get it?",
        hint: "For example: pick up at an event.",
        placeholder: "For example: pick up at an event",
        optional: "(optional)"
      },
      notes: {
        label: "Anything else?",
        placeholder: "Anything we should know?",
        optional: "(optional)"
      },
      consent: {
        label: "I agree that FidgetFolks may use these details only to reply to this request.",
        requiredError: "Please tick the box, so we can use your details to reply."
      }
    },
    submit: "Send my reserve list",
    sending: "Sending...",
    errorSummary: "Please check the marked fields.",
    successTitle: "Thank you! A grown-up from FidgetFolks will reply soon.",
    successText: "Your reserve list is now empty. Nothing has been paid.",
    successClose: "Close",
    errors: {
      emptyList: "Your reserve list is empty. Pick something you like first.",
      notConnected: "Sorry, the reserve form is not switched on yet. Please send us a message on Instagram instead.",
      network: "Sorry, the list did not send. Please check your internet and try again.",
      server: "Sorry, something went wrong on our side. Please try again in a minute.",
      rate: "You just sent a list. Please wait a minute before you send another one."
    },
    // Plain form-service settings.
    // 1. Make a free form at formspree.io with the parent's email address.
    // 2. Copy the form link (it looks like https://formspree.io/f/abcdwxyz).
    // 3. Put it between the quotes below. The parent's email stays private.
    formEndpoint: "https://formspree.io/f/xaejlyvg",
    formSubject: "New reserve list from the FidgetFolks website"
  },

  /* ------------------------------------------------------------------
     17. READING COMFORT PANEL
     ------------------------------------------------------------------ */
  comfort: {
    open: "Reading comfort",
    title: "Reading comfort",
    close: "Close",
    textSizeLabel: "Text size",
    textSize: [
      { value: "normal", label: "Normal" },
      { value: "big", label: "Big" },
      { value: "extra", label: "Extra big" }
    ],
    calmLabel: "Calm mode",
    calmHint: "Turns off all motion and shows a simple product list.",
    calmOn: "Calm mode is on",
    calmOff: "Calm mode is off",
    calmForced: "Your device asks for less motion, so Calm mode stays on.",
    spacingLabel: "Letter spacing",
    spacing: [
      { value: "normal", label: "Normal" },
      { value: "wide", label: "Wide" }
    ],
    fontLabel: "Plain font",
    fontHint: "Switches to Atkinson Hyperlegible, a font made for easy reading.",
    fonts: [
      { value: "lexend", label: "Lexend" },
      { value: "plain", label: "Plain font" }
    ],
    reset: "Reset to normal",
    savedNote: "Saved in this browser only."
  }
};
