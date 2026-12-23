export function seedIfEmpty(db) {
  const flagshipGallery = [
    '/images/offroot-bottle-front.jpeg',
    '/images/offroot-benefits-hero.png',
    '/images/offroot-morning-ritual.png',
    '/images/offroot-drink-iron.png',
    '/images/offroot-why-choose.jpeg',
    '/images/offroot-nutrition-powerhouse.jpeg',
    '/images/offroot-bottle-back.png',
    '/images/offroot-nutrition-chart.png',
    '/images/cardinal-bottle.jpeg',
    '/images/cardinal-anatomy.jpeg'
  ];

  const existing = db.prepare('SELECT COUNT(*) AS count FROM products').get();
  if (existing.count > 0) {
    // Sync any existing database from legacy external URLs to local /images/* assets
    const hasLegacy = db
      .prepare("SELECT COUNT(*) AS cnt FROM products WHERE images LIKE '%wellwithlife.com%' OR images LIKE '%.jpg%'")
      .get();
    if (hasLegacy.cnt > 0) {
      db.prepare('UPDATE products SET images = ?, supplement_chart_url = ? WHERE slug = ?').run(
        JSON.stringify(flagshipGallery),
        '/images/offroot-nutrition-chart.png',
        'wellwith-sea-buckthorn-juice-300ml'
      );
      db.prepare('UPDATE products SET images = ?, supplement_chart_url = ? WHERE slug = ?').run(
        JSON.stringify(['/images/offroot-bottle-back.png']),
        '/images/offroot-nutrition-chart.png',
        'diawell-sea-buckthorn-juice'
      );
      db.prepare('UPDATE products SET images = ? WHERE slug = ?').run(
        JSON.stringify(['/images/cardinal-bottle.jpeg']),
        'omega-7-sea-buckthorn-oil-capsules'
      );
      db.prepare('UPDATE products SET images = ? WHERE slug = ?').run(
        JSON.stringify(['/images/offroot-drink-iron.png']),
        'sea-buckthorn-juice-with-turmeric-300ml'
      );
      db.prepare('UPDATE products SET images = ? WHERE slug = ?').run(
        JSON.stringify(['/images/offroot-benefits-hero.png']),
        'femwell-sea-buckthorn-juice'
      );
      db.prepare('UPDATE products SET images = ? WHERE slug = ?').run(
        JSON.stringify(['/images/offroot-morning-ritual.png']),
        'sea-buckthorn-immunity-gummies'
      );

      db.prepare('UPDATE product_variants SET image_url = ? WHERE sku = ?').run('/images/offroot-bottle-front.jpeg', '8906203570055');
      db.prepare('UPDATE product_variants SET image_url = ? WHERE sku = ?').run('/images/offroot-benefits-hero.png', '8906203570307');
      db.prepare('UPDATE product_variants SET image_url = ? WHERE sku = ?').run('/images/offroot-morning-ritual.png', '8906203570057');
      db.prepare('UPDATE product_variants SET image_url = ? WHERE sku = ?').run('/images/offroot-drink-iron.png', '8906203570059');

      db.prepare('UPDATE product_variants SET image_url = ? WHERE sku LIKE ?').run('/images/offroot-bottle-back.png', 'WW-DIA-%');
      db.prepare('UPDATE product_variants SET image_url = ? WHERE sku LIKE ?').run('/images/cardinal-bottle.jpeg', 'WW-OMG-%');
      db.prepare('UPDATE product_variants SET image_url = ? WHERE sku LIKE ?').run('/images/offroot-drink-iron.png', 'WW-TUR-%');
      db.prepare('UPDATE product_variants SET image_url = ? WHERE sku LIKE ?').run('/images/offroot-benefits-hero.png', 'WW-FEM-%');
      db.prepare('UPDATE product_variants SET image_url = ? WHERE sku LIKE ?').run('/images/offroot-morning-ritual.png', 'WW-GUM-%');

      db.prepare("UPDATE reviews SET media_urls = ? WHERE media_urls LIKE '%wellwithlife.com%'").run(
        JSON.stringify(['/images/offroot-morning-ritual.png'])
      );
      db.prepare("UPDATE blogs SET image_url = ? WHERE slug = ?").run('/images/offroot-drink-iron.png', 'why-ladakh-sea-buckthorn-is-called-the-wonder-berry');
      db.prepare("UPDATE blogs SET image_url = ? WHERE slug = ?").run('/images/offroot-why-choose.jpeg', 'omega-7-for-skin-and-gut-mucosal-health');
      db.prepare("UPDATE blogs SET image_url = ? WHERE slug = ?").run('/images/cardinal-anatomy.jpeg', 'understanding-black-residue-and-oil-layer-in-pure-pulp');
    }
    // Ensure existing DB also seeds sample inquiries if none exist yet
    const inqCount = db.prepare('SELECT COUNT(*) AS cnt FROM inquiries').get();
    if (inqCount.cnt === 0) {
      seedSampleInquiries(db);
    }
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

  const flagshipAccordions = [
    {
      key: 'description',
      title: 'Description',
      content:
        'WellWith Desert Botanical Concentrate is cold-pressed from wild handpicked super-fruits rich in plant-based iron, betalain antioxidants, and bioactive nutrients. Every 30 ml serving mixed in chilled water delivers concentrated daily nourishment for energy, immunity, and cellular vitality — with zero added sugar, colors, or synthetic thickeners.'
    },
    {
      key: 'ingredients',
      title: 'INGREDIENTS',
      content:
        'Wild Prickly Pear Fruit Pulp (Opuntia ficus-indica), Purified Water, Steviol Glycosides (INS 960), Acidity Regulator (INS 330). Zero added sugar, artificial flavors, or synthetic stabilizers.'
    },
    {
      key: 'benefits',
      title: 'BENEFITS',
      content:
        '• Boosts hemoglobin & cellular oxygen flow with 33% DV plant-based iron per 100g.\n• Rich in calcium (22% DV) and betalain antioxidants for daily immune defense.\n• Zero added sugar (48 kcal / 100g) — diabetic & keto diet friendly.\n• Supports natural gut balance and clean daily vitality.'
    },
    {
      key: 'why-choose',
      title: 'WHY CHOOSE WELLWITH',
      content:
        '• Wild-harvested from desert cooperatives across Gujarat & Rajasthan.\n• Cold-pressed & micro-filtered via 4-stage low-temp extraction.\n• 100% real fruit pulp — vegan, clean, and independently lab-tested.'
    },
    {
      key: 'how-to-use',
      title: 'HOW TO USE',
      content:
        '1. Shake the glass bottle well before every use.\n2. Pour 30 ml concentrate into 150 ml of chilled still or sparkling water.\n3. Squeeze fresh lemon, add mint & a pinch of rock salt if desired, and sip twice daily.'
    },
    {
      key: 'research',
      title: 'SCIENCE BACKED RESEARCH',
      content:
        'Clinical literature on Opuntia ficus-indica highlights concentrated betalains, polyphenols, and bioavailable iron/calcium that support antioxidant defense, hemoglobin synthesis, and metabolic recovery.'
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
    'Desert Prickly Pear Concentrate 500ml',
    'Wild Desert Botanical Concentrate • Hemoglobin & Immunity Booster',
    'Super Nutrition',
    JSON.stringify(['Skin Care', 'Gut Health', 'Immunity', 'Hair Care']),
    JSON.stringify(['HEMOGLOBIN BOOSTER', 'IMMUNITY', 'ZERO ADDED SUGAR']),
    'Healthy Hemoglobin, Daily Immunity, Gut Health & Natural Energy',
    'Cold-pressed Desert Prickly Pear & botanical pulp concentrate rich in iron (33% DV), calcium (22% DV), and betalain antioxidants. 0g added sugar.',
    4.72,
    912,
    JSON.stringify(flagshipGallery),
    JSON.stringify(flagshipAccordions),
    '12723055000162',
    'Gujarat & Rajasthan, India',
    '500ML = 16+ SERVINGS',
    'Natural fruit pulp particles may settle — shake well before pouring.',
    '/images/offroot-nutrition-chart.png',
    '/images/offroot-nutrition-chart.png',
    1
  );

  const flagshipId = flagshipRes.lastInsertRowid;
  insertVariant.run(flagshipId, '15 Days - Pulp x 1 bottle', '⚡ Starter Pack', 'Save 11%', 749, 849, '8906203570055', 120, 1, '/images/offroot-bottle-front.jpeg');
  insertVariant.run(flagshipId, '1 Month - Pulp x 2 bottles', 'Result Oriented', 'Save 16%', 1420, 1698, '8906203570307', 85, 2, '/images/offroot-benefits-hero.png');
  insertVariant.run(flagshipId, '2 Months - Pulp x 4 bottles', 'Value For Money', 'Save 21%', 2656, 3396, '8906203570057', 64, 3, '/images/offroot-morning-ritual.png');
  insertVariant.run(flagshipId, '3 Months - Pulp x 6 bottles', 'Power Deal', 'Save 27%', 3696, 5094, '8906203570059', 42, 4, '/images/offroot-drink-iron.png');

  // 2. DiaWell Concentrate
  const diaRes = insertProduct.run(
    'diawell-sea-buckthorn-juice',
    'WellWith',
    'DiaWell Botanical Concentrate | Metabolic & Blood Sugar Support',
    'DiaWell Desert Concentrate',
    'Zero Sugar • Diabetic & Keto Friendly Botanical Blend',
    'Super Nutrition',
    JSON.stringify(['Diabetes Care', 'Gut Health', 'Weight Management']),
    JSON.stringify(['METABOLIC BALANCE', '0G SUGAR', 'GUT HEALTH']),
    'Healthy Glucose Metabolism & Daily Vitality',
    'Zero-sugar botanical pulp concentrate crafted for diabetic and keto-friendly metabolic support.',
    4.8,
    248,
    JSON.stringify(['/images/offroot-bottle-back.png']),
    JSON.stringify(flagshipAccordions),
    '12723055000162',
    'India',
    '500ML = 16+ SERVINGS',
    'Natural herbal extracts settle at the bottom — shake gently before each serving.',
    '/images/offroot-nutrition-chart.png',
    '',
    1
  );
  insertVariant.run(diaRes.lastInsertRowid, '1 Bottle (500ml)', 'Starter', 'Save 15%', 849, 999, 'WW-DIA-500-1', 70, 1, '/images/offroot-bottle-back.png');
  insertVariant.run(diaRes.lastInsertRowid, 'Pack of 2 (1000ml)', 'Best Value', 'Save 22%', 1559, 1998, 'WW-DIA-500-2', 45, 2, '/images/offroot-bottle-back.png');

  // 3. Cardinal Prickly Pear Reserve
  const omegaRes = insertProduct.run(
    'omega-7-sea-buckthorn-oil-capsules',
    'WellWith',
    'Cardinal Prickly Pear Concentrate | Desert Red Daily Ritual',
    'Cardinal Prickly Pear 500ml',
    'Rich in Iron & Calcium • Loaded with Antioxidants',
    'Super Supplements',
    JSON.stringify(['Skin Care', 'Hair Care', 'Joint Pain', 'Female Wellness']),
    JSON.stringify(['HEMOGLOBIN BOOSTER', 'ANTIOXIDANTS', 'IMMUNITY']),
    'Iron Vitality, Skin Radiance & Cellular Immunity',
    'Cold-pressed Cardinal Prickly Pear concentrate sealed in 500ml glass for rich daily iron and antioxidant support.',
    4.85,
    415,
    JSON.stringify(['/images/cardinal-bottle.jpeg']),
    JSON.stringify(flagshipAccordions),
    '12723055000162',
    'India',
    '500ML GLASS VESSEL',
    'Pure physical micro-filtered fruit extract.',
    '/images/cardinal-anatomy.jpeg',
    '',
    1
  );
  insertVariant.run(omegaRes.lastInsertRowid, '1 Bottle (500ml)', 'Signature Pick', 'Save 17%', 999, 1199, 'WW-OMG-60-1', 90, 1, '/images/cardinal-bottle.jpeg');
  insertVariant.run(omegaRes.lastInsertRowid, 'Pack of 2 (1000ml)', 'Most Popular', 'Save 25%', 1799, 2398, 'WW-OMG-60-2', 60, 2, '/images/cardinal-bottle.jpeg');

  // 4. Drink Your Iron Pack
  const turmRes = insertProduct.run(
    'sea-buckthorn-juice-with-turmeric-300ml',
    'WellWith',
    'Off Root Iron & Immunity Concentrate 500ml | Daily Ritual',
    'Off Root Iron Ritual 500ml',
    '30 ml Concentrate + Chilled Water • Bioavailable Plant Iron',
    'Super Nutrition',
    JSON.stringify(['Joint Pain', 'Immunity', 'Skin Care', 'Men Wellness']),
    JSON.stringify(['33% DV IRON', '22% DV CALCIUM', 'IMMUNITY']),
    'Oxygenation, Energy & Active Daily Defense',
    'Bioavailable plant-based iron concentrate crafted to restore daily energy and strengthen immunity.',
    4.76,
    189,
    JSON.stringify(['/images/offroot-drink-iron.png']),
    JSON.stringify(flagshipAccordions),
    '12723055000162',
    'Gujarat & Rajasthan, India',
    '500ML = 16+ SERVINGS',
    'Natural fruit pulp sediment is normal — shake well.',
    '',
    '',
    1
  );
  insertVariant.run(turmRes.lastInsertRowid, '1 Bottle (500ml)', 'Starter', 'Save 12%', 799, 899, 'WW-TUR-300-1', 75, 1, '/images/offroot-drink-iron.png');
  insertVariant.run(turmRes.lastInsertRowid, 'Pack of 2 (1000ml)', 'Value Pack', 'Save 20%', 1439, 1798, 'WW-TUR-300-2', 55, 2, '/images/offroot-drink-iron.png');

  // 5. FemWell Hemoglobin & Wellness
  const femRes = insertProduct.run(
    'femwell-sea-buckthorn-juice',
    'WellWith',
    'FemWell Hemoglobin & Immunity Concentrate | Women Vitality',
    'FemWell Iron & Glow 500ml',
    'Boosts Hemoglobin, Oxygen Flow & Natural Radiance',
    'Super Self-Care',
    JSON.stringify(['Female Wellness', 'Skin Care', 'Hair Care']),
    JSON.stringify(['WOMEN WELLNESS', 'IRON BOOST', 'RADIANT SKIN']),
    'Hemoglobin Balance, Energy & Radiance for Women',
    'Thoughtfully crafted women’s iron and antioxidant concentrate for sustained daily energy and skin glow.',
    4.81,
    164,
    JSON.stringify(['/images/offroot-benefits-hero.png']),
    JSON.stringify(flagshipAccordions),
    '12723055000162',
    'India',
    '500ML = 16+ SERVINGS',
    'Shake well before serving. Keep refrigerated after opening.',
    '',
    '',
    1
  );
  insertVariant.run(femRes.lastInsertRowid, '1 Bottle (500ml)', 'Starter', 'Save 15%', 849, 999, 'WW-FEM-500-1', 68, 1, '/images/offroot-benefits-hero.png');
  insertVariant.run(femRes.lastInsertRowid, 'Pack of 2 (1000ml)', 'Result Pack', 'Save 22%', 1559, 1998, 'WW-FEM-500-2', 40, 2, '/images/offroot-benefits-hero.png');

  // 6. Morning Ritual Combo
  const gumRes = insertProduct.run(
    'sea-buckthorn-immunity-gummies',
    'WellWith',
    'Morning Ritual Botanical Starter Pack (500ml)',
    'Morning Ritual Pack (500ml)',
    'Ready in 30 Seconds • Zero Added Sugar',
    'Super Supplements',
    JSON.stringify(['Immunity', 'Skin Care', 'Weight Management', 'Men Wellness']),
    JSON.stringify(['DAILY IMMUNITY', 'ZERO ADDED SUGAR', '30 SEC RITUAL']),
    'On-the-Go Hydration & Antioxidant Boost',
    'Mix 30 ml concentrate with 150 ml chilled water, fresh lemon, and mint for a refreshing daily hemoglobin ritual.',
    4.69,
    132,
    JSON.stringify(['/images/offroot-morning-ritual.png']),
    JSON.stringify(flagshipAccordions),
    '12723055000162',
    'India',
    '30 ML PER SERVING',
    'Store in a cool, dry place away from direct sunlight.',
    '',
    '',
    0
  );
  insertVariant.run(gumRes.lastInsertRowid, '1 Bottle Ritual Pack', 'Combo Add-on', 'Save 17%', 499, 599, 'WW-GUM-30-1', 100, 1, '/images/offroot-morning-ritual.png');

  // Coupons
  const insertCoupon = db.prepare(`
    INSERT INTO coupons (code, discount_type, discount_value, min_order, description, active)
    VALUES (?, ?, ?, ?, ?, 1)
  `);
  insertCoupon.run('WELLCOME5', 'percent', 5, 0, 'Extra 5% OFF on all orders');
  insertCoupon.run('SEABUCK10', 'percent', 10, 1400, 'Extra 10% OFF on orders above ₹1,400');
  insertCoupon.run('WELLNESS200', 'flat', 200, 2200, 'Flat ₹200 OFF on orders above ₹2,200');

  // Reviews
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
      'Visible energy & skin glow in 3 weeks!',
      'I started taking 30 ml every morning in chilled water with lemon and mint. My energy levels feel steadier and my skin looks noticeably clearer and hydrated. Love that there is zero added sugar.',
      1,
      JSON.stringify(['/images/offroot-morning-ritual.png']),
      28,
      '2026-12-05 09:15:00'
    ],
    [
      'Rohan Mehta',
      'rohan@example.com',
      'Mumbai',
      5,
      'Genuine cold-pressed desert pulp — rich taste!',
      'Compared to watery juices I tried earlier, this 500ml concentrate has deep natural color and crisp taste with a squeeze of lime. Great energy through the workday.',
      1,
      JSON.stringify(['/images/offroot-drink-iron.png']),
      21,
      '2026-12-03 14:40:00'
    ],
    [
      'Priya Nair',
      'priya@example.com',
      'Kochi',
      5,
      'Ordered the 2-month pack for the whole family',
      'My whole family takes a glass every morning now. Packaging is sturdy glass with a gold seal and delivery arrived in 3 days.',
      1,
      JSON.stringify(['/images/offroot-bottle-front.jpeg']),
      17,
      '2026-12-01 11:20:00'
    ],
    [
      'Vikramaditya Joshi',
      'vikram@example.com',
      'Pune',
      4,
      'Refreshing tart taste, works well daily',
      'Mixing 30 ml in 150 ml chilled sparkling water with rock salt and lemon tastes amazing. Zero sugar is a huge plus.',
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
      'Clear nutrition facts & iron profile build real trust',
      'Seeing 33% DV Iron and 22% DV Calcium clearly on the nutrition chart convinced me to switch. Fatigue has reduced noticeably after 1 month.',
      1,
      JSON.stringify(['/images/offroot-nutrition-powerhouse.jpeg']),
      19,
      '2026-11-24 18:05:00'
    ],
    [
      'Siddharth Kapoor',
      'sid@example.com',
      'New Delhi',
      5,
      'Best daily immunity & iron shot',
      'Two bottles in and my stamina and morning freshness are much better.',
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
      'Good quality 500ml glass bottle & instructions',
      'Love the clear 3-step morning ritual instructions right on the bottle.',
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
      'My parents and I both use it daily. Zero added sugar makes it suitable for everyone at home.',
      1,
      JSON.stringify(['/images/cardinal-bottle.jpeg']),
      12,
      '2026-11-10 12:45:00'
    ],
    [
      'Neha Gupta',
      'neha@example.com',
      'Jaipur',
      3,
      'Rich natural concentrate',
      'Pure unsweetened pulp is bold on the first sip, though mixing with chilled water and lemon makes it super refreshing.',
      1,
      JSON.stringify([]),
      4,
      '2026-11-02 09:00:00'
    ]
  ];

  for (const row of reviewRows) {
    insertReview.run(flagshipId, ...row);
  }

  // Blogs
  const insertBlog = db.prepare(`
    INSERT INTO blogs (slug, title, excerpt, content, image_url, category, published_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  insertBlog.run(
    'why-ladakh-sea-buckthorn-is-called-the-wonder-berry',
    'Why Wild Desert Prickly Pear Is a Daily Iron & Betalain Powerhouse',
    'Wild-harvested across arid Gujarat and Rajasthan, prickly pear fruit packs bioavailable plant iron, calcium, and vibrant betalain antioxidants.',
    'Growing resiliently across sun-drenched desert terrain, Opuntia ficus-indica stores dense phytonutrients inside its deep crimson pulp.\n\nUnlike sugary commercial juices, cold-pressed concentrate preserves natural iron (33% DV), calcium (22% DV), and betalains with zero added sugar — giving your daily ritual clean cellular nourishment in just 30 ml.',
    '/images/offroot-drink-iron.png',
    'Desert Sourcing',
    'Dec 04, 2026'
  );

  insertBlog.run(
    'omega-7-for-skin-and-gut-mucosal-health',
    'How 30 ml Daily Supports Hemoglobin, Oxygen Flow & Immunity',
    'Learn how plant-based iron and betalain antioxidants work together to combat fatigue and nourish daily immunity without added sugar.',
    'Consistent daily micronutrient intake plays a vital role in red blood cell oxygenation and energy metabolism.\n\nPaired with vitamin-rich citrus in your morning glass, cold-pressed prickly pear concentrate offers an effortless, refreshing way to stay hydrated and energized.',
    '/images/offroot-why-choose.jpeg',
    'Nutrition Science',
    'Nov 22, 2026'
  );

  insertBlog.run(
    'understanding-black-residue-and-oil-layer-in-pure-pulp',
    'Inside Our 4-Stage Cold-Press & Vacuum Reduction Extraction',
    'From hand-picked desert fruit to micro-filtration and hermetic 500ml glass bottling — see how low-temperature processing locks in nutrients.',
    'High-heat pasteurization strips delicate antioxidants and natural pigments from fruit juices.\n\nOur 4-stage physical separation and low-temperature vacuum reduction keeps the betalain core and iron matrix intact before sealing in 500ml glass vessels.',
    '/images/cardinal-anatomy.jpeg',
    'Extraction Process',
    'Nov 10, 2026'
  );

  // 8 FAQs
  const insertFaq = db.prepare('INSERT INTO faqs (question, answer, sort_order) VALUES (?, ?, ?)');
  const faqData = [
    [
      'What makes this concentrate different from regular fruit juices?',
      'It is 100% pure cold-pressed desert prickly pear pulp concentrate with zero added sugar, synthetic colors, or thickeners — packed with 33% DV Iron, 22% DV Calcium, and betalain antioxidants.'
    ],
    [
      'How do I prepare my morning drink every day?',
      'Shake the bottle well, pour 30 ml concentrate into 150 ml chilled still or sparkling water, and add fresh lemon, mint, and a pinch of rock salt to taste.'
    ],
    [
      'Is it suitable for diabetic and keto diets?',
      'Yes! With 0g sugar and just 48 kcal per 100g (sweetened lightly with natural steviol glycosides), it is diabetic-friendly and keto-friendly.'
    ],
    [
      'Is it safe for daily long-term use and lab tested?',
      'Yes, it is vegan, all-natural, and lab-tested for purity and nutrient retention. If you are pregnant, nursing, or on prescription medication, consult your healthcare provider.'
    ],
    [
      'How many servings are in one 500ml glass bottle?',
      'At the recommended 30 ml serving, each 500ml glass bottle provides 16+ full servings.'
    ],
    [
      'Does it contain added sugar or artificial colors?',
      'Zero added sugar, zero artificial colors, and zero synthetic sweeteners.'
    ],
    [
      'When is the best time to drink it?',
      'Twice daily — once in the morning on an empty stomach and once an hour after your evening meal.'
    ],
    [
      'How should I store the bottle and how fast is delivery?',
      'Store in a cool, dry place away from direct sunlight before opening; refrigerate after opening and consume within 30 days. Free pan-India shipping delivers in 2–5 business days.'
    ]
  ];
  faqData.forEach(([q, a], idx) => insertFaq.run(q, a, idx + 1));

  // Sample Orders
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
        title: 'Desert Prickly Pear Concentrate 500ml',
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
    JSON.stringify([{ id: 'gift-1500', title: 'Herbal Toothpaste (Free Gift)', value: 180 }]),
    JSON.stringify([
      {
        product_id: flagshipId,
        title: 'Desert Prickly Pear Concentrate 500ml',
        variant_label: '2 Months - Pulp x 4 bottles',
        quantity: 1,
        price: 2656,
        mrp: 3396
      }
    ]),
    '2026-12-10 16:45:00'
  );

  seedSampleInquiries(db);
}

function seedSampleInquiries(db) {
  const insertInquiry = db.prepare(`
    INSERT INTO inquiries (
      inquiry_number, full_name, email, phone, company_or_city,
      inquiry_type, product_interest, quantity_estimate, message, status, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertInquiry.run(
    'INQ-2026-1001',
    'Ritu Deshpande',
    'ritu.deshpande@example.com',
    '9820112233',
    'Mumbai • GreenLeaf Organics',
    'Wholesale / Retail',
    'Desert Prickly Pear Concentrate 500ml',
    '100 bottles / month',
    'Looking for wholesale pricing and nutrition test reports for our 4 organic retail stores in Mumbai.',
    'new',
    '2026-12-22 10:15:00'
  );

  insertInquiry.run(
    'INQ-2026-1002',
    'Dr. Sameer Kulkarni',
    'sameer.k@example.com',
    '9845098765',
    'Pune • Holistic Wellness Clinic',
    'Product Inquiry',
    'Cardinal Prickly Pear 500ml',
    '24 bottles',
    'Interested in recommending your zero-sugar prickly pear concentrate to iron-deficient patients. Please share batch details.',
    'contacted',
    '2026-12-21 15:40:00'
  );
}
