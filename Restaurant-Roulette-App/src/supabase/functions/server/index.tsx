import { Hono } from 'npm:hono';
import { cors } from 'npm:hono/cors';
import { logger } from 'npm:hono/logger';
import * as kv from './kv_store.tsx';

const app = new Hono();

// Add CORS middleware
app.use('*', cors({
  origin: '*',
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
}));

// Add logger middleware
app.use('*', logger(console.log));

// Restaurant search endpoint
app.post('/make-server-3fb69d43/search', async (c) => {
  try {
    const body = await c.req.json();
    const { location, mood } = body;

    if (!location || !mood) {
      return c.json({ error: 'Location and mood are required' }, 400);
    }

    console.log(`Searching for restaurants in ${location} with mood: ${mood}`);

    // Try to get cached results first
    const cacheKey = `search:${location.toLowerCase()}:${mood.toLowerCase()}`;
    const cachedResults = await kv.get(cacheKey);
    
    if (cachedResults) {
      console.log('Returning cached results');
      return c.json({ restaurants: cachedResults });
    }

    // Generate restaurant results based on mood and location
    const restaurants = await generateRestaurants(location, mood);

    // Cache the results for 1 hour
    await kv.set(cacheKey, restaurants);

    return c.json({ 
      restaurants,
      location,
      mood,
      cached: false
    });

  } catch (error) {
    console.error('Search error:', error);
    return c.json({ error: 'Failed to search restaurants' }, 500);
  }
});

// Get restaurant details
app.get('/make-server-3fb69d43/restaurant/:id', async (c) => {
  try {
    const restaurantId = c.req.param('id');
    
    const restaurant = await kv.get(`restaurant:${restaurantId}`);
    
    if (!restaurant) {
      return c.json({ error: 'Restaurant not found' }, 404);
    }

    return c.json({ restaurant });

  } catch (error) {
    console.error('Get restaurant error:', error);
    return c.json({ error: 'Failed to get restaurant details' }, 500);
  }
});

// Store restaurant review
app.post('/make-server-3fb69d43/restaurant/:id/review', async (c) => {
  try {
    const restaurantId = c.req.param('id');
    const body = await c.req.json();
    const { source, rating, text, author } = body;

    if (!source || !rating || !text || !author) {
      return c.json({ error: 'All review fields are required' }, 400);
    }

    const reviewKey = `review:${restaurantId}:${Date.now()}`;
    const review = {
      source,
      rating,
      text,
      author,
      date: new Date().toISOString().split('T')[0],
      restaurantId
    };

    await kv.set(reviewKey, review);

    return c.json({ success: true, review });

  } catch (error) {
    console.error('Add review error:', error);
    return c.json({ error: 'Failed to add review' }, 500);
  }
});

// Get popular restaurants
app.get('/make-server-3fb69d43/popular', async (c) => {
  try {
    const location = c.req.query('location') || 'New York City';
    
    const popularRestaurants = await generatePopularRestaurants(location);
    
    return c.json({ restaurants: popularRestaurants });

  } catch (error) {
    console.error('Get popular restaurants error:', error);
    return c.json({ error: 'Failed to get popular restaurants' }, 500);
  }
});

