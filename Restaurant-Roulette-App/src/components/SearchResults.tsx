import React from 'react';
import { Star, MapPin } from 'lucide-react';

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
  mood: string;
  atmosphere: string;
}

interface SearchResultsProps {
  restaurants: Restaurant[];
}

export function SearchResults({ restaurants }: SearchResultsProps) {
  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`h-4 w-4 ${
          i < Math.floor(rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'
        }`}
      />
    ));
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Search Results</h2>
        <p className="text-gray-600">Found {restaurants.length} restaurants matching your criteria</p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {restaurants.map((restaurant) => (
          <div key={restaurant.id} className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow">
            {/* Restaurant Image */}
            <div className="relative h-48">
              <img
                src={restaurant.image}
                alt={restaurant.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-3 right-3 bg-white px-2 py-1 rounded-full text-sm font-medium">
                {restaurant.priceLevel}
              </div>
            </div>

            {/* Restaurant Info */}
            <div className="p-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{restaurant.name}</h3>
              
              <div className="flex items-center space-x-1 mb-3">
                {renderStars(restaurant.rating)}
                <span className="text-sm text-gray-600 ml-1">
                  {restaurant.rating} ({restaurant.reviewCount})
                </span>
              </div>

              <div className="space-y-2 mb-3">
                <div className="flex items-center text-gray-600">
                  <MapPin className="h-4 w-4 mr-2" />
                  <span className="text-sm truncate">{restaurant.address}</span>
                </div>
                <div className="text-sm text-gray-600">
                  <span className="font-medium">{restaurant.cuisine}</span> • 
                  <span className="ml-1 capitalize">{restaurant.mood}</span>
                </div>
              </div>

              <p className="text-gray-700 text-sm line-clamp-2">{restaurant.description}</p>

              <button className="mt-4 w-full bg-orange-500 hover:bg-orange-600 text-white py-2 px-4 rounded-lg font-medium transition-colors">
                View Details
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}