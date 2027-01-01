/**
 * Product data for the ONE8 Cricket Collection section.
 * Keeps existing asset paths and order; shoe ratings/reviews/prices match the reference table.
 * Clothing items omit ratings/prices since only clothing imagery/names were supplied.
 */

export const CRICKET_SLIDES = [
  {
    id: 'shoes',
    title: "Men's Shoes",
    products: [
      {
        id: 'seam-xviii-signature-beige',
        badge: 'Best Seller',
        category: "MEN'S CRICKET",
        name: 'Seam XVIII Signature',
        rating: '4.97',
        reviews: '1.2k reviews',
        price: '₹ 9,230',
        image: '/assets/cricket-collection/men/shoes/beige-shoes.webp',
        alt: 'Seam XVIII Signature Beige Cricket Shoes',
        swatches: [
          { color: '#e8dccb', label: 'Beige' },
          { color: '#f5f5f5', label: 'White' },
          { color: '#8b1e24', label: 'Maroon' },
        ],
      },
      {
        id: 'seam-pro-black',
        category: "MEN'S CRICKET",
        name: 'Seam Pro',
        rating: '4.99',
        reviews: '962 reviews',
        price: '₹ 6,999',
        image: '/assets/cricket-collection/men/shoes/black-shoes.webp',
        alt: 'Seam Pro Black Cricket Shoes',
        swatches: [
          { color: '#1a1a1a', label: 'Black' },
          { color: '#e8dccb', label: 'Beige' },
        ],
      },
      {
        id: 'seam-xviii-og-blue',
        category: "MEN'S CRICKET",
        name: 'Seam XVIII OG',
        rating: '4.98',
        reviews: '2.1k reviews',
        price: '₹ 6,999',
        image: '/assets/cricket-collection/men/shoes/blue-shoes.avif',
        alt: 'Seam XVIII OG Blue Cricket Shoes',
        swatches: [
          { color: '#2b4c7e', label: 'Blue' },
          { color: '#f5f5f5', label: 'White' },
          { color: '#e8dccb', label: 'Beige' },
        ],
      },
      {
        id: 'seam-xviii-signature-red',
        category: "MEN'S CRICKET",
        name: 'Seam XVIII Signature',
        rating: '5.0',
        reviews: '868 reviews',
        price: '₹ 8,999',
        image: '/assets/cricket-collection/men/shoes/red-shoes.webp',
        alt: 'Seam XVIII Signature Red Cricket Shoes',
        swatches: [
          { color: '#8b1e24', label: 'Maroon' },
          { color: '#f5f5f5', label: 'White' },
        ],
      },
      {
        id: 'seam-xviii-og-white',
        category: "MEN'S CRICKET",
        name: 'Seam XVIII OG',
        rating: '4.94',
        reviews: '1.7k reviews',
        price: '₹ 6,999',
        image: '/assets/cricket-collection/men/shoes/white-shoes.webp',
        alt: 'Seam XVIII OG White Cricket Shoes',
        swatches: [
          { color: '#f5f5f5', label: 'White' },
          { color: '#8b1e24', label: 'Maroon' },
          { color: '#e8dccb', label: 'Beige' },
        ],
      },
    ],
  },
  {
    id: 'clothing',
    title: "Men's Clothing",
    products: [
      {
        id: 'arc-t-shirt-stellar',
        category: "MEN'S LIFESTYLE",
        name: 'Arc T-Shirt',
        rating: '5.0',
        reviews: '4 reviews',
        price: '₹ 2,499',
        color: 'Stellar',
        description:
          'A premium oversized tee, engineered for recovery, travel, and everyday wear.',
        image: '/assets/cricket-collection/men/clothes/sky-blue.webp',
        alt: 'Arc T-Shirt in Stellar Blue',
        swatches: [
          { color: '#1a1a1a', label: 'Black' },
          { color: '#4a7ba7', label: 'Stellar Blue' },
          { color: '#efe7d6', label: 'Cream' },
        ],
      },
      {
        id: 'seam-stripe-pants-estate-blue',
        category: "MEN'S ACTIVE LIFESTYLE",
        name: 'Seam Stripe Pants',
        rating: '5.0',
        reviews: '2 reviews',
        price: '₹ 4,999',
        color: 'Estate Blue',
        description:
          'A modern lifestyle track pant with cricket ball seam-inspired side tape, designed for everyday wear.',
        image: '/assets/cricket-collection/men/clothes/stripe-t.avif',
        alt: 'Seam Stripe Pants in Estate Blue',
        swatches: [
          { color: '#1a1a1a', label: 'Black' },
          { color: '#22344d', label: 'Estate Blue' },
          { color: '#efe7d6', label: 'Cream' },
        ],
      },
      {
        id: 'cricket-club-polo-orange-rust',
        category: "MEN'S LIFESTYLE",
        name: 'Cricket Club Polo',
        rating: '5.0',
        reviews: '1 review',
        price: '₹ 2,499',
        color: 'Orange Rust',
        description:
          'A regular-fit polo inspired by the classic cricket sweater. Built for travel, work and everyday elevated wear.',
        image: '/assets/cricket-collection/men/clothes/orange-t.jpg',
        alt: 'Cricket Club Polo in Orange Rust',
        swatches: [
          { color: '#1a1a1a', label: 'Black' },
          { color: '#c65d3b', label: 'Orange Rust' },
          { color: '#8eb6d4', label: 'Light Blue' },
          { color: '#efe7d6', label: 'Cream' },
        ],
      },
      {
        id: 'seam-xviii-polo-black',
        category: "MEN'S LIFESTYLE",
        name: 'Seam XVIII Polo',
        rating: '5.0',
        reviews: '1 review',
        price: '₹ 2,299',
        color: 'Black',
        description:
          'A regular-fit polo with printed woven tape inspired by the cricket ball seam, designed for everyday wear.',
        image: '/assets/cricket-collection/men/clothes/black-t.avif',
        alt: 'Seam XVIII Polo in Black',
        swatches: [
          { color: '#22344d', label: 'Estate Blue' },
          { color: '#1a1a1a', label: 'Black' },
          { color: '#98c9b8', label: 'Mint' },
        ],
      },
      {
        id: 'cricket-ribbed-collar-sweatshirt-vanilla-ice',
        category: "MEN'S LIFESTYLE",
        name: 'Cricket Ribbed Collar Sweatshirt',
        rating: '4.97',
        reviews: '39 reviews',
        price: '₹ 4,499',
        color: 'Vanilla Ice',
        description:
          'A relaxed-fit sweatshirt with a ribbed V-neck and convertible collar, drawn from the classic cricket sweater.',
        image: '/assets/cricket-collection/men/clothes/white-t.webp',
        alt: 'Cricket Ribbed Collar Sweatshirt in Vanilla Ice',
        swatches: [
          { color: '#22344d', label: 'Estate Blue' },
          { color: '#1a1a1a', label: 'Black' },
          { color: '#f2ede0', label: 'Vanilla Ice' },
        ],
      },
    ],
  },
];