// Health check
app.get('/make-server-3fb69d43/health', (c) => {
  return c.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Generate restaurants based on mood and location
async function generateRestaurants(location: string, mood: string) {
  const moodKeywords = mood.toLowerCase();
  
  // Base restaurant templates (expanded to support 10 restaurants)
  const templates = [
    {
      name: 'Spice Palace',
      cuisine: 'Indian',
      baseRating: 4.5,
      priceLevel: '$',
      description: 'Authentic Indian cuisine with bold spices and vibrant flavors.',
      atmosphere: 'energetic',
      image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400'
    },
    {
      name: 'Moonlight Café',
      cuisine: 'French',
      baseRating: 4.8,
      priceLevel: '$

  // Filter restaurants based on mood matching
  let filteredTemplates = templates;
  
  if (moodKeywords.includes('spicy') || moodKeywords.includes('exciting') || moodKeywords.includes('energetic')) {
    filteredTemplates = templates.filter(t => t.atmosphere === 'energetic');
  } else if (moodKeywords.includes('romantic') || moodKeywords.includes('cozy') || moodKeywords.includes('intimate')) {
    filteredTemplates = templates.filter(t => t.atmosphere === 'romantic');
  } else if (moodKeywords.includes('casual') || moodKeywords.includes('fun') || moodKeywords.includes('relaxed')) {
    filteredTemplates = templates.filter(t => t.atmosphere === 'casual');
  } else if (moodKeywords.includes('upscale') || moodKeywords.includes('elegant') || moodKeywords.includes('fine')) {
    filteredTemplates = templates.filter(t => t.atmosphere === 'upscale');
  }

  // If no specific match, include variety
  if (filteredTemplates.length === 0) {
    filteredTemplates = templates.slice(0, 4);
  }

  // Generate restaurant data
  const restaurants = filteredTemplates.map((template, index) => {
    const id = `${location.replace(/\s+/g, '-').toLowerCase()}-${template.name.replace(/\s+/g, '-').toLowerCase()}-${Date.now()}-${index}`;
    
    return {
      id,
      name: template.name,
      cuisine: template.cuisine,
      rating: template.baseRating + (Math.random() * 0.4 - 0.2), // Small variation
      reviewCount: Math.floor(Math.random() * 200) + 50,
      priceLevel: template.priceLevel,
      address: generateAddress(location),
      phoneNumber: generatePhoneNumber(),
      image: template.image,
      description: template.description,
      mood: getMoodFromAtmosphere(template.atmosphere),
      atmosphere: template.atmosphere,
      reviews: generateReviews(template.atmosphere)
    };
  });

  // Store each restaurant in the database
  for (const restaurant of restaurants) {
    await kv.set(`restaurant:${restaurant.id}`, restaurant);
  }

  return restaurants;
}

// Generate popular restaurants for a location
async function generatePopularRestaurants(location: string) {
  const popular = [
    {
      name: 'Local Favorite',
      cuisine: 'American',
      rating: 4.8,
      priceLevel: '$$',
      description: 'The neighborhood gem everyone talks about.',
      atmosphere: 'casual',
      image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400'
    },
    {
      name: 'Celebrity Chef',
      cuisine: 'International',
      rating: 4.9,
      priceLevel: '$$$$',
      description: 'Award-winning restaurant by a renowned chef.',
      atmosphere: 'upscale',
      image: 'https://images.unsplash.com/photo-1578474846511-04ba529f0b88?w=400'
    }
  ];

  return popular.map((template, index) => ({
    id: `popular-${location.replace(/\s+/g, '-').toLowerCase()}-${index}`,
    ...template,
    address: generateAddress(location),
    phoneNumber: generatePhoneNumber(),
    mood: getMoodFromAtmosphere(template.atmosphere),
    reviewCount: Math.floor(Math.random() * 300) + 100,
    reviews: generateReviews(template.atmosphere)
  }));
}

// Helper functions
function generateAddress(location: string) {
  const streetNumbers = ['123', '456', '789', '321', '654', '987'];
  const streetNames = ['Main St', 'Oak Ave', 'Pine Rd', 'Cedar Ln', 'Maple Dr', 'Elm St'];
  
  const number = streetNumbers[Math.floor(Math.random() * streetNumbers.length)];
  const street = streetNames[Math.floor(Math.random() * streetNames.length)];
  
  return `${number} ${street}, ${location}`;
}

function generatePhoneNumber() {
  const area = Math.floor(Math.random() * 900) + 100;
  const exchange = Math.floor(Math.random() * 900) + 100;
  const number = Math.floor(Math.random() * 9000) + 1000;
  
  return `(${area}) ${exchange}-${number}`;
}

function getMoodFromAtmosphere(atmosphere: string) {
  const moodMap: { [key: string]: string } = {
    'energetic': 'spicy & exciting',
    'romantic': 'romantic & cozy',
    'casual': 'casual & fun',
    'upscale': 'upscale & elegant'
  };
  return moodMap[atmosphere] || 'casual & fun';
}

function generateReviews(atmosphere: string) {
  const reviewTemplates = {
    energetic: [
      {
        source: 'Google' as const,
        rating: 5,
        text: 'Amazing energy and bold flavors! Perfect for an exciting night out.',
        author: 'Alex T.',
        date: '2024-01-15'
      }
    ],
    romantic: [
      {
        source: 'Yelp' as const,
        rating: 5,
        text: 'Perfect for date night! Cozy atmosphere and incredible food.',
        author: 'Sarah M.',
        date: '2024-01-12'
      }
    ],
    casual: [
      {
        source: 'TripAdvisor' as const,
        rating: 4,
        text: 'Great place to hang out with friends. Good food and fun vibes.',
        author: 'Mike R.',
        date: '2024-01-10'
      }
    ],
    upscale: [
      {
        source: 'Google' as const,
        rating: 5,
        text: 'Exceptional fine dining experience. Every detail is perfect.',
        author: 'Emma L.',
        date: '2024-01-08'
      }
    ]
  };

  return reviewTemplates[atmosphere as keyof typeof reviewTemplates] || reviewTemplates.casual;
}

Deno.serve(app.fetch);,
      description: 'Intimate French dining with candlelit ambiance and exceptional wine.',
      atmosphere: 'romantic',
      image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400'
    },
    {
      name: 'The Social Kitchen',
      cuisine: 'American',
      baseRating: 4.3,
      priceLevel: '$',
      description: 'Casual dining with great burgers and a lively atmosphere.',
      atmosphere: 'casual',
      image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400'
    },
    {
      name: 'Grand Manor',
      cuisine: 'Fine Dining',
      baseRating: 4.9,
      priceLevel: '$$',
      description: 'Sophisticated fine dining with impeccable service and presentation.',
      atmosphere: 'upscale',
      image: 'https://images.unsplash.com/photo-1551218808-94e220e084d2?w=400'
    },
    {
      name: 'Dragon Fire',
      cuisine: 'Asian Fusion',
      baseRating: 4.4,
      priceLevel: '$',
      description: 'Bold Asian flavors with a modern twist in an energetic setting.',
      atmosphere: 'energetic',
      image: 'https://images.unsplash.com/photo-1576052158037-c0fbba0ad9f8?w=400'
    },
    {
      name: 'Garden Terrace',
      cuisine: 'Mediterranean',
      baseRating: 4.6,
      priceLevel: '$

  // Filter restaurants based on mood matching
  let filteredTemplates = templates;
  
  if (moodKeywords.includes('spicy') || moodKeywords.includes('exciting') || moodKeywords.includes('energetic')) {
    filteredTemplates = templates.filter(t => t.atmosphere === 'energetic');
  } else if (moodKeywords.includes('romantic') || moodKeywords.includes('cozy') || moodKeywords.includes('intimate')) {
    filteredTemplates = templates.filter(t => t.atmosphere === 'romantic');
  } else if (moodKeywords.includes('casual') || moodKeywords.includes('fun') || moodKeywords.includes('relaxed')) {
    filteredTemplates = templates.filter(t => t.atmosphere === 'casual');
  } else if (moodKeywords.includes('upscale') || moodKeywords.includes('elegant') || moodKeywords.includes('fine')) {
    filteredTemplates = templates.filter(t => t.atmosphere === 'upscale');
  }

  // If no specific match, include variety
  if (filteredTemplates.length === 0) {
    filteredTemplates = templates.slice(0, 4);
  }

  // Generate restaurant data
  const restaurants = filteredTemplates.map((template, index) => {
    const id = `${location.replace(/\s+/g, '-').toLowerCase()}-${template.name.replace(/\s+/g, '-').toLowerCase()}-${Date.now()}-${index}`;
    
    return {
      id,
      name: template.name,
      cuisine: template.cuisine,
      rating: template.baseRating + (Math.random() * 0.4 - 0.2), // Small variation
      reviewCount: Math.floor(Math.random() * 200) + 50,
      priceLevel: template.priceLevel,
      address: generateAddress(location),
      phoneNumber: generatePhoneNumber(),
      image: template.image,
      description: template.description,
      mood: getMoodFromAtmosphere(template.atmosphere),
      atmosphere: template.atmosphere,
      reviews: generateReviews(template.atmosphere)
    };
  });

  // Store each restaurant in the database
  for (const restaurant of restaurants) {
    await kv.set(`restaurant:${restaurant.id}`, restaurant);
  }

  return restaurants;
}

// Generate popular restaurants for a location
async function generatePopularRestaurants(location: string) {
  const popular = [
    {
      name: 'Local Favorite',
      cuisine: 'American',
      rating: 4.8,
      priceLevel: '$$',
      description: 'The neighborhood gem everyone talks about.',
      atmosphere: 'casual',
      image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400'
    },
    {
      name: 'Celebrity Chef',
      cuisine: 'International',
      rating: 4.9,
      priceLevel: '$$$$',
      description: 'Award-winning restaurant by a renowned chef.',
      atmosphere: 'upscale',
      image: 'https://images.unsplash.com/photo-1578474846511-04ba529f0b88?w=400'
    }
  ];

  return popular.map((template, index) => ({
    id: `popular-${location.replace(/\s+/g, '-').toLowerCase()}-${index}`,
    ...template,
    address: generateAddress(location),
    phoneNumber: generatePhoneNumber(),
    mood: getMoodFromAtmosphere(template.atmosphere),
    reviewCount: Math.floor(Math.random() * 300) + 100,
    reviews: generateReviews(template.atmosphere)
  }));
}

// Helper functions
function generateAddress(location: string) {
  const streetNumbers = ['123', '456', '789', '321', '654', '987'];
  const streetNames = ['Main St', 'Oak Ave', 'Pine Rd', 'Cedar Ln', 'Maple Dr', 'Elm St'];
  
  const number = streetNumbers[Math.floor(Math.random() * streetNumbers.length)];
  const street = streetNames[Math.floor(Math.random() * streetNames.length)];
  
  return `${number} ${street}, ${location}`;
}

function generatePhoneNumber() {
  const area = Math.floor(Math.random() * 900) + 100;
  const exchange = Math.floor(Math.random() * 900) + 100;
  const number = Math.floor(Math.random() * 9000) + 1000;
  
  return `(${area}) ${exchange}-${number}`;
}

function getMoodFromAtmosphere(atmosphere: string) {
  const moodMap: { [key: string]: string } = {
    'energetic': 'spicy & exciting',
    'romantic': 'romantic & cozy',
    'casual': 'casual & fun',
    'upscale': 'upscale & elegant'
  };
  return moodMap[atmosphere] || 'casual & fun';
}

function generateReviews(atmosphere: string) {
  const reviewTemplates = {
    energetic: [
      {
        source: 'Google' as const,
        rating: 5,
        text: 'Amazing energy and bold flavors! Perfect for an exciting night out.',
        author: 'Alex T.',
        date: '2024-01-15'
      }
    ],
    romantic: [
      {
        source: 'Yelp' as const,
        rating: 5,
        text: 'Perfect for date night! Cozy atmosphere and incredible food.',
        author: 'Sarah M.',
        date: '2024-01-12'
      }
    ],
    casual: [
      {
        source: 'TripAdvisor' as const,
        rating: 4,
        text: 'Great place to hang out with friends. Good food and fun vibes.',
        author: 'Mike R.',
        date: '2024-01-10'
      }
    ],
    upscale: [
      {
        source: 'Google' as const,
        rating: 5,
        text: 'Exceptional fine dining experience. Every detail is perfect.',
        author: 'Emma L.',
        date: '2024-01-08'
      }
    ]
  };

  return reviewTemplates[atmosphere as keyof typeof reviewTemplates] || reviewTemplates.casual;
}

Deno.serve(app.fetch);,
      description: 'Fresh Mediterranean cuisine in a beautiful garden setting.',
      atmosphere: 'romantic',
      image: 'https://images.unsplash.com/photo-1544124499-58912cbddaad?w=400'
    },
    {
      name: 'Brew & Bites',
      cuisine: 'Pub Food',
      baseRating: 4.2,
      priceLevel: '

  // Filter restaurants based on mood matching
  let filteredTemplates = templates;
  
  if (moodKeywords.includes('spicy') || moodKeywords.includes('exciting') || moodKeywords.includes('energetic')) {
    filteredTemplates = templates.filter(t => t.atmosphere === 'energetic');
  } else if (moodKeywords.includes('romantic') || moodKeywords.includes('cozy') || moodKeywords.includes('intimate')) {
    filteredTemplates = templates.filter(t => t.atmosphere === 'romantic');
  } else if (moodKeywords.includes('casual') || moodKeywords.includes('fun') || moodKeywords.includes('relaxed')) {
    filteredTemplates = templates.filter(t => t.atmosphere === 'casual');
  } else if (moodKeywords.includes('upscale') || moodKeywords.includes('elegant') || moodKeywords.includes('fine')) {
    filteredTemplates = templates.filter(t => t.atmosphere === 'upscale');
  }

  // If no specific match, include variety
  if (filteredTemplates.length === 0) {
    filteredTemplates = templates.slice(0, 4);
  }

  // Generate restaurant data
  const restaurants = filteredTemplates.map((template, index) => {
    const id = `${location.replace(/\s+/g, '-').toLowerCase()}-${template.name.replace(/\s+/g, '-').toLowerCase()}-${Date.now()}-${index}`;
    
    return {
      id,
      name: template.name,
      cuisine: template.cuisine,
      rating: template.baseRating + (Math.random() * 0.4 - 0.2), // Small variation
      reviewCount: Math.floor(Math.random() * 200) + 50,
      priceLevel: template.priceLevel,
      address: generateAddress(location),
      phoneNumber: generatePhoneNumber(),
      image: template.image,
      description: template.description,
      mood: getMoodFromAtmosphere(template.atmosphere),
      atmosphere: template.atmosphere,
      reviews: generateReviews(template.atmosphere)
    };
  });

  // Store each restaurant in the database
  for (const restaurant of restaurants) {
    await kv.set(`restaurant:${restaurant.id}`, restaurant);
  }

  return restaurants;
}

// Generate popular restaurants for a location
async function generatePopularRestaurants(location: string) {
  const popular = [
    {
      name: 'Local Favorite',
      cuisine: 'American',
      rating: 4.8,
      priceLevel: '$$',
      description: 'The neighborhood gem everyone talks about.',
      atmosphere: 'casual',
      image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400'
    },
    {
      name: 'Celebrity Chef',
      cuisine: 'International',
      rating: 4.9,
      priceLevel: '$$$$',
      description: 'Award-winning restaurant by a renowned chef.',
      atmosphere: 'upscale',
      image: 'https://images.unsplash.com/photo-1578474846511-04ba529f0b88?w=400'
    }
  ];

  return popular.map((template, index) => ({
    id: `popular-${location.replace(/\s+/g, '-').toLowerCase()}-${index}`,
    ...template,
    address: generateAddress(location),
    phoneNumber: generatePhoneNumber(),
    mood: getMoodFromAtmosphere(template.atmosphere),
    reviewCount: Math.floor(Math.random() * 300) + 100,
    reviews: generateReviews(template.atmosphere)
  }));
}

// Helper functions
function generateAddress(location: string) {
  const streetNumbers = ['123', '456', '789', '321', '654', '987'];
  const streetNames = ['Main St', 'Oak Ave', 'Pine Rd', 'Cedar Ln', 'Maple Dr', 'Elm St'];
  
  const number = streetNumbers[Math.floor(Math.random() * streetNumbers.length)];
  const street = streetNames[Math.floor(Math.random() * streetNames.length)];
  
  return `${number} ${street}, ${location}`;
}

function generatePhoneNumber() {
  const area = Math.floor(Math.random() * 900) + 100;
  const exchange = Math.floor(Math.random() * 900) + 100;
  const number = Math.floor(Math.random() * 9000) + 1000;
  
  return `(${area}) ${exchange}-${number}`;
}

function getMoodFromAtmosphere(atmosphere: string) {
  const moodMap: { [key: string]: string } = {
    'energetic': 'spicy & exciting',
    'romantic': 'romantic & cozy',
    'casual': 'casual & fun',
    'upscale': 'upscale & elegant'
  };
  return moodMap[atmosphere] || 'casual & fun';
}

function generateReviews(atmosphere: string) {
  const reviewTemplates = {
    energetic: [
      {
        source: 'Google' as const,
        rating: 5,
        text: 'Amazing energy and bold flavors! Perfect for an exciting night out.',
        author: 'Alex T.',
        date: '2024-01-15'
      }
    ],
    romantic: [
      {
        source: 'Yelp' as const,
        rating: 5,
        text: 'Perfect for date night! Cozy atmosphere and incredible food.',
        author: 'Sarah M.',
        date: '2024-01-12'
      }
    ],
    casual: [
      {
        source: 'TripAdvisor' as const,
        rating: 4,
        text: 'Great place to hang out with friends. Good food and fun vibes.',
        author: 'Mike R.',
        date: '2024-01-10'
      }
    ],
    upscale: [
      {
        source: 'Google' as const,
        rating: 5,
        text: 'Exceptional fine dining experience. Every detail is perfect.',
        author: 'Emma L.',
        date: '2024-01-08'
      }
    ]
  };

  return reviewTemplates[atmosphere as keyof typeof reviewTemplates] || reviewTemplates.casual;
}

Deno.serve(app.fetch);,
      description: 'Craft beer and comfort food in a relaxed neighborhood setting.',
      atmosphere: 'casual',
      image: 'https://images.unsplash.com/photo-1533484282468-c8d4a5e2d7b7?w=400'
    },
    {
      name: 'Skyline Lounge',
      cuisine: 'International',
      baseRating: 4.7,
      priceLevel: '$$',
      description: 'Elegant dining with panoramic city views and innovative cuisine.',
      atmosphere: 'upscale',
      image: 'https://images.unsplash.com/photo-1551524164-6cf6ac2a5825?w=400'
    },
    {
      name: 'Fire & Ice',
      cuisine: 'Thai',
      baseRating: 4.6,
      priceLevel: '$',
      description: 'Authentic Thai flavors with perfect balance of spicy and sweet.',
      atmosphere: 'energetic',
      image: 'https://images.unsplash.com/photo-1579952363873-27d3bfad9c0d?w=400'
    },
    {
      name: 'Candlelight Bistro',
      cuisine: 'Italian',
      baseRating: 4.7,
      priceLevel: '$

  // Filter restaurants based on mood matching
  let filteredTemplates = templates;
  
  if (moodKeywords.includes('spicy') || moodKeywords.includes('exciting') || moodKeywords.includes('energetic')) {
    filteredTemplates = templates.filter(t => t.atmosphere === 'energetic');
  } else if (moodKeywords.includes('romantic') || moodKeywords.includes('cozy') || moodKeywords.includes('intimate')) {
    filteredTemplates = templates.filter(t => t.atmosphere === 'romantic');
  } else if (moodKeywords.includes('casual') || moodKeywords.includes('fun') || moodKeywords.includes('relaxed')) {
    filteredTemplates = templates.filter(t => t.atmosphere === 'casual');
  } else if (moodKeywords.includes('upscale') || moodKeywords.includes('elegant') || moodKeywords.includes('fine')) {
    filteredTemplates = templates.filter(t => t.atmosphere === 'upscale');
  }

  // If no specific match, include variety
  if (filteredTemplates.length === 0) {
    filteredTemplates = templates.slice(0, 4);
  }

  // Generate restaurant data
  const restaurants = filteredTemplates.map((template, index) => {
    const id = `${location.replace(/\s+/g, '-').toLowerCase()}-${template.name.replace(/\s+/g, '-').toLowerCase()}-${Date.now()}-${index}`;
    
    return {
      id,
      name: template.name,
      cuisine: template.cuisine,
      rating: template.baseRating + (Math.random() * 0.4 - 0.2), // Small variation
      reviewCount: Math.floor(Math.random() * 200) + 50,
      priceLevel: template.priceLevel,
      address: generateAddress(location),
      phoneNumber: generatePhoneNumber(),
      image: template.image,
      description: template.description,
      mood: getMoodFromAtmosphere(template.atmosphere),
      atmosphere: template.atmosphere,
      reviews: generateReviews(template.atmosphere)
    };
  });

  // Store each restaurant in the database
  for (const restaurant of restaurants) {
    await kv.set(`restaurant:${restaurant.id}`, restaurant);
  }

  return restaurants;
}

// Generate popular restaurants for a location
async function generatePopularRestaurants(location: string) {
  const popular = [
    {
      name: 'Local Favorite',
      cuisine: 'American',
      rating: 4.8,
      priceLevel: '$$',
      description: 'The neighborhood gem everyone talks about.',
      atmosphere: 'casual',
      image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400'
    },
    {
      name: 'Celebrity Chef',
      cuisine: 'International',
      rating: 4.9,
      priceLevel: '$$$$',
      description: 'Award-winning restaurant by a renowned chef.',
      atmosphere: 'upscale',
      image: 'https://images.unsplash.com/photo-1578474846511-04ba529f0b88?w=400'
    }
  ];

  return popular.map((template, index) => ({
    id: `popular-${location.replace(/\s+/g, '-').toLowerCase()}-${index}`,
    ...template,
    address: generateAddress(location),
    phoneNumber: generatePhoneNumber(),
    mood: getMoodFromAtmosphere(template.atmosphere),
    reviewCount: Math.floor(Math.random() * 300) + 100,
    reviews: generateReviews(template.atmosphere)
  }));
}

// Helper functions
function generateAddress(location: string) {
  const streetNumbers = ['123', '456', '789', '321', '654', '987'];
  const streetNames = ['Main St', 'Oak Ave', 'Pine Rd', 'Cedar Ln', 'Maple Dr', 'Elm St'];
  
  const number = streetNumbers[Math.floor(Math.random() * streetNumbers.length)];
  const street = streetNames[Math.floor(Math.random() * streetNames.length)];
  
  return `${number} ${street}, ${location}`;
}

function generatePhoneNumber() {
  const area = Math.floor(Math.random() * 900) + 100;
  const exchange = Math.floor(Math.random() * 900) + 100;
  const number = Math.floor(Math.random() * 9000) + 1000;
  
  return `(${area}) ${exchange}-${number}`;
}

function getMoodFromAtmosphere(atmosphere: string) {
  const moodMap: { [key: string]: string } = {
    'energetic': 'spicy & exciting',
    'romantic': 'romantic & cozy',
    'casual': 'casual & fun',
    'upscale': 'upscale & elegant'
  };
  return moodMap[atmosphere] || 'casual & fun';
}

function generateReviews(atmosphere: string) {
  const reviewTemplates = {
    energetic: [
      {
        source: 'Google' as const,
        rating: 5,
        text: 'Amazing energy and bold flavors! Perfect for an exciting night out.',
        author: 'Alex T.',
        date: '2024-01-15'
      }
    ],
    romantic: [
      {
        source: 'Yelp' as const,
        rating: 5,
        text: 'Perfect for date night! Cozy atmosphere and incredible food.',
        author: 'Sarah M.',
        date: '2024-01-12'
      }
    ],
    casual: [
      {
        source: 'TripAdvisor' as const,
        rating: 4,
        text: 'Great place to hang out with friends. Good food and fun vibes.',
        author: 'Mike R.',
        date: '2024-01-10'
      }
    ],
    upscale: [
      {
        source: 'Google' as const,
        rating: 5,
        text: 'Exceptional fine dining experience. Every detail is perfect.',
        author: 'Emma L.',
        date: '2024-01-08'
      }
    ]
  };

  return reviewTemplates[atmosphere as keyof typeof reviewTemplates] || reviewTemplates.casual;
}

Deno.serve(app.fetch);,
      description: 'Romantic Italian dining with handmade pasta and fine wines.',
      atmosphere: 'romantic',
      image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400'
    },
    {
      name: 'Corner Deli',
      cuisine: 'Deli',
      baseRating: 4.1,
      priceLevel: '

  // Filter restaurants based on mood matching
  let filteredTemplates = templates;
  
  if (moodKeywords.includes('spicy') || moodKeywords.includes('exciting') || moodKeywords.includes('energetic')) {
    filteredTemplates = templates.filter(t => t.atmosphere === 'energetic');
  } else if (moodKeywords.includes('romantic') || moodKeywords.includes('cozy') || moodKeywords.includes('intimate')) {
    filteredTemplates = templates.filter(t => t.atmosphere === 'romantic');
  } else if (moodKeywords.includes('casual') || moodKeywords.includes('fun') || moodKeywords.includes('relaxed')) {
    filteredTemplates = templates.filter(t => t.atmosphere === 'casual');
  } else if (moodKeywords.includes('upscale') || moodKeywords.includes('elegant') || moodKeywords.includes('fine')) {
    filteredTemplates = templates.filter(t => t.atmosphere === 'upscale');
  }

  // If no specific match, include variety
  if (filteredTemplates.length === 0) {
    filteredTemplates = templates.slice(0, 4);
  }

  // Generate restaurant data
  const restaurants = filteredTemplates.map((template, index) => {
    const id = `${location.replace(/\s+/g, '-').toLowerCase()}-${template.name.replace(/\s+/g, '-').toLowerCase()}-${Date.now()}-${index}`;
    
    return {
      id,
      name: template.name,
      cuisine: template.cuisine,
      rating: template.baseRating + (Math.random() * 0.4 - 0.2), // Small variation
      reviewCount: Math.floor(Math.random() * 200) + 50,
      priceLevel: template.priceLevel,
      address: generateAddress(location),
      phoneNumber: generatePhoneNumber(),
      image: template.image,
      description: template.description,
      mood: getMoodFromAtmosphere(template.atmosphere),
      atmosphere: template.atmosphere,
      reviews: generateReviews(template.atmosphere)
    };
  });

  // Store each restaurant in the database
  for (const restaurant of restaurants) {
    await kv.set(`restaurant:${restaurant.id}`, restaurant);
  }

  return restaurants;
}

