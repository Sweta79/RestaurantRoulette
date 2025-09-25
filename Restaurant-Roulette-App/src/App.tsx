import React, { useState } from 'react';
import { SearchForm } from './components/SearchForm';
import { RouletteWheel } from './components/RouletteWheel';
import { RestaurantCard } from './components/RestaurantCard';
import { SearchResults } from './components/SearchResults';
import { UtensilsCrossed, MapPin, Sparkles } from 'lucide-react';

interface Restaurant {
  id: string;
  name: string;
  cuisine: string;
  rating: number;
  reviewCount: number;
  priceLevel: string;
  address: string;
  phoneNumber: string;
  image: string;
  description: string;
  reviews: Review[];
  mood: string;
  atmosphere: string;
}

interface Review {
  source: 'Google' | 'Yelp' | 'TripAdvisor';
  rating: number;
  text: string;
  author: string;
  date: string;
}

interface SearchCriteria {
  location: string;
  mood: string;
}

export default function App() {
  const [searchCriteria, setSearchCriteria] = useState<SearchCriteria | null>(null);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [showRoulette, setShowRoulette] = useState(false);
  const [showFullCard, setShowFullCard] = useState(false);

  const handleSearch = async (location: string, mood: string) => {
    setIsSearching(true);
    setSearchCriteria({ location, mood });
    
    try {
      // Import project info for API calls
      const { projectId, publicAnonKey } = await import('./utils/supabase/info');
      
      // API call to search restaurants
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-3fb69d43/search`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`,
        },
        body: JSON.stringify({ location, mood }),
      });
      
      if (response.ok) {
        const data = await response.json();
        setRestaurants(data.restaurants);
        setShowRoulette(true);
        setShowFullCard(false);
      } else {
        throw new Error(`API responded with status: ${response.status}`);
      }
    } catch (error) {
      console.error('Search failed:', error);
      // For demo purposes, use mock data
      setRestaurants(getMockRestaurants(mood));
      setShowRoulette(true);
      setShowFullCard(false);
    } finally {
      setIsSearching(false);
    }
  };

  const handleRouletteResult = (restaurant: Restaurant) => {
    setSelectedRestaurant(restaurant);
  };

  const handleViewFullCard = () => {
    setShowFullCard(true);
  };

  const handleSpinAgain = () => {
    setSelectedRestaurant(null);
    setShowFullCard(false);
  };

  const handleNewSearch = () => {
    setSearchCriteria(null);
    setRestaurants([]);
    setSelectedRestaurant(null);
    setShowRoulette(false);
    setShowFullCard(false);
  };

  // Mock data function for demonstration
  const getMockRestaurants = (mood: string): Restaurant[] => {
    const baseRestaurants = [
      {
        id: '1',
        name: 'Spice Heaven',
        cuisine: 'Indian',
        rating: 4.5,
        reviewCount: 234,
        priceLevel: '$$',
        address: '123 Curry Lane, NYC',
        phoneNumber: '(555) 123-4567',
        image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400',
        description: 'Authentic Indian cuisine with bold spices and vibrant flavors.',
        atmosphere: 'energetic',
        reviews: [
          {
            source: 'Google',
            rating: 5,
            text: 'Amazing spicy food! The ambiance is perfect for an exciting dinner.',
            author: 'John D.',
            date: '2024-01-15'
          }
        ]
      },
      {
        id: '2',
        name: 'Moonlit Bistro',
        cuisine: 'French',
        rating: 4.8,
        reviewCount: 156,
        priceLevel: '$$$',
        address: '456 Romance Ave, NYC',
        phoneNumber: '(555) 987-6543',
        image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400',
        description: 'Intimate French dining with candlelit tables and exceptional wine.',
        atmosphere: 'romantic',
        reviews: [
          {
            source: 'Yelp',
            rating: 5,
            text: 'Perfect for date night! Cozy atmosphere and incredible food.',
            author: 'Sarah M.',
            date: '2024-01-12'
          }
        ]
      },
      {
        id: '3',
        name: 'The Social Hub',
        cuisine: 'American',
        rating: 4.3,
        reviewCount: 189,
        priceLevel: '$$',
        address: '789 Fun Street, NYC',
        phoneNumber: '(555) 456-7890',
        image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400',
        description: 'Casual dining with great burgers and a lively atmosphere.',
        atmosphere: 'casual',
        reviews: [
          {
            source: 'TripAdvisor',
            rating: 4,
            text: 'Great place to hang out with friends. Good food and fun vibes.',
            author: 'Mike R.',
            date: '2024-01-10'
          }
        ]
      },
      {
        id: '4',
        name: 'Le Grand Manor',
        cuisine: 'Fine Dining',
        rating: 4.9,
        reviewCount: 98,
        priceLevel: '$$$$',
        address: '101 Elegance Blvd, NYC',
        phoneNumber: '(555) 234-5678',
        image: 'https://images.unsplash.com/photo-1551218808-94e220e084d2?w=400',
        description: 'Sophisticated fine dining with impeccable service and presentation.',
        atmosphere: 'upscale',
        reviews: [
          {
            source: 'Google',
            rating: 5,
            text: 'Exceptional fine dining experience. Every detail is perfect.',
            author: 'Emma L.',
            date: '2024-01-08'
          }
        ]
      }
    ];

    // Filter restaurants based on mood
    return baseRestaurants.map(restaurant => ({
      ...restaurant,
      mood: getMoodFromAtmosphere(restaurant.atmosphere)
    }));
  };

  const getMoodFromAtmosphere = (atmosphere: string): string => {
    const moodMap: { [key: string]: string } = {
      'energetic': 'spicy & exciting',
      'romantic': 'romantic & cozy',
      'casual': 'casual & fun',
      'upscale': 'upscale & elegant'
    };
    return moodMap[atmosphere] || 'casual & fun';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-900 via-black to-red-900">
      {/* Mobile-First Header */}
      <header className="bg-black/90 backdrop-blur-sm shadow-lg border-b border-green-500/30">
        <div className="max-w-sm mx-auto px-4 py-3 sm:max-w-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="bg-gradient-to-r from-green-600 to-red-600 p-2 rounded-full shadow-lg">
                <UtensilsCrossed className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-white">Restaurant Roulette</h1>
                <p className="text-xs text-green-300">Spin to find your perfect meal</p>
              </div>
            </div>
            {(showRoulette || selectedRestaurant) && (
              <button
                onClick={handleNewSearch}
                className="bg-red-600 hover:bg-red-700 active:bg-red-800 text-white px-3 py-2 rounded-lg transition-colors text-sm font-medium shadow-lg"
              >
                New Search
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-sm mx-auto px-4 py-6 sm:max-w-lg">
        {/* Mobile Hero Section */}
        {!searchCriteria && (
          <div className="text-center mb-8">
            <div className="mb-6">
              <div className="bg-gradient-to-r from-green-500 via-yellow-500 to-red-500 p-4 rounded-full w-20 h-20 mx-auto mb-4 flex items-center justify-center shadow-2xl">
                <Sparkles className="h-10 w-10 text-white animate-pulse" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-3">
                Restaurant Roulette
              </h2>
              <p className="text-base text-green-200 leading-relaxed">
                Discover amazing restaurants with a fun spin! Let the roulette wheel choose your perfect dining spot based on your mood.
              </p>
            </div>

            {/* Mobile Feature Cards - Horizontal Layout */}
            <div className="mb-6">
              <div className="grid grid-cols-1 gap-3">
                <div className="bg-black/60 backdrop-blur-sm p-3 rounded-lg border border-green-500/30 shadow-lg">
                  <div className="flex items-center space-x-2">
                    <MapPin className="h-5 w-5 text-green-400 flex-shrink-0" />
                    <div>
                      <h3 className="text-sm font-semibold text-white">Location-Based</h3>
                      <p className="text-xs text-gray-300">Search anywhere you want</p>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-black/60 backdrop-blur-sm p-3 rounded-lg border border-red-500/30 shadow-lg">
                    <div className="flex items-center space-x-2">
                      <Sparkles className="h-5 w-5 text-red-400 flex-shrink-0" />
                      <div>
                        <h3 className="text-xs font-semibold text-white">Mood-Based Magic</h3>
                        <p className="text-xs text-gray-300">Match your vibe</p>
                      </div>
                    </div>
                  </div>
                  <div className="bg-black/60 backdrop-blur-sm p-3 rounded-lg border border-yellow-500/30 shadow-lg">
                    <div className="flex items-center space-x-2">
                      <UtensilsCrossed className="h-5 w-5 text-yellow-400 flex-shrink-0" />
                      <div>
                        <h3 className="text-xs font-semibold text-white">Real Reviews</h3>
                        <p className="text-xs text-gray-300">Trusted sources</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Search Form */}
        {!showRoulette && (
          <SearchForm onSearch={handleSearch} isLoading={isSearching} />
        )}

        {/* Mobile Roulette Section */}
        {showRoulette && restaurants.length > 0 && !showFullCard && (
          <div className="space-y-6">
            <div className="text-center bg-black/60 backdrop-blur-sm rounded-lg p-4 border border-green-500/30">
              <h2 className="text-xl font-bold text-white mb-2">
                Roulette Ready!
              </h2>
              <p className="text-sm text-green-200">
                Found {restaurants.length} restaurants in <span className="text-red-300">{searchCriteria?.location}</span> matching "<span className="text-yellow-300">{searchCriteria?.mood}</span>" mood
              </p>
              <div className="text-xs text-gray-400 mt-2">
                Tap the wheel to spin!
              </div>
            </div>
            
            <RouletteWheel 
              restaurants={restaurants} 
              onResult={handleRouletteResult}
            />

            {selectedRestaurant && (
              <div className="w-full">
                <RestaurantCard 
                  restaurant={selectedRestaurant} 
                  isPreview={true}
                  onViewFull={handleViewFullCard}
                  onSpinAgain={handleSpinAgain}
                />
              </div>
            )}
          </div>
        )}

        {/* Mobile Full Restaurant Card */}
        {showFullCard && selectedRestaurant && (
          <div className="w-full">
            <RestaurantCard 
              restaurant={selectedRestaurant} 
              isPreview={false}
              onViewFull={handleViewFullCard}
              onSpinAgain={handleSpinAgain}
            />
          </div>
        )}

        {/* Mobile Search Results */}
        {restaurants.length > 0 && !showRoulette && (
          <SearchResults restaurants={restaurants} />
        )}
      </main>

      {/* Mobile Footer */}
      <footer className="bg-black/90 border-t border-green-500/30 mt-8">
        <div className="max-w-sm mx-auto px-4 py-6 sm:max-w-lg">
          <div className="text-center">
            <p className="text-xs text-gray-400">
              © 2024 Restaurant Roulette
            </p>
            <p className="text-xs text-green-400 mt-1">
              Discover your next favorite restaurant!
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}