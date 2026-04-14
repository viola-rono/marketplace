import { Product, BoostTier } from '@/types';

const categories = ['Electronics', 'Fashion', 'Sports', 'Jewelry', 'Furniture', 'Vehicles', 'Books', 'Other'];
const conditions: Product['condition'][] = ['New', 'Like New', 'Good', 'Fair'];
const countries = ['Kenya', 'Nigeria', 'Tanzania', 'Uganda', 'Ghana', 'South Africa'];
const locations: Record<string, string[]> = {
  Kenya: ['Nairobi', 'Mombasa', 'Nakuru', 'Kisumu', 'Eldoret'],
  Nigeria: ['Lagos', 'Abuja', 'Kano', 'Ibadan', 'Port Harcourt'],
  Tanzania: ['Dar es Salaam', 'Dodoma', 'Arusha', 'Mwanza'],
  Uganda: ['Kampala', 'Entebbe', 'Jinja', 'Gulu'],
  Ghana: ['Accra', 'Kumasi', 'Tamale', 'Takoradi'],
  'South Africa': ['Johannesburg', 'Cape Town', 'Durban', 'Pretoria'],
};
const currencyMap: Record<string, string> = {
  Kenya: 'KES', Nigeria: 'NGN', Tanzania: 'TZS', Uganda: 'UGX', Ghana: 'GHS', 'South Africa': 'ZAR',
};

const productNames = [
  'Sneakers', 'Smart TV', 'Watch', 'Bed Set', 'Gaming Console', 'Laptop', 'Headphones',
  'Sofa Set', 'Mountain Bike', 'Diamond Ring', 'iPhone 15', 'Air Fryer', 'Camera', 'Drone',
  'Electric Guitar', 'Running Shoes', 'Tablet', 'Office Chair', 'Backpack', 'Sunglasses',
];

const placeholderImages = [
  'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400',
  'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=400',
  'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=400',
  'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400',
  'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=400',
  'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400',
  'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400',
  'https://images.unsplash.com/photo-1555685812-4b943f1cb0eb?w=400',
  'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400',
  'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400',
];

export function generateMockProducts(count: number, offset = 0): Product[] {
  return Array.from({ length: count }, (_, i) => {
    const idx = offset + i;
    const country = countries[idx % countries.length];
    const locs = locations[country];
    const loc = locs[idx % locs.length];
    return {
      id: `product-${idx}`,
      title: productNames[idx % productNames.length],
      price: Math.floor(Math.random() * 50000) + 500,
      currency: currencyMap[country],
      images: [placeholderImages[idx % placeholderImages.length]],
      condition: conditions[idx % conditions.length],
      category: categories[idx % categories.length],
      delivery: idx % 3 === 0 ? 'Free Delivery' : idx % 3 === 1 ? 'Pickup Only' : 'Negotiable',
      description: `High quality ${productNames[idx % productNames.length]} in ${conditions[idx % conditions.length]} condition. Located in ${loc}, ${country}.`,
      views: Math.floor(Math.random() * 500) + 1,
      created_at: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
      seller_id: `seller-${idx % 5}`,
      seller_name: ['Polite Stores', 'Cosmus Ouko', 'Levi', 'Jane Wanjiku', 'Tech Hub'][idx % 5],
      seller_location: loc,
      seller_country: country,
      seller_verified: idx % 3 === 0,
      status: 'approved',
      boosted: idx % 7 === 0,
    };
  });
}

export const boostTiers: BoostTier[] = [
  {
    id: 'starter',
    name: '🚀 Starter',
    price: 1,
    currency: 'USD',
    target_views: 200,
    duration_days: 7,
    benefits: ['200 targeted views', '7 days visibility', 'Basic listing boost', 'View analytics'],
  },
  {
    id: 'basic',
    name: '⚡ Basic',
    price: 3,
    currency: 'USD',
    target_views: 800,
    duration_days: 14,
    benefits: ['800 targeted views', '14 days visibility', 'Priority in search', 'Basic analytics dashboard'],
  },
  {
    id: 'standard',
    name: '🔥 Standard',
    price: 5,
    currency: 'USD',
    target_views: 2000,
    duration_days: 21,
    benefits: ['2,000 targeted views', '21 days visibility', 'Priority listing', 'Detailed analytics', 'Highlighted border'],
  },
  {
    id: 'pro',
    name: '💎 Pro',
    price: 10,
    currency: 'USD',
    target_views: 5000,
    duration_days: 30,
    benefits: ['5,000 targeted views', '30 days visibility', 'Top of category', 'Full analytics suite', 'Sponsored badge', 'Priority support'],
  },
  {
    id: 'premium',
    name: '👑 Premium',
    price: 20,
    currency: 'USD',
    target_views: 10000,
    duration_days: 30,
    benefits: ['10,000 targeted views', '30 days visibility', 'Featured on homepage', 'Full analytics + exports', 'Sponsored badge', 'Social media promo', 'Email blast to buyers'],
  },
  {
    id: 'ultra',
    name: '🏆 Ultra',
    price: 35,
    currency: 'USD',
    target_views: 20000,
    duration_days: 30,
    benefits: ['20,000 targeted views', '30 days visibility', 'Featured banner slot', 'Full analytics + AI insights', 'Sponsored badge', 'Social promo + stories', 'Email + push notifications', 'Dedicated account manager'],
  },
  {
    id: 'mega',
    name: '🌟 Mega',
    price: 50,
    currency: 'USD',
    target_views: 50000,
    duration_days: 60,
    benefits: ['50,000 targeted views', '60 days visibility', 'Homepage hero banner', 'Full analytics + competitor insights', 'VIP sponsored badge', 'Multi-platform social campaign', 'Weekly email blasts', 'Dedicated account manager', 'Custom landing page'],
  },
];

export { categories, countries, locations, currencyMap };