// Generate popular restaurants for a location
async function generatePopularRestaurants(location: string) {
  const popular = [
    {
      name: 'Local Favorite',
      cuisine: 'American',
      rating: 4.8,
      priceLevel: '$$',
      description: 'The neighborhood gem everyone talks about.',
      atmosphere: 'casual',
      image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400'
    },
    {
      name: 'Celebrity Chef',
      cuisine: 'International',
      rating: 4.9,
      priceLevel: '$$$$',
      description: 'Award-winning restaurant by a renowned chef.',
      atmosphere: 'upscale',
      image: 'https://images.unsplash.com/photo-1578474846511-04ba529f0b88?w=400'
    }
  ];

  return popular.map((template, index) => ({
    id: `popular-${location.replace(/\s+/g, '-').toLowerCase()}-${index}`,
    ...template,
    address: generateAddress(location),
    phoneNumber: generatePhoneNumber(),
    mood: getMoodFromAtmosphere(template.atmosphere),
    reviewCount: Math.floor(Math.random() * 300) + 100,
    reviews: generateReviews(template.atmosphere)
  }));
}

// Helper functions
function generateAddress(location: string) {
  const streetNumbers = ['123', '456', '789', '321', '654', '987'];
  const streetNames = ['Main St', 'Oak Ave', 'Pine Rd', 'Cedar Ln', 'Maple Dr', 'Elm St'];
  
  const number = streetNumbers[Math.floor(Math.random() * streetNumbers.length)];
  const street = streetNames[Math.floor(Math.random() * streetNames.length)];
  
  return `${number} ${street}, ${location}`;
}