export const WOMEN_CRICKET_SLIDES = [
  {
    id: 'clothing',
    title: "Women's Clothing",
    products: [
      {
        id: 'women-arc-t-shirt-cloud-dancer',
        category: "WOMEN'S LIFESTYLE",
        name: 'Arc T-Shirt',
        rating: '4.83',
        reviews: '6 reviews',
        price: '₹ 1,999',
        color: 'Cloud Dancer',
        soldOut: true,
        description:
          'A premium oversized tee, engineered for recovery, travel, and everyday wear.',
        image: '/assets/cricket-collection/women/clothes/Arc T-Shirt.webp',
        alt: 'Arc T-Shirt in Cloud Dancer',
        swatches: [
          { color: '#f3efe6', label: 'Cloud Dancer' },
          { color: '#1a1a1a', label: 'Black' },
        ],
      },
      {
        id: 'women-essentials-ribbed-tee-black-beauty',
        category: "WOMEN'S ACTIVE LIFESTYLE",
        name: 'Essentials Ribbed Tee',
        price: '₹ 1,999',
        color: 'Black Beauty',
        description:
          'A compression-fit tee with a wicking finish designed for travel, outings and everyday elevated wear.',
        image: '/assets/cricket-collection/women/clothes/Essentials Ribbed Tee.avif',
        alt: 'Essentials Ribbed Tee in Black Beauty',
        swatches: [
          { color: '#1a1a1a', label: 'Black Beauty' },
          { color: '#354463', label: 'Medieval Blue' },
          { color: '#f3efe6', label: 'Cloud Dancer' },
          { color: '#9e6b72', label: 'Dusty Rose' },
          { color: '#5e6b58', label: 'Olive' },
        ],
      },
      {
        id: 'women-essentials-ribbed-tee-medieval-blue',
        category: "WOMEN'S ACTIVE LIFESTYLE",
        name: 'Essentials Ribbed Tee',
        price: '₹ 1,999',
        color: 'Medieval Blue',
        description:
          'A compression-fit tee with a wicking finish designed for travel, outings and everyday elevated wear.',
        image: '/assets/cricket-collection/women/clothes/Essentials Ribbed bt.avif',
        alt: 'Essentials Ribbed Tee in Medieval Blue',
        swatches: [
          { color: '#354463', label: 'Medieval Blue' },
          { color: '#1a1a1a', label: 'Black Beauty' },
          { color: '#f3efe6', label: 'Cloud Dancer' },
          { color: '#9e6b72', label: 'Dusty Rose' },
          { color: '#5e6b58', label: 'Olive' },
        ],
      },
      {
        id: 'women-sonic-boom-reflective-t-shirt',
        category: "WOMEN'S ACTIVE LIFESTYLE",
        name: 'Sonic Boom Reflective T-Shirt',
        rating: '5.0',
        reviews: '2 reviews',
        price: '₹ 2,299',
        color: 'Blue Radiance',
        description:
          'A premium oversized tee, finished with a reflective back graphic that comes alive after dark.',
        image: '/assets/cricket-collection/women/clothes/ocean-t.avif',
        alt: 'Sonic Boom Reflective T-Shirt in Blue Radiance',
        swatches: [
          { color: '#1a1a1a', label: 'Black' },
          { color: '#3b6ea5', label: 'Blue Radiance' },
        ],
      },
      {
        id: 'women-swift-tank-top-black',
        category: "WOMEN'S PERFORMANCE",
        name: 'Swift Tank Top',
        price: '₹ 1,799',
        color: 'Black',
        description:
          'A regular-fit tank top with a wicking finish, designed to keep you comfortable while you train, run, and move your way.',
        image: '/assets/cricket-collection/women/clothes/Swift Tank Top.avif',
        alt: 'Swift Tank Top in Black',
        swatches: [
          { color: '#1a1a1a', label: 'Black' },
          { color: '#9e2a2b', label: 'Red' },
          { color: '#f5f5f5', label: 'White' },
        ],
      },
    ],
  },
  {
    id: 'shoes',
    title: "Women's Shoes",
    products: [
      {
        id: 'women-seam-pavilion-rose-gold',
        category: "WOMEN'S CRICKET",
        name: 'Seam Pavilion',
        price: '₹ 6,999',
        color: 'Rose Gold',
        description:
          'Fine textured upper with a sleek, laceless silhouette.',
        image: '/assets/cricket-collection/women/shoes/Seam Pavilion.webp',
        alt: 'Seam Pavilion in Rose Gold',
        swatches: [
          { color: '#b7928d', label: 'Rose Gold' },
          { color: '#c8cacd', label: 'Silver' },
        ],
      },
      {
        id: 'women-boom-rush-black-white',
        category: "WOMEN'S CRICKET",
        name: 'Boom Rush',
        rating: '4.5',
        reviews: '2 reviews',
        price: '₹ 9,999',
        color: 'Classic Black - Classic White',
        description:
          'Multi-activity trainer for running and workouts.',
        image: '/assets/cricket-collection/women/shoes/Seam XVIII X.avif',
        alt: 'Boom Rush in Classic Black and Classic White',
        swatches: [
          { color: '#1a1a1a', label: 'Classic Black' },
          { color: '#f5f5f5', label: 'Classic White' },
        ],
      },
      {
        id: 'women-quiet-edge-silver',
        category: "WOMEN'S CRICKET",
        name: 'Quiet Edge',
        price: '₹ 5,499',
        color: 'Silver',
        description:
          'Metallic synthetic upper with clean panelled lines and colour-matched details.',
        image: '/assets/cricket-collection/women/shoes/Seam Pavilion silver.webp',
        alt: 'Quiet Edge in Silver',
        swatches: [
          { color: '#c8cacd', label: 'Silver' },
          { color: '#f5f5f5', label: 'White' },
        ],
      },
      {
        id: 'women-seam-classic-club-navy',
        category: "WOMEN'S CRICKET",
        name: 'Seam Classic',
        rating: '5.0',
        reviews: '1 review',
        price: '₹ 4,999',
        color: 'Club Navy & White',
        description:
          'A timeless classic inspired by cricket, designed with Virat.',
        image: '/assets/cricket-collection/women/shoes/Seam Classic.avif',
        alt: 'Seam Classic in Club Navy and White',
        swatches: [
          { color: '#1e2d4d', label: 'Club Navy' },
          { color: '#f5f5f5', label: 'White' },
        ],
      },
      {
        id: 'women-seam-xviii-og-test-red',
        category: "WOMEN'S CRICKET",
        name: 'Seam XVIII OG',
        rating: '4.88',
        reviews: '8 reviews',
        price: '₹ 6,999',
        color: 'Test Red - Pitch Brown',
        description:
          'First-ever cricket-inspired lifestyle sneaker, co-created with Virat Kohli.',
        image: '/assets/cricket-collection/women/shoes/Seam XVIII OG.webp',
        alt: 'Seam XVIII OG in Test Red and Pitch Brown',
        swatches: [
          { color: '#8b1e24', label: 'Test Red' },
          { color: '#b37447', label: 'Pitch Brown' },
          { color: '#f5f5f5', label: 'White' },
        ],
      },
    ],
  },
];

