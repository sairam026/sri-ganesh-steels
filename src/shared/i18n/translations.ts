export type AppLanguage = "en" | "te";

export interface TranslationStrings {
  common: {
    home: string;
    backToHome: string;
    call: string;
    whatsapp: string;
    cancel: string;
    save: string;
    saving: string;
    edit: string;
    delete: string;
    loading: string;
    proprietor: string;
    phoneWhatsapp: string;
    address: string;
    wholesalePrice: string;
    optional: string;
  };
  landing: {
    customerPortalBtn: string;
    adminLoginBtn: string;
    heroBadge: string;
    heroTitleSuffix: string;
    heroSubtitle: string;
    openCustomerBtn: string;
    openAdminBtn: string;
    m50: string;
    m100: string;
    m150: string;
    m200: string;
    m50Label: string;
    m100Label: string;
    m150Label: string;
    m200Label: string;
    locationTitle: string;
    viewOnMaps: string;
    contactTitle: string;
    callNow: string;
    offeringsTitle: string;
    viewProductsArrow: string;
    offerings: { title: string; desc: string }[];
  };
  customer: {
    portalTitle: string;
    portalSubtitle: string;
    lookupTitle: string;
    lookupPlaceholder: string;
    lookupBtn: string;
    searchingBtn: string;
    notFoundTitle: string;
    notFoundDesc: string;
    roleMason: string;
    rolePainter: string;
    roleCustomer: string;
    totalBags: string;
    totalSpent: string;
    stampsLabel: string;
    pointsLabel: string;
    progressLabel: string;
    eligibleMsg: string;
    remainingMsg: (pts: number, stamps: number) => string;
    historyTitle: string;
    noHistory: string;
    colDate: string;
    colItem: string;
    colBags: string;
    colAmount: string;
    colPoints: string;
    redeemedTitle: string;
    productsTitle: string;
    productsSubtitle: string;
    allCategories: string;
    noProducts: string;
    noStock: string;
    inStock: (qty: number, unit: string) => string;
    bookBtn: string;
    brandLabel: string;
    bookingModalTitle: (name: string) => string;
    bookingModalDesc: string;
    yourName: string;
    yourPhone: string;
    requiredQty: (unit: string) => string;
    villageArea: string;
    extraNote: string;
    extraNotePlaceholder: string;
    confirmBookingBtn: string;
    bookingBtnBusy: string;
    bookingSuccessTitle: string;
    bookingSuccessDesc: string;
  };
  admin: {
    loginTitle: string;
    ownerEmail: string;
    password: string;
    loginBtn: string;
    loggingIn: string;
    panelTitle: string;
    loggedInAs: string;
    logout: string;
    tabBookings: string;
    tabProducts: string;
    tabCustomers: string;
    tabSettings: string;
    noBookings: string;
    pendingCall: string;
    confirmed: string;
    cancelled: string;
    confirmOrder: string;
    stockZeroHint: string;
    addProductBtn: string;
    noProducts: string;
    setZeroBtn: string;
    restockBtn: string;
    editProduct: string;
    addProduct: string;
    categoryLabel: string;
    productNameLabel: string;
    brandLabel: string;
    unitLabel: string;
    priceLabel: string;
    stockLabel: string;
    descLabel: string;
    photoLabel: string;
    recordPurchaseTitle: string;
    roleLabel: string;
    phoneIdLabel: string;
    nameLabel: string;
    villageLabel: string;
    dateLabel: string;
    itemDetailsLabel: string;
    bagsLabel: string;
    amountLabel: string;
    pointsLabel: string;
    saveOnlyBtn: string;
    saveWhatsappBtn: string;
    membersTitle: string;
    addPurchaseBtn: string;
    giveRewardBtn: string;
    giftEligibleBadge: string;
    settingsTitle: string;
    shopNameLabel: string;
    proprietorLabel: string;
    phoneLabel: string;
    addressLabel: string;
    logoUploadLabel: string;
    galleryUploadLabel: string;
    galleryCount: string;
    clearGalleryBtn: string;
    saveSettingsBtn: string;
  };
  categories: {
    cement: string;
    steel: string;
    paints: string;
    hardware: string;
  };
}