function generatePhoneNumber() {
  const area = Math.floor(Math.random() * 900) + 100;
  const exchange = Math.floor(Math.random() * 900) + 100;
  const number = Math.floor(Math.random() * 9000) + 1000;
  
  return `(${area}) ${exchange}-${number}`;
}

function getMoodFromAtmosphere(atmosphere: string) {
  const moodMap: { [key: string]: string } = {
    'energetic': 'spicy & exciting',
    'romantic': 'romantic & cozy',
    'casual': 'casual & fun',
    'upscale': 'upscale & elegant'
  };
  return moodMap[atmosphere] || 'casual & fun';
}

function generateReviews(atmosphere: string) {
  const reviewTemplates = {
    energetic: [
      {
        source: 'Google' as const,
        rating: 5,
        text: 'Amazing energy and bold flavors! Perfect for an exciting night out.',
        author: 'Alex T.',
        date: '2024-01-15'
      }
    ],
    romantic: [
      {
        source: 'Yelp' as const,
        rating: 5,
        text: 'Perfect for date night! Cozy atmosphere and incredible food.',
        author: 'Sarah M.',
        date: '2024-01-12'
      }
    ],
    casual: [
      {
        source: 'TripAdvisor' as const,
        rating: 4,
        text: 'Great place to hang out with friends. Good food and fun vibes.',
        author: 'Mike R.',
        date: '2024-01-10'
      }
    ],
    upscale: [
      {
        source: 'Google' as const,
        rating: 5,
        text: 'Exceptional fine dining experience. Every detail is perfect.',
        author: 'Emma L.',
        date: '2024-01-08'
      }
    ]
  };

  return reviewTemplates[atmosphere as keyof typeof reviewTemplates] || reviewTemplates.casual;
}