// Centralized derived views (zero product duplication) for SearchOverlay & collections
function buildSearchHaystack(product, slideType) {
  const nameLower = (product.name || '').toLowerCase();
  const descLower = (product.description || '').toLowerCase();
  return [
    product.name,
    product.category,
    product.color,
    product.description,
    product.alt,
    slideType === 'shoes' ? 'shoes footwear sneakers cricket shoes' : 'clothing apparel',
    nameLower.includes('t-shirt') || nameLower.includes('tee') ? 'tshirt tshirts tee t shirt' : '',
    nameLower.includes('trainer') || descLower.includes('running') ? 'running shoes' : '',
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export const TOP_FOOTWEAR_PRODUCTS = [
  ...CRICKET_SLIDES[0].products.map((product) => ({
    ...product,
    slideType: 'shoes',
    _haystack: buildSearchHaystack(product, 'shoes'),
  })),
  ...WOMEN_CRICKET_SLIDES[1].products.map((product) => ({
    ...product,
    slideType: 'shoes',
    _haystack: buildSearchHaystack(product, 'shoes'),
  })),
];

export const ALL_CATALOG_PRODUCTS = [
  ...CRICKET_SLIDES.flatMap((slide) =>
    slide.products.map((product) => ({
      ...product,
      slideType: slide.id,
      _haystack: buildSearchHaystack(product, slide.id),
    }))
  ),
  ...WOMEN_CRICKET_SLIDES.flatMap((slide) =>
    slide.products.map((product) => ({
      ...product,
      slideType: slide.id,
      _haystack: buildSearchHaystack(product, slide.id),
    }))
  ),
];
