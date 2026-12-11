export function seedIfEmpty(db) {
  const flagshipGallery = [
    '/images/cardinal-bottle.jpg',
    '/images/cardinal-anatomy.jpg',
    'https://wellwithlife.com/cdn/shop/files/women-drinking-sea-buckthorn-juice.webp',
    'https://wellwithlife.com/cdn/shop/files/nutritional-information-of-wellwith-sea-buckthorn-juice.jpg_1.jpg',
    'https://wellwithlife.com/cdn/shop/files/wellwith-sea-buckthorn-pulp-lab-test-report-iit-jammu.webp',
    'https://wellwithlife.com/cdn/shop/files/vitamin-c-content-in-wellwith-sea-buckthorn-pulp.jpg',
    'https://wellwithlife.com/cdn/shop/files/showing-the-health-benefits-of-drinking-sea-buckthorn-juice-pulp.jpg',
    'https://wellwithlife.com/cdn/shop/files/wellwith-sea-buckthorn-juice-is-rich-in-omega-fatty-acids.jpg',
    'https://wellwithlife.com/cdn/shop/files/showing-the-sea-buckthorn-juice-quality.jpg'
  ];

  const existing = db.prepare('SELECT COUNT(*) AS count FROM products').get();
  if (existing.count > 0) {
    // Ensure existing local/seeded DB also reflects updated local actual product images
    db.prepare('UPDATE products SET images = ? WHERE slug = ? AND images NOT LIKE ?').run(
      JSON.stringify(flagshipGallery),
      'wellwith-sea-buckthorn-juice-300ml',
      '%/images/cardinal-bottle.jpg%'
    );
    db.prepare('UPDATE product_variants SET image_url = ? WHERE sku = ?').run(
      '/images/cardinal-bottle.jpg',
      '8906203570055'
    );
    return;
  }

  const insertProduct = db.prepare(`
    INSERT INTO products (
      slug, brand, title, short_title, subtitle, category,
      concern_tags, benefit_tags, good_for, description,
      rating_avg, rating_count, images, accordions,
      fssai, origin, servings_note, residue_note,
      supplement_chart_url, lab_report_url, is_featured
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertVariant = db.prepare(`
    INSERT INTO product_variants (
      product_id, label, badge_text, sub_label, price, mrp, sku, stock, sort_order, image_url
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  // 1. Flagship Product: Sea Buckthorn Juice (Pulp) 300ml
  const flagshipAccordions = [
    {
      key: 'description',
      title: 'Description',
      content:
        'WellWith Sea Buckthorn Juice (Pulp) 300ml is cold-pressed from wild Himalayan berries handpicked from the high-altitude valleys of Ladakh (12,000+ ft). Naturally rich in Vitamin C, rare Omega-7, and 190+ bioactive nutrients, every 10 ml serving delivers concentrated daily cellular nourishment for glowing skin, resilient immunity, and balanced gut health — with zero added sugar, colors, or synthetic thickeners.'
    },
    {
      key: 'ingredients',
      title: 'INGREDIENTS',
      content:
        '99.8% Pure Wild Himalayan Sea Buckthorn Berry Pulp Concentrate (Hippophae rhamnoides L.), Permitted Class II Preservative (INS 211 / Potassium Sorbate within FSSAI limits to preserve raw bioactive potency without pasteurization heat-damage). Zero added sugar, artificial flavors, or synthetic stabilizers.'
    },
    {
      key: 'benefits',
      title: 'BENEFITS',
      content:
        '• Supports radiant skin elasticity & collagen synthesis via rare Omega-7 (palmitoleic acid) & Vitamin E.\n• Strengthens daily immune defense with 12x more Vitamin C than oranges.\n• Soothes gut mucosal lining and aids smoother digestion & nutrient absorption.\n• Natural antioxidant shield (high ORAC score) against oxidative stress and fatigue.'
    },
    {
      key: 'why-choose',
      title: 'WHY CHOOSE WELLWITH',
      content:
        '• Ethically sourced directly from Ladakh farmer cooperatives above 12,000 ft.\n• Retains the natural floating berry oil layer & fine black seed/peel micro-particles — proof of unrefined whole-fruit pulp.\n• Lab-verified purity & nutrient potency tested with IIT Jammu & NABL-accredited laboratories.'
    },
    {
      key: 'how-to-use',
      title: 'HOW TO USE',
      content:
        '1. Shake the glass bottle well before every use so the natural golden berry oil blends evenly.\n2. Mix 10 ml (approx. 2 teaspoons) of Sea Buckthorn Pulp in 150–200 ml of room-temperature or lukewarm water.\n3. Consume once daily on an empty stomach in the morning (or 30 minutes before meals). Optional: add a dash of honey if desired.'
    },
    {
      key: 'research',
      title: 'SCIENCE BACKED RESEARCH',
      content:
        'Clinical literature on Hippophae rhamnoides highlights high concentrations of Omega 3, 6, 7, and 9 fatty acids, flavonoids, and carotenoids that support mucosal regeneration, lipid balance, and antioxidant capacity. Independently assayed at IIT Jammu for Vitamin C and phenolic retention.'
    },
    {
      key: 'shipping',
      title: 'Shipping and Returns',
      content:
        'Free pan-India express shipping on all orders. Orders placed before 2 PM IST ship the same business day and arrive within 2–5 business days. Unopened bottles in original condition are eligible for a 7-day hassle-free replacement or refund if damaged in transit.'
    }
  ];

  const flagshipRes = insertProduct.run(
    'wellwith-sea-buckthorn-juice-300ml',
    'WellWith',
    'Sea Buckthorn Juice (Pulp) 300ml | For Skin, Immunity & Gut Health',
    'Sea Buckthorn Juice (Pulp) 300ml',
    'Wild Ladakh Himalayan Berry Concentrate • 190+ Bioactive Nutrients',
    'Super Nutrition',
    JSON.stringify(['Skin Care', 'Gut Health', 'Immunity', 'Hair Care']),
    JSON.stringify(['DAILY WELLNESS SUPPORT', 'IMMUNITY', 'SKIN-HEALTH']),
    'Glowing Skin, Daily Immunity, Gut Health & Natural Energy',
    'Cold-pressed wild Ladakh Sea Buckthorn Berry Pulp Concentrate rich in Omega-7, Vitamin C, and natural antioxidants. 300ml = 30 glasses.',
    4.72,
    912,
    JSON.stringify(flagshipGallery),
    JSON.stringify(flagshipAccordions),
    '12723055000162',
    'Ladakh, India',
    '300ML = 30 GLASSES',
    'Black residue particles are natural crushed seed/berry nutrients — shake well before pouring.',
    'https://wellwithlife.com/cdn/shop/files/Supplements-Chart_SBT-PULP.jpg?v=17307419481331521546',
    'https://cdn.shopify.com/s/files/1/0685/0681/2616/files/Wellwith_sea_buckthorn_Pulp_Report.pdf?v=1790838223',
    1
  );

  const flagshipId = flagshipRes.lastInsertRowid;
  insertVariant.run(flagshipId, '15 Days - Pulp x 1 bottle', '⚡ Starter Pack', 'Save 11%', 749, 849, '8906203570055', 120, 1, '/images/cardinal-bottle.jpg');
  insertVariant.run(flagshipId, '1 Month - Pulp x 2 bottles', 'Result Oriented', 'Save 16%', 1420, 1698, '8906203570307', 85, 2, 'https://wellwithlife.com/cdn/shop/files/SBT-Packs-2.webp');
  insertVariant.run(flagshipId, '2 Months - Pulp x 4 bottles', 'Value For Money', 'Save 21%', 2656, 3396, '8906203570057', 64, 3, 'https://wellwithlife.com/cdn/shop/files/SBT-Packs-4.webp');
  insertVariant.run(flagshipId, '3 Months - Pulp x 6 bottles', 'Power Deal', 'Save 27%', 3696, 5094, '8906203570059', 42, 4, 'https://wellwithlife.com/cdn/shop/files/SBT-Packs-6.webp');

  // 2. DiaWell Sea Buckthorn Juice
  const diaRes = insertProduct.run(
    'diawell-sea-buckthorn-juice',
    'WellWith',
    'DiaWell Sea Buckthorn Juice | Metabolic & Blood Sugar Support',
    'DiaWell Sea Buckthorn Juice',
    'With Jamun, Karela & Wild Ladakh Sea Buckthorn',
    'Super Nutrition',
    JSON.stringify(['Diabetes Care', 'Gut Health', 'Weight Management']),
    JSON.stringify(['METABOLIC BALANCE', 'SUGAR CARE', 'GUT HEALTH']),
    'Healthy Glucose Metabolism & Daily Vitality',
    'Synergistic blend of Ladakh Sea Buckthorn pulp with Jamun seed, Karela, and Gudmar to support steady daily glucose metabolism.',
    4.8,
    248,
    JSON.stringify(['https://wellwithlife.com/cdn/shop/files/diawell-sea-buckthorn-juice-for-diabetes.webp']),
    JSON.stringify(flagshipAccordions),
    '12723055000162',
    'Ladakh, India',
    '500ML = 25 SERVINGS',
    'Natural herbal extracts settle at the bottom — shake gently before each serving.',
    'https://wellwithlife.com/cdn/shop/files/Supplements-Chart_SBT-PULP.jpg?v=17307419481331521546',
    '',
    1
  );
  insertVariant.run(diaRes.lastInsertRowid, '1 Bottle (500ml)', 'Starter', 'Save 15%', 849, 999, 'WW-DIA-500-1', 70, 1, 'https://wellwithlife.com/cdn/shop/files/diawell-sea-buckthorn-juice-for-diabetes.webp');
  insertVariant.run(diaRes.lastInsertRowid, 'Pack of 2 (1000ml)', 'Best Value', 'Save 22%', 1559, 1998, 'WW-DIA-500-2', 45, 2, 'https://wellwithlife.com/cdn/shop/files/diawell-sea-buckthorn-juice-for-diabetes.webp');

  // 3. Omega 7 Sea Buckthorn Oil Capsules
  const omegaRes = insertProduct.run(
    'omega-7-sea-buckthorn-oil-capsules',
    'WellWith',
    'Omega 7 Sea Buckthorn Oil Capsules | Shark Tank Favorite',
    'Omega 7 Oil Capsules (60 Softgels)',
    'Cold-Pressed Virgin Berry & Seed Oil • Omega 3, 6, 7 & 9',
    'Super Supplements',
    JSON.stringify(['Skin Care', 'Hair Care', 'Joint Pain', 'Female Wellness']),
    JSON.stringify(['OMEGA 3·6·7·9', 'SKIN HYDRATION', 'HEART & JOINTS']),
    'Deep Skin Hydration, Joint Lubrication & Cardiovascular Health',
    '100% pure plant-based Omega-7 softgel capsules extracted from wild Ladakh Sea Buckthorn berries and seeds.',
    4.85,
    415,
    JSON.stringify(['https://wellwithlife.com/cdn/shop/files/omega-7-sea-buckthorn-oil-capsules.webp']),
    JSON.stringify(flagshipAccordions),
    '12723055000162',
    'Ladakh, India',
    '60 SOFTGELS = 30 DAYS',
    'Plant-derived vegan softgels with pure golden berry oil.',
    '',
    '',
    1
  );
  insertVariant.run(omegaRes.lastInsertRowid, '60 Capsules (1 Month)', 'Shark Tank Pick', 'Save 17%', 999, 1199, 'WW-OMG-60-1', 90, 1, 'https://wellwithlife.com/cdn/shop/files/omega-7-sea-buckthorn-oil-capsules.webp');
  insertVariant.run(omegaRes.lastInsertRowid, '120 Capsules (2 Months)', 'Most Popular', 'Save 25%', 1799, 2398, 'WW-OMG-60-2', 60, 2, 'https://wellwithlife.com/cdn/shop/files/omega-7-sea-buckthorn-oil-capsules.webp');

  // 4. Sea Buckthorn Juice With Turmeric 300ml
  const turmRes = insertProduct.run(
    'sea-buckthorn-juice-with-turmeric-300ml',
    'WellWith',
    'Sea Buckthorn Juice With Turmeric 300ml | Joint & Immunity',
    'Sea Buckthorn + Turmeric 300ml',
    'High-Curcumin Lakadong Turmeric + Ladakh Sea Buckthorn Pulp',
    'Super Nutrition',
    JSON.stringify(['Joint Pain', 'Immunity', 'Skin Care', 'Men Wellness']),
    JSON.stringify(['ANTI-INFLAMMATORY', 'JOINT COMFORT', 'IMMUNITY']),
    'Joint Comfort, Recovery & Active Inflammation Defense',
    'Combines wild Himalayan Sea Buckthorn pulp with potent Lakadong turmeric & black pepper extract for high bioavailability.',
    4.76,
    189,
    JSON.stringify(['https://wellwithlife.com/cdn/shop/files/sea-buckthorn-juice-with-turmeric.webp']),
    JSON.stringify(flagshipAccordions),
    '12723055000162',
    'Ladakh & Meghalaya, India',
    '300ML = 30 GLASSES',
    'Natural turmeric and berry pulp sediment is normal — shake well.',
    '',
    '',
    1
  );
  insertVariant.run(turmRes.lastInsertRowid, '1 Bottle (300ml)', 'Starter', 'Save 12%', 799, 899, 'WW-TUR-300-1', 75, 1, 'https://wellwithlife.com/cdn/shop/files/sea-buckthorn-juice-with-turmeric.webp');
  insertVariant.run(turmRes.lastInsertRowid, 'Pack of 2 (600ml)', 'Value Pack', 'Save 20%', 1439, 1798, 'WW-TUR-300-2', 55, 2, 'https://wellwithlife.com/cdn/shop/files/sea-buckthorn-juice-with-turmeric.webp');

  // 5. FemWell Sea Buckthorn Juice
  const femRes = insertProduct.run(
    'femwell-sea-buckthorn-juice',
    'WellWith',
    'FemWell Sea Buckthorn Juice | Women Hormonal & Skin Balance',
    'FemWell Sea Buckthorn Juice',
    'With Shatavari, Ashoka & Wild Sea Buckthorn Berry Pulp',
    'Super Self-Care',
    JSON.stringify(['Female Wellness', 'Skin Care', 'Hair Care']),
    JSON.stringify(['WOMEN WELLNESS', 'HORMONAL BALANCE', 'RADIANT SKIN']),
    'Cycle Comfort, Energy & Radiance for Women',
    'Thoughtfully crafted women’s wellness tonic pairing Ladakh Sea Buckthorn with Shatavari, Lodhra, and Ashoka bark.',
    4.81,
    164,
    JSON.stringify(['https://wellwithlife.com/cdn/shop/files/femwell-sea-buckthorn-juice-for-women.webp']),
    JSON.stringify(flagshipAccordions),
    '12723055000162',
    'Ladakh, India',
    '500ML = 25 SERVINGS',
    'Shake well before serving. Keep refrigerated after opening.',
    '',
    '',
    1
  );
  insertVariant.run(femRes.lastInsertRowid, '1 Bottle (500ml)', 'Starter', 'Save 15%', 849, 999, 'WW-FEM-500-1', 68, 1, 'https://wellwithlife.com/cdn/shop/files/femwell-sea-buckthorn-juice-for-women.webp');
  insertVariant.run(femRes.lastInsertRowid, 'Pack of 2 (1000ml)', 'Result Pack', 'Save 22%', 1559, 1998, 'WW-FEM-500-2', 40, 2, 'https://wellwithlife.com/cdn/shop/files/femwell-sea-buckthorn-juice-for-women.webp');

  // 6. Sea Buckthorn Gummies (for FBT & catalog)
  const gumRes = insertProduct.run(
    'sea-buckthorn-immunity-gummies',
    'WellWith',
    'Sea Buckthorn & Vitamin C Immunity Gummies (30 Gummies)',
    'Sea Buckthorn Gummies (30N)',
    'Tangy Berry Chewables • Kids & Adults Daily Immunity',
    'Super Supplements',
    JSON.stringify(['Immunity', 'Skin Care', 'Weight Management', 'Men Wellness']),
    JSON.stringify(['DAILY IMMUNITY', 'ZERO ADDED SUGAR', 'TASTY CHEW']),
    'On-the-Go Vitamin C & Antioxidant Boost',
    'Delicious pectin-based Sea Buckthorn chewable gummies fortified with natural Vitamin C and Zinc.',
    4.69,
    132,
    JSON.stringify(['https://wellwithlife.com/cdn/shop/files/SBT-Packs-1.webp']),
    JSON.stringify(flagshipAccordions),
    '12723055000162',
    'Ladakh, India',
    '30 GUMMIES = 30 DAYS',
    'Store in a cool, dry place away from direct sunlight.',
    '',
    '',
    0
  );
  insertVariant.run(gumRes.lastInsertRowid, '30 Gummies Jar', 'Combo Add-on', 'Save 17%', 499, 599, 'WW-GUM-30-1', 100, 1, 'https://wellwithlife.com/cdn/shop/files/SBT-Packs-1.webp');

  // Coupons
  const insertCoupon = db.prepare(`
    INSERT INTO coupons (code, discount_type, discount_value, min_order, description, active)
    VALUES (?, ?, ?, ?, ?, 1)
  `);
  insertCoupon.run('WELLCOME5', 'percent', 5, 0, 'Extra 5% OFF on all orders');
  insertCoupon.run('SEABUCK10', 'percent', 10, 1400, 'Extra 10% OFF on orders above ₹1,400');
  insertCoupon.run('WELLNESS200', 'flat', 200, 2200, 'Flat ₹200 OFF on orders above ₹2,200');

  // Reviews for flagship product (matching 912 count summary + rich sortable rows)
  const insertReview = db.prepare(`
    INSERT INTO reviews (
      product_id, author_name, author_email, location, rating, title, body, verified, media_urls, helpful_count, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const reviewRows = [
    [
      'Ananya Sharma',
      'ananya@example.com',
      'Bengaluru',
      5,
      'Visible skin glow in 3 weeks!',
      'I started taking 10 ml every morning in lukewarm water. My digestion feels lighter and my skin looks noticeably clearer and hydrated. Love that there is zero added sugar.',
      1,
      JSON.stringify(['https://wellwithlife.com/cdn/shop/files/women-drinking-sea-buckthorn-juice.webp']),
      28,
      '2026-12-05 09:15:00'
    ],
    [
      'Rohan Mehta',
      'rohan@example.com',
      'Mumbai',
      5,
      'Genuine Ladakh pulp — you can see the berry oil',
      'Compared to watery juices I tried earlier, WellWith actually has the rich golden oil ring on top and natural berry residue. Tangy taste and great energy through the workday.',
      1,
      JSON.stringify(['https://wellwithlife.com/cdn/shop/files/showing-the-sea-buckthorn-juice-quality.jpg']),
      21,
      '2026-12-03 14:40:00'
    ],
    [
      'Priya Nair',
      'priya@example.com',
      'Kochi',
      5,
      'Ordered the 2-month pack after seeing Shark Tank',
      'My whole family takes a glass before breakfast now. Packaging is sturdy glass and delivery arrived in 3 days. Great value on the 4-bottle pack.',
      1,
      JSON.stringify(['https://wellwithlife.com/cdn/shop/files/sea-buckthorn-pulp-concentrate.webp']),
      17,
      '2026-12-01 11:20:00'
    ],
    [
      'Vikramaditya Joshi',
      'vikram@example.com',
      'Pune',
      4,
      'Strong tangy taste, works well for gut health',
      'Very concentrated and sour if taken plain, so mixing in 200ml water with a drop of honey works best. Acidity and morning bloating reduced within 10 days.',
      1,
      JSON.stringify([]),
      14,
      '2026-11-28 08:10:00'
    ],
    [
      'Meera Krishnan',
      'meera@example.com',
      'Chennai',
      5,
      'Lab report transparency builds real trust',
      'Being able to open the IIT Jammu test report directly on the product page convinced me to switch. Hair fall has also reduced noticeably after 1 month.',
      1,
      JSON.stringify(['https://wellwithlife.com/cdn/shop/files/wellwith-sea-buckthorn-pulp-lab-test-report-iit-jammu.webp']),
      19,
      '2026-11-24 18:05:00'
    ],
    [
      'Siddharth Kapoor',
      'sid@example.com',
      'New Delhi',
      5,
      'Best daily immunity shot',
      'Seasonal sniffles used to hit me every month. Two bottles in and my stamina and morning freshness are much better.',
      1,
      JSON.stringify([]),
      9,
      '2026-11-20 10:00:00'
    ],
    [
      'Kavita Deshmukh',
      'kavita@example.com',
      'Hyderabad',
      4,
      'Good quality glass bottle & measuring guide',
      'Love that one 300ml bottle genuinely lasts 30 glasses. Wish the measuring cap had slightly bolder ml markings, otherwise 5 stars for quality.',
      1,
      JSON.stringify([]),
      6,
      '2026-11-15 16:30:00'
    ],
    [
      'Arjun Verma',
      'arjun@example.com',
      'Chandigarh',
      5,
      'Power Deal 6-bottle pack is unbeatable',
      'My parents and I both use it daily. The Omega-7 and Vitamin C combo keeps skin supple even in dry winter weather.',
      1,
      JSON.stringify(['https://wellwithlife.com/cdn/shop/files/showing-the-health-benefits-of-drinking-sea-buckthorn-juice-pulp.jpg']),
      12,
      '2026-11-10 12:45:00'
    ],
    [
      'Neha Gupta',
      'neha@example.com',
      'Jaipur',
      3,
      'Takes getting used to the tartness',
      'Pure unsweetened pulp is quite tart on the first sip, though I appreciate that nothing artificial is added. Mixing with chilled water helps.',
      1,
      JSON.stringify([]),
      4,
      '2026-11-02 09:00:00'
    ]
  ];

  for (const row of reviewRows) {
    insertReview.run(flagshipId, ...row);
  }

  // Blogs: The Monk's Journal
  const insertBlog = db.prepare(`
    INSERT INTO blogs (slug, title, excerpt, content, image_url, category, published_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  insertBlog.run(
    'why-ladakh-sea-buckthorn-is-called-the-wonder-berry',
    'Why Ladakh Sea Buckthorn Is Called the Himalayan Wonder Berry',
    'At 12,000 feet above sea level, harsh UV and sub-zero winds push wild sea buckthorn berries to pack 190+ bioactive compounds into every drop.',
    'Growing wild across the pristine cold-desert valleys of Leh and Ladakh, Hippophae rhamnoides survives temperatures from -40°C to +40°C. To protect itself, the golden-orange berry synthesizes an extraordinary profile of Vitamin C, carotenoids, flavonoids, and all four Omega fatty acids (3, 6, 7, and 9).\n\nUnlike diluted fruit blends, unrefined sea buckthorn pulp preserves both the water-soluble antioxidants and the lipid-rich berry oil layer — giving your skin, gut lining, and immune cells complete whole-berry nutrition in just 10 ml a day.',
    'https://wellwithlife.com/cdn/shop/files/women-drinking-sea-buckthorn-juice.webp',
    'Ladakh Sourcing',
    'Dec 04, 2026'
  );

  insertBlog.run(
    'omega-7-for-skin-and-gut-mucosal-health',
    'The Rare Power of Plant Omega-7 for Skin & Gut Health',
    'Most plant oils stop at Omega-3 or 6. Discover why palmitoleic acid (Omega-7) in sea buckthorn is uniquely suited for collagen and mucosal barrier repair.',
    'Omega-7 (palmitoleic acid) is a rare monounsaturated fatty acid naturally present in healthy human skin sebum and mucous membranes. As we age or face urban pollution, natural levels decline.\n\nSea Buckthorn pulp and virgin berry oil are among the richest botanical sources of Omega-7 on Earth. Daily intake helps lock in deep dermal hydration from within while soothing sensitive stomach and digestive linings.',
    'https://wellwithlife.com/cdn/shop/files/wellwith-sea-buckthorn-juice-is-rich-in-omega-fatty-acids.jpg',
    'Nutrition Science',
    'Nov 22, 2026'
  );

  insertBlog.run(
    'understanding-black-residue-and-oil-layer-in-pure-pulp',
    'Why Pure Sea Buckthorn Juice Has Floating Oil & Dark Berry Particles',
    'See a golden oil ring at the neck of your bottle or tiny dark specks at the bottom? Here is why that is the clearest proof of unrefined purity.',
    'Many commercial juices are filtered, clarified, and stripped of their pulp oils so they look uniform on a shelf. Unfortunately, stripping the oil removes Omega-7, and heavy filtration strips polyphenol-rich berry skin micro-particles.\n\nAt WellWith, we keep the whole crushed berry intact. The golden oil ring is virgin berry oil rising naturally, and the dark particles are micro-milled seed coat and berry fiber. Simply give the bottle a brisk shake before pouring your 10 ml glass!',
    'https://wellwithlife.com/cdn/shop/files/showing-the-sea-buckthorn-juice-quality.jpg',
    'Purity Guide',
    'Nov 10, 2026'
  );

  // 8 FAQs
  const insertFaq = db.prepare('INSERT INTO faqs (question, answer, sort_order) VALUES (?, ?, ?)');
  const faqData = [
    [
      'What makes WellWith Sea Buckthorn Juice different from regular juices?',
      'WellWith uses 99.8% concentrated wild Ladakh Sea Buckthorn berry pulp rather than diluted water-heavy blends. Each 300ml glass bottle provides 30 daily servings (10 ml each) with zero added sugar, synthetic colors, or thickeners.'
    ],
    [
      'How do I consume Sea Buckthorn Pulp every day?',
      'Shake the bottle well, measure 10 ml (about 2 teaspoons), and mix into 150–200 ml of room-temperature or lukewarm water. Drink once daily on an empty stomach in the morning.'
    ],
    [
      'Why do I see a golden oil layer or tiny black particles in the bottle?',
      'That is completely natural and a hallmark of unrefined pulp! The golden layer is pure Omega-rich berry oil, and the tiny dark particles are crushed berry seed and peel micro-fibers. Just shake before pouring.'
    ],
    [
      'Is it safe for daily long-term use and what about lab testing?',
      'Yes, it is FSSAI certified (Lic. No. 12723055000162) and independently tested at IIT Jammu & NABL labs for nutrient retention, heavy metals, and microbial safety. If you are pregnant, nursing, or on prescription medication, consult your physician.'
    ],
    [
      'How long does one 300ml bottle last?',
      'At the recommended 10 ml daily serving, one 300ml bottle gives you 30 full glasses (1 month for light maintenance or 15–30 days depending on individual routine; our 2-bottle pack covers 30–60 days).'
    ],
    [
      'Does it contain added sugar or artificial preservatives?',
      'It contains zero added sugar, zero artificial flavors, and zero synthetic colors. We use only minimal FSSAI-approved food-grade preservation to keep raw berry bioactives stable without destructive high-heat pasteurization.'
    ],
    [
      'Can I combine Sea Buckthorn Juice with Omega 7 Capsules or Turmeric Juice?',
      'Yes! Many customers pair morning Sea Buckthorn Juice with Omega 7 Oil Capsules after lunch for enhanced skin hydration and joint support.'
    ],
    [
      'How should I store the bottle and how fast is delivery?',
      'Store away from direct sunlight in a cool, dry place before opening; refrigerate after opening and finish within 45 days. All orders include free pan-India shipping and deliver in 2–5 business days.'
    ]
  ];
  faqData.forEach(([q, a], idx) => insertFaq.run(q, a, idx + 1));

  // Sample Orders for Admin Dashboard & Order Tracking demo
  const insertOrder = db.prepare(`
    INSERT INTO orders (
      order_number, session_id, customer_name, customer_email, customer_phone,
      shipping_address, city, state, pincode, payment_method, payment_status,
      order_status, subtotal, mrp_savings, discount_amount, coupon_code,
      shipping_fee, total, free_gifts, items, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertOrder.run(
    'WW-2026-1041',
    'seed-session-1',
    'Aarav Malhotra',
    'aarav@example.com',
    '9876543210',
    '402 Palm Grove Residency, Sector 62',
    'Noida',
    'Uttar Pradesh',
    '201301',
    'UPI',
    'paid',
    'shipped',
    1420,
    278,
    71,
    'WELLCOME5',
    0,
    1349,
    JSON.stringify([]),
    JSON.stringify([
      {
        product_id: flagshipId,
        title: 'Sea Buckthorn Juice (Pulp) 300ml',
        variant_label: '1 Month - Pulp x 2 bottles',
        quantity: 1,
        price: 1420,
        mrp: 1698
      }
    ]),
    '2026-12-09 11:30:00'
  );

  insertOrder.run(
    'WW-2026-1042',
    'seed-session-2',
    'Divya Nair',
    'divya@example.com',
    '9811223344',
    '18 Indiranagar 12th Main',
    'Bengaluru',
    'Karnataka',
    '560038',
    'CARD',
    'paid',
    'confirmed',
    2656,
    740,
    132.8,
    'WELLCOME5',
    0,
    2523.2,
    JSON.stringify([{ id: 'gift-1500', title: 'Herbal Sea Buckthorn Toothpaste (Free Gift)', value: 180 }]),
    JSON.stringify([
      {
        product_id: flagshipId,
        title: 'Sea Buckthorn Juice (Pulp) 300ml',
        variant_label: '2 Months - Pulp x 4 bottles',
        quantity: 1,
        price: 2656,
        mrp: 3396
      }
    ]),
    '2026-12-10 16:45:00'
  );
}