Deno.serve(app.fetch);,
      description: 'Classic deli with fresh sandwiches and friendly neighborhood vibe.',
      atmosphere: 'casual',
      image: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=400'
    },
    {
      name: 'The Metropolitan',
      cuisine: 'Steakhouse',
      baseRating: 4.8,
      priceLevel: '$$',
      description: 'Premium steakhouse with dry-aged beef and elegant atmosphere.',
      atmosphere: 'upscale',
      image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400'
    }
  ];

  // Filter restaurants based on mood matching
  let filteredTemplates = templates;
  
  if (moodKeywords.includes('spicy') || moodKeywords.includes('exciting') || moodKeywords.includes('energetic')) {
    filteredTemplates = templates.filter(t => t.atmosphere === 'energetic');
  } else if (moodKeywords.includes('romantic') || moodKeywords.includes('cozy') || moodKeywords.includes('intimate')) {
    filteredTemplates = templates.filter(t => t.atmosphere === 'romantic');
  } else if (moodKeywords.includes('casual') || moodKeywords.includes('fun') || moodKeywords.includes('relaxed')) {
    filteredTemplates = templates.filter(t => t.atmosphere === 'casual');
  } else if (moodKeywords.includes('upscale') || moodKeywords.includes('elegant') || moodKeywords.includes('fine')) {
    filteredTemplates = templates.filter(t => t.atmosphere === 'upscale');
  }

  // If no specific match, include variety
  if (filteredTemplates.length === 0) {
    filteredTemplates = templates.slice(0, 4);
  }

  // Generate restaurant data
  const restaurants = filteredTemplates.map((template, index) => {
    const id = `${location.replace(/\s+/g, '-').toLowerCase()}-${template.name.replace(/\s+/g, '-').toLowerCase()}-${Date.now()}-${index}`;
    
    return {
      id,
      name: template.name,
      cuisine: template.cuisine,
      rating: template.baseRating + (Math.random() * 0.4 - 0.2), // Small variation
      reviewCount: Math.floor(Math.random() * 200) + 50,
      priceLevel: template.priceLevel,
      address: generateAddress(location),
      phoneNumber: generatePhoneNumber(),
      image: template.image,
      description: template.description,
      mood: getMoodFromAtmosphere(template.atmosphere),
      atmosphere: template.atmosphere,
      reviews: generateReviews(template.atmosphere)
    };
  });

  // Store each restaurant in the database
  for (const restaurant of restaurants) {
    await kv.set(`restaurant:${restaurant.id}`, restaurant);
  }

  return restaurants;
}

