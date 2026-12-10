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
    ownerSectionBadge: string;
    ownerSectionTitle: string;
    ownerStory: string;
    ownerHighlights: string[];
    storeGalleryTitle: string;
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
    commission10Label: string;
    pendingCommissionLabel: string;
    progressLabel: string;
    eligibleMsg: string;
    remainingMsg: (pts: number, stamps: number) => string;
    historyTitle: string;
    noHistory: string;
    colDate: string;
    colItem: string;
    colBags: string;
    colAmount: string;
    colCommission: string;
    colPoints: string;
    redeemedTitle: string;
    productsTitle: string;
    productsSubtitle: string;
    allCategories: string;
    noProducts: string;
    noStock: string;
    inStock: (qty: number) => string;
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
    billIdLabel: string;
    authLoginTab: string;
    authRegisterTab: string;
    authLoginTitle: string;
    authRegisterTitle: string;
    authPhoneLabel: string;
    authPinLabel: string;
    authCreatePinLabel: string;
    authLoginBtn: string;
    authRegisterBtn: string;
    authLogoutBtn: string;
    authLoggedInBadge: string;
    loginToBookBtn: string;
    loginRequiredToast: string;
    tabMyAccount: string;
    tabShopProducts: string;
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
    tabNewBookings: string;
    tabBookings: string;
    noNewBookings: string;
    tabProducts: string;
    tabCustomers: string;
    tabReports: string;
    tabSettings: string;
    reportsTitle: string;
    periodToday: string;
    period7Days: string;
    period30Days: string;
    totalSales: string;
    totalBagsSold: string;
    totalBills: string;
    totalCommAccrued: string;
    noSalesInPeriod: string;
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
    painterCommissionHint: (amt: number) => string;
    saveOnlyBtn: string;
    saveWhatsappBtn: string;
    sectionMasons: string;
    sectionPainters: string;
    sectionCustomers: string;
    searchMobilePlaceholder: string;
    searchHistoryBtn: string;
    fullHistoryTitle: string;
    viewHistoryBtn: string;
    settleCommissionBtn: string;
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
      heroBadge: "Wholesale Steel, Cement, Paints & Hardware Store",
      heroTitleSuffix: "Chandur",
      heroSubtitle:
        "Your trusted store for quality Cement, TMT Steel, Paints, and construction materials at wholesale prices. Book your required quantity online or check your loyalty rewards.",
      openCustomerBtn: "Customer Portal (Book Products & Rewards)",
      openAdminBtn: "Owner Admin Panel",
      m50: "50 Points",
      m100: "100 Points",
      m150: "150 Points",
      m200: "500 Bags / 10 Stamps",
      m50Label: "Bronze Level",
      m100Label: "Silver Star",
      m150Label: "Gold Level",
      m200Label: "Special Shop Reward!",
      locationTitle: "Shop Address & Location",
      viewOnMaps: "View on Google Maps",
      contactTitle: "Shop Details & Contact",
      callNow: "Call Now",
      offeringsTitle: "Products & Services We Provide",
      viewProductsArrow: "Browse Available Products",
      offerings: [
        {
          title: "All Types of Cements",
          desc: "UltraTech, Kakatiya, Chettinad & all leading cement brands available at wholesale prices.",
        },
        {
          title: "Steel & Iron Rods",
          desc: "MS Life 600+ AF Star TMT 550D Steel, MS Rods, Binding Wire & all sizes of iron.",
        },
        {
          title: "Paints, Roofing & Hardware",
          desc: "All types of paints, color-coated roofing sheets, Dr. Fixit waterproofing & complete hardware items.",
        },
        {
          title: "Additional Services",
          desc: "Building plans, Municipal / Panchayat building permissions, and housing loan processing assistance.",
        },
      ],
      ownerSectionBadge: "Trusted Seller in Chandur Region",
      ownerSectionTitle: "Meet Our Proprietor",
      ownerStory:
        "Led by Sangepu Ganesh, Sri Ganesh Steels & Cement is one of the most trusted building-material suppliers in the Chandur region—known for 100% genuine cement and TMT steel brands, transparent wholesale pricing, timely delivery, and rewarding loyal masons and painters.",
      ownerHighlights: [
        "100% Genuine & Branded Materials",
        "Direct Wholesale Rates in Chandur",
        "Mason Rewards & Painter 8% Commission",
        "Fast Order Confirmation by Call",
      ],
      storeGalleryTitle: "Our Store & Stock Gallery",
    },
    customer: {
      portalTitle: "Customer Portal",
      portalSubtitle: "Book Products & Check Rewards / Commission",
      lookupTitle: "Check Your Rewards, 8% Painter Commission & Purchase History",
      lookupPlaceholder: "Enter your 10-digit mobile number...",
      lookupBtn: "Check My Account",
      searchingBtn: "Searching...",
      notFoundTitle: "This mobile number is not registered yet.",
      notFoundDesc:
        "Contact the shop to register your purchases and start earning rewards:",
      roleMason: "Mason",
      rolePainter: "Painter",
      roleCustomer: "Customer",
      totalBags: "Total Bags",
      totalSpent: "Total Purchased",
      stampsLabel: "Stamps (1 per 50 bags)",
      pointsLabel: "Reward Points",
      commission10Label: "8% Commission Earned",
      pendingCommissionLabel: "Pending Commission",
      progressLabel: "500 Cement Bags Reward Progress",
      eligibleMsg:
        "Congratulations! You completed 500 cement bags and are eligible for your Special Reward! Visit the shop to claim it.",
      remainingMsg: (bags, stamps) =>
        `Only ${bags} more bags (or ${stamps} more stamps) to reach 500 bags and win your Special Reward!`,
      historyTitle: "Purchase History",
      noHistory: "No purchase history recorded yet.",
      colDate: "Date",
      colItem: "Items",
      colBags: "Bags / Units",
      colAmount: "Amount (₹)",
      colCommission: "8% Comm. (₹)",
      colPoints: "Points",
      redeemedTitle: "Rewards & Commission Settled",
      productsTitle: "Shop Products & Booking (Cement, Steel, Paints)",
      productsSubtitle:
        "Book your required quantity — our shop owner will call you shortly to confirm your order.",
      allCategories: "All",
      noProducts:
        "No products available in this category right now. Please call the shop for enquiries.",
      noStock: "No Stock",
      inStock: (qty) => `In Stock: ${qty}`,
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
      billIdLabel: "Bill ID",
      authLoginTab: "Customer Login",
      authRegisterTab: "New Account",
      authLoginTitle: "Login with Mobile Number & PIN to view your Rewards & History",
      authRegisterTitle: "Create your Mobile Number & 6-Digit PIN Account",
      authPhoneLabel: "Mobile Number (10 digits) *",
      authPinLabel: "6-Digit PIN / Password *",
      authCreatePinLabel: "Create 6-Digit PIN / Password *",
      authLoginBtn: "Login to My Account",
      authRegisterBtn: "Create Account & Login",
      authLogoutBtn: "Logout",
      authLoggedInBadge: "Logged In",
      loginToBookBtn: "Login to Book",
      loginRequiredToast: "Please login or create an account first to book products.",
      tabMyAccount: "My Profile & Rewards",
      tabShopProducts: "Shop Products",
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
      tabNewBookings: "New Bookings",
      tabBookings: "Bookings",
      noNewBookings: "No new pending bookings right now.",
      tabProducts: "Products & Stock",
      tabCustomers: "Masons, Painters & Customers",
      tabReports: "Sales Reports",
      tabSettings: "Shop Details & Gallery",
      reportsTitle: "Sales & Commission Reports",
      periodToday: "Today",
      period7Days: "Last 7 Days",
      period30Days: "Last 30 Days",
      totalSales: "Total Sales",
      totalBagsSold: "Cement Bags Sold",
      totalBills: "Total Bills",
      totalCommAccrued: "8% Painter Comm.",
      noSalesInPeriod: "No sales recorded in this period.",
      noBookings: "No customer bookings received yet.",
      pendingCall: "Pending Call",
      confirmed: "Confirmed",
      cancelled: "Cancelled",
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
      recordPurchaseTitle: "Record Store Purchase, Stamps & 8% Painter Commission",
      roleLabel: "Member Type",
      phoneIdLabel: "Mobile Number (10-digit ID) *",
      nameLabel: "Name *",
      villageLabel: "Village / Area",
      dateLabel: "Purchase Date",
      itemDetailsLabel: "Purchase Details",
      bagsLabel: "Bags / Units (50 cement bags = 1 stamp)",
      amountLabel: "Bill Amount (₹)",
      pointsLabel: "Reward Points Added",
      painterCommissionHint: (amt) =>
        `8% Painter Commission auto-added on this bill: ₹${amt.toLocaleString("en-IN")}`,
      saveOnlyBtn: "Save Purchase",
      saveWhatsappBtn: "Save & Send WhatsApp",
      sectionMasons: "Masons",
      sectionPainters: "Painters (8% Comm.)",
      sectionCustomers: "Normal Customers",
      searchMobilePlaceholder: "Search by 10-digit mobile number for full purchase history...",
      searchHistoryBtn: "Search History",
      fullHistoryTitle: "Complete Purchase & Commission History",
      viewHistoryBtn: "Full History",
      settleCommissionBtn: "Pay Comm.",
      addPurchaseBtn: "+ Add Purchase",
      giveRewardBtn: "Mark Reward Given",
      giftEligibleBadge: "Reward Eligible (500 Bags)!",
      settingsTitle: "Shop Details, Logo & Gallery Settings",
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
      cement: "Cement",
      steel: "Steel & Iron",
      paints: "Paints",
      hardware: "Roofing & Hardware",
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
      heroBadge: "హోల్‌సేల్ స్టీల్, సిమెంట్, పెయింట్స్ & హార్డ్‌వేర్ షాప్",
      heroTitleSuffix: "చండూరు",
      heroSubtitle:
        "నాణ్యమైన సిమెంట్, TMT స్టీల్, పెయింట్స్ మరియు నిర్మాణ సామాగ్రి సరసమైన హోల్‌సేల్ ధరలకు లభించే నమ్మకమైన షాప్. మీకు కావాల్సిన ప్రొడక్ట్స్ బుక్ చేసుకోండి లేదా మీ రివార్డ్ పాయింట్స్ చూసుకోండి.",
      openCustomerBtn: "కస్టమర్ పోర్టల్ (ప్రొడక్ట్స్ బుకింగ్ & రివార్డ్స్)",
      openAdminBtn: "ఓనర్ అడ్మిన్ ప్యానెల్",
      m50: "50 పాయింట్స్",
      m100: "100 పాయింట్స్",
      m150: "150 పాయింట్స్",
      m200: "500 బస్తాలు / 10 స్టాంపులు",
      m50Label: "బ్రాంజ్ లెవెల్",
      m100Label: "సిల్వర్ స్టార్",
      m150Label: "గోల్డ్ లెవెల్",
      m200Label: "ప్రత్యేక షాప్ రివార్డ్!",
      locationTitle: "షాప్ అడ్రస్ & లొకేషన్",
      viewOnMaps: "Google Maps లో చూడండి",
      contactTitle: "షాప్ వివరాలు & సంప్రదింపు",
      callNow: "కాల్ చేయండి",
      offeringsTitle: "మా వద్ద లభించే నిర్మాణ సామాగ్రి & సేవలు",
      viewProductsArrow: "అందుబాటులో ఉన్న ప్రొడక్ట్స్ చూడండి",
      offerings: [
        {
          title: "అన్ని రకాల సిమెంట్లు",
          desc: "UltraTech (అల్ట్రాటెక్), Kakatiya (కాకతీయ), Chettinad (చెట్టినాడ్) & అన్ని ప్రముఖ బ్రాండ్ల సిమెంట్లు హోల్‌సేల్ ధరలకు.",
        },
        {
          title: "స్టీల్ & ఐరన్ రాడ్స్",
          desc: "MS Life 600+ AF Star TMT 550D స్టీల్, MS రాడ్స్ (MS Rods), బైండింగ్ వైర్ & అన్ని సైజుల ఐరన్.",
        },
        {
          title: "పెయింట్స్, రూఫింగ్ & హార్డ్‌వేర్",
          desc: "అన్ని రకాల పెయింట్స్, కలర్ కోటెడ్ రూఫింగ్ షీట్స్, Dr. Fixit వాటర్ ప్రూఫింగ్ & పూర్తి హార్డ్‌వేర్ ఐటమ్స్.",
        },
        {
          title: "అదనపు సేవలు",
          desc: "బిల్డింగ్ ప్లాన్స్, మున్సిపల్ / పంచాయతీ బిల్డింగ్ పర్మిషన్లు మరియు హౌసింగ్ లోన్ ప్రాసెసింగ్ సదుపాయం.",
        },
      ],
      ownerSectionBadge: "చండూరు ప్రాంతంలో నమ్మకమైన వ్యాపారి",
      ownerSectionTitle: "మా షాప్ ప్రొప్రైటర్",
      ownerStory:
        "సంగెపు గణేష్ గారి ఆధ్వర్యంలో నడుస్తున్న శ్రీ గణేష్ స్టీల్స్ అండ్ సిమెంట్, చండూరు ప్రాంతంలో అత్యంత నమ్మకమైన బిల్డింగ్ మెటీరియల్ షాప్‌లలో ఒకటి. 100% నాణ్యమైన బ్రాండెడ్ సిమెంట్ & TMT స్టీల్, హోల్‌సేల్ ధరలు, సమయానికి డెలివరీ మరియు మేస్త్రీలు, పెయింటర్స్‌కు ప్రత్యేక రివార్డులతో సేవలందిస్తున్నాము.",
      ownerHighlights: [
        "100% అసలైన బ్రాండెడ్ సామాగ్రి",
        "చండూరులో సరసమైన హోల్‌సేల్ ధరలు",
        "మేస్త్రీ రివార్డ్స్ & పెయింటర్ 8% కమిషన్",
        "ఫోన్ ద్వారా తక్షణ ఆర్డర్ కన్ఫర్మేషన్",
      ],
      storeGalleryTitle: "మా షాప్ & స్టాక్ గ్యాలరీ",
    },
    customer: {
      portalTitle: "కస్టమర్ పోర్టల్",
      portalSubtitle: "ప్రొడక్ట్స్ బుకింగ్ & రివార్డ్స్ / కమిషన్ చెక్",
      lookupTitle: "మీ రివార్డ్స్, 8% పెయింటర్ కమిషన్ & కొనుగోలు చరిత్ర చూసుకోండి",
      lookupPlaceholder: "మీ 10 అంకెల ఫోన్ నంబర్ ఎంటర్ చేయండి...",
      lookupBtn: "నా ఖాతా చూపించు",
      searchingBtn: "వెతుకుతోంది...",
      notFoundTitle: "ఈ ఫోన్ నంబర్ రిజిస్టర్ కాలేదు.",
      notFoundDesc:
        "మీ కొనుగోళ్లకు పాయింట్స్ జమ కావడానికి షాప్ వద్ద సంప్రదించండి:",
      roleMason: "మేస్త్రి",
      rolePainter: "పెయింటర్",
      roleCustomer: "కస్టమర్",
      totalBags: "మొత్తం బస్తాలు",
      totalSpent: "మొత్తం కొనుగోలు",
      stampsLabel: "స్టాంపులు (50 బస్తాలకు 1)",
      pointsLabel: "రివార్డ్ పాయింట్స్",
      commission10Label: "మొత్తం 8% కమిషన్",
      pendingCommissionLabel: "బాకీ ఉన్న కమిషన్",
      progressLabel: "500 సిమెంట్ బస్తాల రివార్డ్ ప్రోగ్రెస్",
      eligibleMsg:
        "అభినందనలు! మీరు 500 సిమెంట్ బస్తాల లక్ష్యాన్ని పూర్తి చేసి ప్రత్యేక రివార్డ్‌కు అర్హులయ్యారు! షాప్‌కు వచ్చి అందుకోండి.",
      remainingMsg: (bags, stamps) =>
        `ప్రత్యేక రివార్డ్ పొందడానికి 500 బస్తాల లక్ష్యానికి ఇంకా ${bags} బస్తాలు (లేదా ${stamps} స్టాంపులు) మాత్రమే కావాలి!`,
      historyTitle: "కొనుగోలు చరిత్ర (Purchase History)",
      noHistory: "ఇంకా కొనుగోలు చరిత్ర నమోదు కాలేదు.",
      colDate: "తేదీ",
      colItem: "వివరాలు",
      colBags: "బస్తాలు / యూనిట్లు",
      colAmount: "మొత్తం (₹)",
      colCommission: "8% కమిషన్ (₹)",
      colPoints: "పాయింట్స్",
      redeemedTitle: "అందుకున్న బహుమతులు & కమిషన్",
      productsTitle: "షాప్ ప్రొడక్ట్స్ & బుకింగ్ (సిమెంట్, స్టీల్, పెయింట్స్)",
      productsSubtitle:
        "మీకు కావాల్సిన పరిమాణాన్ని బుక్ చేయండి — మా షాప్ ఓనర్ మీకు కాల్ చేసి ఆర్డర్ కన్ఫర్మ్ చేస్తారు.",
      allCategories: "అన్నీ",
      noProducts:
        "ప్రస్తుతం ఈ విభాగంలో ప్రొడక్ట్స్ లేవు. వివరాలకు షాప్ నంబర్‌కు కాల్ చేయండి.",
      noStock: "No Stock",
      inStock: (qty) => `స్టాక్ ఉంది: ${qty}`,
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
      billIdLabel: "బిల్ ID",
      authLoginTab: "కస్టమర్ లాగిన్",
      authRegisterTab: "కొత్త ఖాతా",
      authLoginTitle: "మీ రివార్డ్స్ & కొనుగోలు చరిత్ర చూడటానికి మొబైల్ నంబర్ & PIN తో లాగిన్ అవ్వండి",
      authRegisterTitle: "మొబైల్ నంబర్ & 6-అంకెల PIN తో కొత్త ఖాతా తెరవండి",
      authPhoneLabel: "ఫోన్ నంబర్ (10 అంకెలు) *",
      authPinLabel: "6-అంకెల PIN / పాస్‌వర్డ్ *",
      authCreatePinLabel: "6-అంకెల PIN / పాస్‌వర్డ్ సెట్ చేయండి *",
      authLoginBtn: "లాగిన్ చేయండి",
      authRegisterBtn: "ఖాతా తెరవండి & లాగిన్",
      authLogoutBtn: "లాగౌట్",
      authLoggedInBadge: "లాగిన్ అయ్యారు",
      loginToBookBtn: "బుక్ చేయడానికి లాగిన్ అవ్వండి",
      loginRequiredToast: "ప్రొడక్ట్స్ బుక్ చేయడానికి ముందుగా లాగిన్ అవ్వండి లేదా కొత్త ఖాతా తెరవండి.",
      tabMyAccount: "నా ప్రొఫైల్ & రివార్డ్స్",
      tabShopProducts: "షాప్ ప్రొడక్ట్స్",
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
      tabNewBookings: "కొత్త బుకింగ్స్",
      tabBookings: "బుకింగ్స్",
      noNewBookings: "ప్రస్తుతం కొత్త పెండింగ్ బుకింగ్స్ లేవు.",
      tabProducts: "ప్రొడక్ట్స్ & స్టాక్",
      tabCustomers: "మేస్త్రీలు, పెయింటర్స్ & కస్టమర్లు",
      tabReports: "సేల్స్ రిపోర్ట్స్",
      tabSettings: "షాప్ వివరాలు & గ్యాలరీ",
      reportsTitle: "సేల్స్ & కమిషన్ రిపోర్ట్స్",
      periodToday: "ఈరోజు",
      period7Days: "గత 7 రోజులు",
      period30Days: "గత 30 రోజులు",
      totalSales: "మొత్తం అమ్మకాలు",
      totalBagsSold: "అమ్మిన సిమెంట్ బస్తాలు",
      totalBills: "మొత్తం బిల్లులు",
      totalCommAccrued: "8% పెయింటర్ కమిషన్",
      noSalesInPeriod: "ఈ వ్యవధిలో అమ్మకాలు నమోదు కాలేదు.",
      noBookings: "ఇంకా కస్టమర్ బుకింగ్స్ ఏవీ రాలేదు.",
      pendingCall: "Pending Call",
      confirmed: "Confirmed",
      cancelled: "Cancelled",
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
      recordPurchaseTitle: "షాప్ కొనుగోలు, స్టాంపులు & 8% పెయింటర్ కమిషన్ నమోదు",
      roleLabel: "విభాగం (Role)",
      phoneIdLabel: "ఫోన్ నంబర్ (10 అంకెలు - ID) *",
      nameLabel: "పేరు *",
      villageLabel: "గ్రామం / ఏరియా",
      dateLabel: "కొనుగోలు తేదీ",
      itemDetailsLabel: "కొనుగోలు వివరాలు",
      bagsLabel: "బస్తాలు / యూనిట్లు (50 సిమెంట్ బస్తాలు = 1 స్టాంప్)",
      amountLabel: "బిల్లు మొత్తం (₹)",
      pointsLabel: "జతచేసే రివార్డ్ పాయింట్స్",
      painterCommissionHint: (amt) =>
        `ఈ బిల్లుపై 8% పెయింటర్ కమిషన్ ఆటోమేటిక్‌గా జమ అవుతుంది: ₹${amt.toLocaleString("en-IN")}`,
      saveOnlyBtn: "సేవ్ చేయండి",
      saveWhatsappBtn: "సేవ్ & WhatsApp పంపండి",
      sectionMasons: "మేస్త్రీలు",
      sectionPainters: "పెయింటర్స్ (8% కమిషన్)",
      sectionCustomers: "సాధారణ కస్టమర్లు",
      searchMobilePlaceholder: "పూర్తి కొనుగోలు చరిత్ర కోసం 10 అంకెల ఫోన్ నంబర్‌తో వెతకండి...",
      searchHistoryBtn: "చరిత్ర వెతకండి",
      fullHistoryTitle: "పూర్తి కొనుగోలు & కమిషన్ చరిత్ర",
      viewHistoryBtn: "పూర్తి చరిత్ర",
      settleCommissionBtn: "కమిషన్ చెల్లింపు",
      addPurchaseBtn: "+ కొనుగోలు యాడ్",
      giveRewardBtn: "రివార్డ్ ఇచ్చాము",
      giftEligibleBadge: "రివార్డ్ అర్హత (500 బస్తాలు)!",
      settingsTitle: "షాప్ వివరాలు, లోగో & గ్యాలరీ సెట్టింగ్స్",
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
      cement: "సిమెంట్",
      steel: "స్టీల్ & ఐరన్",
      paints: "పెయింట్స్",
      hardware: "రూఫింగ్ & హార్డ్‌వేర్",
    },
  },
};