export const TRANSLATIONS: Record<AppLanguage, TranslationStrings> = {
  en: {
    common: {
      home: "Home",
      backToHome: "Home Page",
      call: "Call",
      whatsapp: "WhatsApp",
      cancel: "Cancel",
      save: "Save",
      saving: "Saving...",
      edit: "Edit",
      delete: "Delete",
      loading: "Loading...",
      proprietor: "Proprietor",
      phoneWhatsapp: "Phone / WhatsApp",
      address: "Address",
      wholesalePrice: "Wholesale Price",
      optional: "Optional",
    },
    landing: {
      customerPortalBtn: "Customer Portal",
      adminLoginBtn: "Admin Login",
      heroBadge: "🏗️ Wholesale Steel, Cement, Paints & Hardware Store",
      heroTitleSuffix: "Chandur",
      heroSubtitle:
        "Your trusted store for quality Cement, TMT Steel, Paints, and construction materials at wholesale prices. Book your required quantity online or check your loyalty rewards.",
      openCustomerBtn: "Customer Portal (Book Products & Rewards)",
      openAdminBtn: "Owner Admin Panel",
      m50: "50 Points",
      m100: "100 Points",
      m150: "150 Points",
      m200: "200 Pts / 10 Stamps",
      m50Label: "⭐ Bronze Level",
      m100Label: "🥈 Silver Star",
      m150Label: "🥇 Gold Level",
      m200Label: "🏆 ₹500 Gift / Mega Gift!",
      locationTitle: "Shop Address & Location",
      viewOnMaps: "View on Google Maps",
      contactTitle: "Shop Details & Contact",
      callNow: "Call Now",
      offeringsTitle: "Products & Services We Provide",
      viewProductsArrow: "Browse Available Products →",
      offerings: [
        {
          title: "🧱 All Types of Cements",
          desc: "UltraTech, Kakatiya, Chettinad & all leading cement brands available at wholesale prices.",
        },
        {
          title: "🔩 Steel & Iron Rods",
          desc: "MS Life 600+ AF Star TMT 550D Steel, MS Rods, Binding Wire & all sizes of iron.",
        },
        {
          title: "🎨 Paints, Roofing & Hardware",
          desc: "All types of paints, color-coated roofing sheets, Dr. Fixit waterproofing & complete hardware items.",
        },
        {
          title: "📐 Additional Services",
          desc: "Building plans, Municipal / Panchayat building permissions, and housing loan processing assistance.",
        },
      ],
    },
    customer: {
      portalTitle: "Customer Portal",
      portalSubtitle: "Book Products & Check Reward Points",
      lookupTitle: "Check Your Reward Points, Stamps & Purchase History",
      lookupPlaceholder: "Enter your 10-digit mobile number...",
      lookupBtn: "Check My Points",
      searchingBtn: "Searching...",
      notFoundTitle: "This mobile number is not registered yet.",
      notFoundDesc:
        "Contact the shop to register your purchases and start earning rewards:",
      roleMason: "🧱 Mason",
      rolePainter: "🎨 Painter",
      roleCustomer: "🤝 Customer",
      totalBags: "Total Bags",
      totalSpent: "Total Purchased",
      stampsLabel: "Stamps (1 per 50 bags)",
      pointsLabel: "Reward Points",
      progressLabel: "200 Points Mega Gift Progress",
      eligibleMsg:
        "🎉 Congratulations! You are eligible for the Mega Gift / ₹500 Gift Voucher! Visit the shop to claim it.",
      remainingMsg: (pts, stamps) =>
        `🔥 Only ${pts} more points (or ${stamps} more stamps) to win your Special Gift / ₹500 Gift Voucher!`,
      historyTitle: "📋 Purchase History",
      noHistory: "No purchase history recorded yet.",
      colDate: "Date",
      colItem: "Items",
      colBags: "Bags",
      colAmount: "Amount (₹)",
      colPoints: "Points",
      redeemedTitle: "🏆 Rewards Received",
      productsTitle: "Shop Products & Booking (Cement, Steel, Paints)",
      productsSubtitle:
        "Book your required quantity — our shop owner will call you shortly to confirm your order.",
      allCategories: "All",
      noProducts:
        "No products available in this category right now. Please call the shop for enquiries.",
      noStock: "❌ No Stock",
      inStock: (qty, unit) => `✅ In Stock (${qty} ${unit})`,
      bookBtn: "Book Quantity",
      brandLabel: "Brand",
      bookingModalTitle: (name) => `Book Order: ${name}`,
      bookingModalDesc:
        "After booking, our shop owner will call you to confirm pricing, requirements, and delivery.",
      yourName: "Your Name *",
      yourPhone: "Mobile Number (10 digits) *",
      requiredQty: (unit) => `Required Quantity (${unit}) *`,
      villageArea: "Village / Area",
      extraNote: "Additional Notes (Optional)",
      extraNotePlaceholder: "Size / color / delivery time",
      confirmBookingBtn: "Submit Booking",
      bookingBtnBusy: "Submitting...",
      bookingSuccessTitle: "Booking Submitted!",
      bookingSuccessDesc:
        "Our shop owner will call you shortly to confirm your needs and order.",
    },
    admin: {
      loginTitle: "Owner Admin Login",
      ownerEmail: "Owner Email",
      password: "Password",
      loginBtn: "Sign In",
      loggingIn: "Signing in...",
      panelTitle: "Owner Admin Panel",
      loggedInAs: "Logged in as",
      logout: "Logout",
      tabBookings: "Bookings",
      tabProducts: "Products & Stock",
      tabCustomers: "Customers & Rewards",
      tabSettings: "Shop Details & Gallery",
      noBookings: "No customer bookings received yet.",
      pendingCall: "⏳ Pending Call",
      confirmed: "✅ Confirmed",
      cancelled: "❌ Cancelled",
      confirmOrder: "Confirm Order",
      stockZeroHint:
        "Setting stock to 0 immediately shows a 'No Stock' label to customers.",
      addProductBtn: "Add New Product",
      noProducts:
        "No products added yet. Click 'Add New Product' to post Cement, Steel, or Paints.",
      setZeroBtn: "Set 0 (No Stock)",
      restockBtn: "Restock +50",
      editProduct: "Edit Product",
      addProduct: "Add New Product",
      categoryLabel: "Category *",
      productNameLabel: "Product Name *",
      brandLabel: "Brand",
      unitLabel: "Unit (Bag / Kg / Ton / Litre)",
      priceLabel: "Price ₹ (0 = Wholesale Call)",
      stockLabel: "Stock Quantity (0 = No Stock) *",
      descLabel: "Short Description",
      photoLabel: "Product Photo (Optional)",
      recordPurchaseTitle: "Record Customer / Mason Store Purchase & Points",
      roleLabel: "Role",
      phoneIdLabel: "Mobile Number (10-digit ID) *",
      nameLabel: "Customer Name *",
      villageLabel: "Village / Area",
      dateLabel: "Purchase Date",
      itemDetailsLabel: "Purchase Details",
      bagsLabel: "Bags Count (50 bags = 1 stamp)",
      amountLabel: "Bill Amount (₹)",
      pointsLabel: "Reward Points Added",
      saveOnlyBtn: "✅ Save Purchase",
      saveWhatsappBtn: "Save & Send WhatsApp",
      membersTitle: "Registered Customers & Masons",
      addPurchaseBtn: "+ Add Purchase",
      giveRewardBtn: "Give Reward",
      giftEligibleBadge: "🎁 Reward Eligible!",
      settingsTitle: "✏️ Shop Details, Logo & Gallery Settings",
      shopNameLabel: "Shop Name",
      proprietorLabel: "Proprietor Name",
      phoneLabel: "Phone / WhatsApp",
      addressLabel: "Shop Address",
      logoUploadLabel: "Upload Shop Logo",
      galleryUploadLabel: "Add Scrolling Gallery Photo (Max 8)",
      galleryCount: "Gallery photos",
      clearGalleryBtn: "Clear Gallery",
      saveSettingsBtn: "Save Shop Settings",
    },
    categories: {
      cement: "🧱 Cement",
      steel: "🔩 Steel & Iron",
      paints: "🎨 Paints",
      hardware: "🏠 Roofing & Hardware",
    },
  },
  te: {
    common: {
      home: "హోమ్",
      backToHome: "హోమ్ పేజీ",
      call: "కాల్",
      whatsapp: "WhatsApp",
      cancel: "రద్దు",
      save: "సేవ్ చేయండి",
      saving: "సేవ్ అవుతోంది...",
      edit: "ఎడిట్",
      delete: "తొలగించు",
      loading: "లోడ్ అవుతోంది...",
      proprietor: "ప్రొప్రైటర్",
      phoneWhatsapp: "ఫోన్ / WhatsApp",
      address: "అడ్రస్",
      wholesalePrice: "హోల్‌సేల్ ధర",
      optional: "ఐచ్ఛికం",
    },
    landing: {
      customerPortalBtn: "కస్టమర్ పోర్టల్",
      adminLoginBtn: "అడ్మిన్ లాగిన్",
      heroBadge: "🏗️ హోల్‌సేల్ స్టీల్, సిమెంట్, పెయింట్స్ & హార్డ్‌వేర్ షాప్",
      heroTitleSuffix: "చండూరు",
      heroSubtitle:
        "నాణ్యమైన సిమెంట్, TMT స్టీల్, పెయింట్స్ మరియు నిర్మాణ సామాగ్రి సరసమైన హోల్‌సేల్ ధరలకు లభించే నమ్మకమైన షాప్. మీకు కావాల్సిన ప్రొడక్ట్స్ బుక్ చేసుకోండి లేదా మీ రివార్డ్ పాయింట్స్ చూసుకోండి.",
      openCustomerBtn: "కస్టమర్ పోర్టల్ (ప్రొడక్ట్స్ బుకింగ్ & రివార్డ్స్)",
      openAdminBtn: "ఓనర్ అడ్మిన్ ప్యానెల్",
      m50: "50 పాయింట్స్",
      m100: "100 పాయింట్స్",
      m150: "150 పాయింట్స్",
      m200: "200 పాయింట్స్ / 10 స్టాంపులు",
      m50Label: "⭐ బ్రాంజ్ లెవెల్",
      m100Label: "🥈 సిల్వర్ స్టార్",
      m150Label: "🥇 గోల్డ్ లెవెల్",
      m200Label: "🏆 ₹500 గిఫ్ట్ / మెగా గిఫ్ట్!",
      locationTitle: "షాప్ అడ్రస్ & లొకేషన్",
      viewOnMaps: "Google Maps లో చూడండి",
      contactTitle: "షాప్ వివరాలు & సంప్రదింపు",
      callNow: "కాల్ చేయండి",
      offeringsTitle: "మా వద్ద లభించే నిర్మాణ సామాగ్రి & సేవలు",
      viewProductsArrow: "అందుబాటులో ఉన్న ప్రొడక్ట్స్ చూడండి →",
      offerings: [
        {
          title: "🧱 అన్ని రకాల సిమెంట్లు",
          desc: "UltraTech (అల్ట్రాటెక్), Kakatiya (కాకతీయ), Chettinad (చెట్టినాడ్) & అన్ని ప్రముఖ బ్రాండ్ల సిమెంట్లు హోల్‌సేల్ ధరలకు.",
        },
        {
          title: "🔩 స్టీల్ & ఐరన్ రాడ్స్",
          desc: "MS Life 600+ AF Star TMT 550D స్టీల్, MS రాడ్స్ (MS Rods), బైండింగ్ వైర్ & అన్ని సైజుల ఐరన్.",
        },
        {
          title: "🎨 పెయింట్స్, రూఫింగ్ & హార్డ్‌వేర్",
          desc: "అన్ని రకాల పెయింట్స్, కలర్ కోటెడ్ రూఫింగ్ షీట్స్, Dr. Fixit వాటర్ ప్రూఫింగ్ & పూర్తి హార్డ్‌వేర్ ఐటమ్స్.",
        },
        {
          title: "📐 అదనపు సేవలు",
          desc: "బిల్డింగ్ ప్లాన్స్, మున్సిపల్ / పంచాయతీ బిల్డింగ్ పర్మిషన్లు మరియు హౌసింగ్ లోన్ ప్రాసెసింగ్ సదుపాయం.",
        },
      ],
    },
    customer: {
      portalTitle: "కస్టమర్ పోర్టల్",
      portalSubtitle: "ప్రొడక్ట్స్ బుకింగ్ & రివార్డ్ పాయింట్స్ చెక్",
      lookupTitle: "మీ రివార్డ్ పాయింట్స్, స్టాంపులు & కొనుగోలు చరిత్ర చూసుకోండి",
      lookupPlaceholder: "మీ 10 అంకెల ఫోన్ నంబర్ ఎంటర్ చేయండి...",
      lookupBtn: "నా పాయింట్స్ చూపించు",
      searchingBtn: "వెతుకుతోంది...",
      notFoundTitle: "ఈ ఫోన్ నంబర్ రిజిస్టర్ కాలేదు.",
      notFoundDesc:
        "మీ కొనుగోళ్లకు పాయింట్స్ జమ కావడానికి షాప్ వద్ద సంప్రదించండి:",
      roleMason: "🧱 మేస్త్రి",
      rolePainter: "🎨 పెయింటర్",
      roleCustomer: "🤝 కస్టమర్",
      totalBags: "మొత్తం బస్తాలు",
      totalSpent: "మొత్తం కొనుగోలు",
      stampsLabel: "స్టాంపులు (50 బస్తాలకు 1)",
      pointsLabel: "రివార్డ్ పాయింట్స్",
      progressLabel: "200 పాయింట్స్ మెగా గిఫ్ట్ ప్రోగ్రెస్",
      eligibleMsg:
        "🎉 అభినందనలు! మీరు గిఫ్ట్ / ₹500 గిఫ్ట్ వోచర్‌కు అర్హులయ్యారు! షాప్‌కు వచ్చి అందుకోండి.",
      remainingMsg: (pts, stamps) =>
        `🔥 మరో ${pts} పాయింట్స్ (లేదా ${stamps} స్టాంపులు) వస్తే మీకు ప్రత్యేక గిఫ్ట్ / ₹500 గిఫ్ట్ వోచర్ లభిస్తుంది!`,
      historyTitle: "📋 కొనుగోలు చరిత్ర (Purchase History)",
      noHistory: "ఇంకా కొనుగోలు చరిత్ర నమోదు కాలేదు.",
      colDate: "తేదీ",
      colItem: "వివరాలు",
      colBags: "బస్తాలు",
      colAmount: "మొత్తం (₹)",
      colPoints: "పాయింట్స్",
      redeemedTitle: "🏆 అందుకున్న బహుమతులు",
      productsTitle: "షాప్ ప్రొడక్ట్స్ & బుకింగ్ (సిమెంట్, స్టీల్, పెయింట్స్)",
      productsSubtitle:
        "మీకు కావాల్సిన పరిమాణాన్ని బుక్ చేయండి — మా షాప్ ఓనర్ మీకు కాల్ చేసి ఆర్డర్ కన్ఫర్మ్ చేస్తారు.",
      allCategories: "అన్నీ",
      noProducts:
        "ప్రస్తుతం ఈ విభాగంలో ప్రొడక్ట్స్ లేవు. వివరాలకు షాప్ నంబర్‌కు కాల్ చేయండి.",
      noStock: "❌ No Stock",
      inStock: (qty, unit) => `✅ స్టాక్ ఉంది (${qty} ${unit})`,
      bookBtn: "బుక్ చేయండి",
      brandLabel: "బ్రాండ్",
      bookingModalTitle: (name) => `ఆర్డర్ బుకింగ్: ${name}`,
      bookingModalDesc:
        "బుకింగ్ తర్వాత మా షాప్ ఓనర్ మీకు కాల్ చేసి రేటు మరియు డెలివరీ వివరాలు కన్ఫర్మ్ చేస్తారు.",
      yourName: "మీ పేరు *",
      yourPhone: "ఫోన్ నంబర్ (10 అంకెలు) *",
      requiredQty: (unit) => `కావాల్సిన పరిమాణం (${unit}) *`,
      villageArea: "గ్రామం / ఏరియా",
      extraNote: "అదనపు వివరాలు (Optional)",
      extraNotePlaceholder: "సైజు / రంగు / డెలివరీ సమయం",
      confirmBookingBtn: "బుకింగ్ కన్ఫర్మ్ చేయండి",
      bookingBtnBusy: "బుక్ అవుతోంది...",
      bookingSuccessTitle: "బుకింగ్ విజయవంతమైంది!",
      bookingSuccessDesc:
        "మా షాప్ ఓనర్ మీకు కాల్ చేసి ఆర్డర్ కన్ఫర్మ్ చేస్తారు.",
    },
    admin: {
      loginTitle: "ఓనర్ అడ్మిన్ లాగిన్",
      ownerEmail: "ఓనర్ ఈమెయిల్",
      password: "పాస్‌వర్డ్",
      loginBtn: "లాగిన్ చేయండి",
      loggingIn: "లాగిన్ అవుతోంది...",
      panelTitle: "ఓనర్ అడ్మిన్ ప్యానెల్",
      loggedInAs: "లాగిన్",
      logout: "లాగౌట్",
      tabBookings: "బుకింగ్స్",
      tabProducts: "ప్రొడక్ట్స్ & స్టాక్",
      tabCustomers: "కస్టమర్లు & రివార్డ్స్",
      tabSettings: "షాప్ వివరాలు & గ్యాలరీ",
      noBookings: "ఇంకా కస్టమర్ బుకింగ్స్ ఏవీ రాలేదు.",
      pendingCall: "⏳ Pending Call",
      confirmed: "✅ Confirmed",
      cancelled: "❌ Cancelled",
      confirmOrder: "ఆర్డర్ కన్ఫర్మ్",
      stockZeroHint:
        "స్టాక్ 0 పెడితే కస్టమర్లకు వెంటనే 'No Stock' అని కనిపిస్తుంది.",
      addProductBtn: "కొత్త ప్రొడక్ట్ యాడ్ చేయండి",
      noProducts:
        "ఇంకా ప్రొడక్ట్స్ యాడ్ చేయలేదు. పై బటన్ నొక్కి సిమెంట్, స్టీల్ లేదా పెయింట్స్ యాడ్ చేయండి.",
      setZeroBtn: "Set 0 (No Stock)",
      restockBtn: "Restock +50",
      editProduct: "ప్రొడక్ట్ ఎడిట్",
      addProduct: "కొత్త ప్రొడక్ట్ యాడ్",
      categoryLabel: "విభాగం (Category) *",
      productNameLabel: "ప్రొడక్ట్ పేరు *",
      brandLabel: "బ్రాండ్",
      unitLabel: "యూనిట్ (Bag / Kg / Ton / Litre)",
      priceLabel: "ధర ₹ (0 = Wholesale Call)",
      stockLabel: "స్టాక్ పరిమాణం (0 = No Stock) *",
      descLabel: "చిన్న వివరణ",
      photoLabel: "ప్రొడక్ట్ ఫోటో (Optional)",
      recordPurchaseTitle: "కస్టమర్ / మేస్త్రి కొనుగోలు & పాయింట్స్ నమోదు",
      roleLabel: "విభాగం (Role)",
      phoneIdLabel: "ఫోన్ నంబర్ (10 అంకెలు - ID) *",
      nameLabel: "పేరు *",
      villageLabel: "గ్రామం / ఏరియా",
      dateLabel: "కొనుగోలు తేదీ",
      itemDetailsLabel: "కొనుగోలు వివరాలు",
      bagsLabel: "బస్తాల సంఖ్య (50 బస్తాలు = 1 స్టాంప్)",
      amountLabel: "బిల్లు మొత్తం (₹)",
      pointsLabel: "జతచేసే రివార్డ్ పాయింట్స్",
      saveOnlyBtn: "✅ సేవ్ చేయండి",
      saveWhatsappBtn: "సేవ్ & WhatsApp పంపండి",
      membersTitle: "రిజిస్టర్ అయిన కస్టమర్లు & మేస్త్రీలు",
      addPurchaseBtn: "+ కొనుగోలు యాడ్",
      giveRewardBtn: "రివార్డ్ ఇవ్వండి",
      giftEligibleBadge: "🎁 గిఫ్ట్ అర్హత!",
      settingsTitle: "✏️ షాప్ వివరాలు, లోగో & గ్యాలరీ సెట్టింగ్స్",
      shopNameLabel: "షాప్ పేరు",
      proprietorLabel: "ప్రొప్రైటర్ పేరు",
      phoneLabel: "ఫోన్ / WhatsApp",
      addressLabel: "షాప్ అడ్రస్",
      logoUploadLabel: "షాప్ లోగో అప్‌లోడ్",
      galleryUploadLabel: "స్క్రోలింగ్ గ్యాలరీ ఫోటో యాడ్ (గరిష్టంగా 8)",
      galleryCount: "గ్యాలరీ ఫోటోలు",
      clearGalleryBtn: "గ్యాలరీ క్లియర్ చేయండి",
      saveSettingsBtn: "షాప్ వివరాలు సేవ్ చేయండి",
    },
    categories: {
      cement: "🧱 సిమెంట్",
      steel: "🔩 స్టీల్ & ఐరన్",
      paints: "🎨 పెయింట్స్",
      hardware: "🏠 రూఫింగ్ & హార్డ్‌వేర్",
    },
  },
};