// Generate popular restaurants for a location
async function generatePopularRestaurants(location: string) {
  const popular = [
    {
      name: 'Local Favorite',
      cuisine: 'American',
      rating: 4.8,
      priceLevel: '$$',
      description: 'The neighborhood gem everyone talks about.',
      atmosphere: 'casual',
      image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400'
    },
    {
      name: 'Celebrity Chef',
      cuisine: 'International',
      rating: 4.9,
      priceLevel: '$$$$',
      description: 'Award-winning restaurant by a renowned chef.',
      atmosphere: 'upscale',
      image: 'https://images.unsplash.com/photo-1578474846511-04ba529f0b88?w=400'
    }
  ];

  return popular.map((template, index) => ({
    id: `popular-${location.replace(/\s+/g, '-').toLowerCase()}-${index}`,
    ...template,
    address: generateAddress(location),
    phoneNumber: generatePhoneNumber(),
    mood: getMoodFromAtmosphere(template.atmosphere),
    reviewCount: Math.floor(Math.random() * 300) + 100,
    reviews: generateReviews(template.atmosphere)
  }));
}

// Helper functions
function generateAddress(location: string) {
  const streetNumbers = ['123', '456', '789', '321', '654', '987'];
  const streetNames = ['Main St', 'Oak Ave', 'Pine Rd', 'Cedar Ln', 'Maple Dr', 'Elm St'];
  
  const number = streetNumbers[Math.floor(Math.random() * streetNumbers.length)];
  const street = streetNames[Math.floor(Math.random() * streetNames.length)];
  
  return `${number} ${street}, ${location}`;
}

function generatePhoneNumber() {
  const area = Math.floor(Math.random() * 900) + 100;
  const exchange = Math.floor(Math.random() * 900) + 100;
  const number = Math.floor(Math.random() * 9000) + 1000;
  
  return `(${area}) ${exchange}-${number}`;
}

function getMoodFromAtmosphere(atmosphere: string) {
  const moodMap: { [key: string]: string } = {
    'energetic': 'spicy & exciting',
    'romantic': 'romantic & cozy',
    'casual': 'casual & fun',
    'upscale': 'upscale & elegant'
  };
  return moodMap[atmosphere] || 'casual & fun';
}

function generateReviews(atmosphere: string) {
  const reviewTemplates = {
    energetic: [
      {
        source: 'Google' as const,
        rating: 5,
        text: 'Amazing energy and bold flavors! Perfect for an exciting night out.',
        author: 'Alex T.',
        date: '2024-01-15'
      }
    ],
    romantic: [
      {
        source: 'Yelp' as const,
        rating: 5,
        text: 'Perfect for date night! Cozy atmosphere and incredible food.',
        author: 'Sarah M.',
        date: '2024-01-12'
      }
    ],
    casual: [
      {
        source: 'TripAdvisor' as const,
        rating: 4,
        text: 'Great place to hang out with friends. Good food and fun vibes.',
        author: 'Mike R.',
        date: '2024-01-10'
      }
    ],
    upscale: [
      {
        source: 'Google' as const,
        rating: 5,
        text: 'Exceptional fine dining experience. Every detail is perfect.',
        author: 'Emma L.',
        date: '2024-01-08'
      }
    ]
  };

  return reviewTemplates[atmosphere as keyof typeof reviewTemplates] || reviewTemplates.casual;
}

Deno.serve(app.fetch);