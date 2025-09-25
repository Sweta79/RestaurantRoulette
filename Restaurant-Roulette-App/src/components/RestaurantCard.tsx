import React from 'react';
import { Star, MapPin, Phone, ExternalLink, RotateCcw, Eye } from 'lucide-react';

interface Review {
  source: 'Google' | 'Yelp' | 'TripAdvisor';
  rating: number;
  text: string;
  author: string;
  date: string;
}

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

interface RestaurantCardProps {
  restaurant: Restaurant;
  isPreview: boolean;
  onViewFull?: () => void;
  onSpinAgain?: () => void;
}

const sourceColors = {
  Google: 'bg-blue-500',
  Yelp: 'bg-red-500',
  TripAdvisor: 'bg-green-500',
};

export function RestaurantCard({ restaurant, isPreview, onViewFull, onSpinAgain }: RestaurantCardProps) {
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

  if (isPreview) {
    return (
      <div className="bg-gradient-to-br from-black via-gray-900 to-black rounded-xl shadow-2xl overflow-hidden border-4 border-yellow-400">
        {/* Winner Header */}
        <div className="bg-gradient-to-r from-yellow-500 via-yellow-400 to-yellow-500 text-black p-4 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-pulse"></div>
          <h3 className="text-lg font-black relative z-10">WINNER!</h3>
          <p className="text-yellow-900 font-bold text-sm relative z-10">Your roulette selection!</p>
        </div>

        {/* Mobile Restaurant Image */}
        <div className="relative h-40">
          <img
            src={restaurant.image}
            alt={restaurant.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute top-2 right-2 bg-red-600 text-white px-2 py-1 rounded-full text-sm font-bold border-2 border-yellow-400">
            {restaurant.priceLevel}
          </div>
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3">
            <div className="text-yellow-400 text-xs font-bold">🎯 SELECTED RESTAURANT</div>
          </div>
        </div>

        {/* Mobile Basic Info */}
        <div className="p-4">
          <h2 className="text-xl font-bold text-white mb-2">{restaurant.name}</h2>
          
          <div className="flex items-center space-x-3 mb-3">
            <div className="flex items-center space-x-1">
              {renderStars(restaurant.rating)}
              <span className="text-sm text-green-300 ml-1 font-medium">
                {restaurant.rating} ({restaurant.reviewCount})
              </span>
            </div>
          </div>

          <div className="space-y-2 mb-4">
            <div className="flex items-center text-gray-300">
              <MapPin className="h-4 w-4 mr-2 text-red-400" />
              <span className="text-sm">{restaurant.address}</span>
            </div>
            <div className="text-sm text-gray-300">
              <span className="font-medium text-white">{restaurant.cuisine}</span> • 
              <span className="ml-1 capitalize text-yellow-300">{restaurant.mood}</span>
            </div>
          </div>

          <p className="text-gray-300 mb-4 text-sm leading-relaxed">{restaurant.description}</p>

          {/* Mobile Action Buttons */}
          <div className="space-y-3">
            <button
              onClick={onViewFull}
              className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white py-3 px-4 rounded-lg font-bold flex items-center justify-center space-x-2 transition-all active:scale-95 border-2 border-green-400"
            >
              <Eye className="h-5 w-5" />
              <span>SEE FULL DETAILS</span>
            </button>
            <button
              onClick={onSpinAgain}
              className="w-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white py-3 px-4 rounded-lg font-bold flex items-center justify-center space-x-2 transition-all active:scale-95 border-2 border-red-400"
            >
              <RotateCcw className="h-5 w-5" />
              <span>SPIN AGAIN</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Mobile Full card view
  return (
    <div className="bg-gradient-to-br from-black via-gray-900 to-black rounded-xl shadow-2xl overflow-hidden border-4 border-yellow-400">
      {/* Mobile Restaurant Image */}
      <div className="relative h-48">
        <img
          src={restaurant.image}
          alt={restaurant.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute top-3 right-3 bg-red-600 text-white px-3 py-2 rounded-full font-bold border-2 border-yellow-400">
          {restaurant.priceLevel}
        </div>
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-4">
          <h1 className="text-2xl font-bold text-white mb-2">{restaurant.name}</h1>
          <div className="flex items-center space-x-1">
            {renderStars(restaurant.rating)}
            <span className="text-green-300 ml-2 font-medium">
              {restaurant.rating} ({restaurant.reviewCount} reviews)
            </span>
          </div>
        </div>
      </div>

      <div className="p-4">
        {/* Mobile Restaurant Details */}
        <div className="space-y-6 mb-6">
          <div className="bg-gray-800/50 rounded-lg p-4 border border-green-500/30">
            <h2 className="text-lg font-bold text-white mb-3 flex items-center">
              📋 Details
            </h2>
            <div className="space-y-3">
              <div className="flex items-start text-gray-300">
                <MapPin className="h-4 w-4 mr-3 text-red-400 flex-shrink-0 mt-0.5" />
                <span className="text-sm">{restaurant.address}</span>
              </div>
              <div className="flex items-center text-gray-300">
                <Phone className="h-4 w-4 mr-3 text-green-400 flex-shrink-0" />
                <span className="text-sm">{restaurant.phoneNumber}</span>
              </div>
              <div className="text-sm space-y-1">
                <div className="text-white">🍽️ Cuisine: <span className="text-yellow-300">{restaurant.cuisine}</span></div>
                <div className="text-white">🎭 Mood: <span className="text-green-300 capitalize">{restaurant.mood}</span></div>
                <div className="text-white">✨ Vibe: <span className="text-red-300 capitalize">{restaurant.atmosphere}</span></div>
              </div>
            </div>
          </div>

          <div className="bg-gray-800/50 rounded-lg p-4 border border-red-500/30">
            <h2 className="text-lg font-bold text-white mb-3">💬 About</h2>
            <p className="text-gray-300 leading-relaxed text-sm">{restaurant.description}</p>
          </div>
        </div>

        {/* Mobile Reviews Section */}
        {restaurant.reviews && restaurant.reviews.length > 0 && (
          <div className="mb-6">
            <div className="bg-gray-800/50 rounded-lg p-4 border border-yellow-500/30">
              <h2 className="text-lg font-bold text-white mb-3">⭐ Reviews</h2>
              <div className="space-y-3">
                {restaurant.reviews.map((review, index) => (
                  <div key={index} className="bg-black/50 rounded-lg p-3 border border-gray-600">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <span className={`${sourceColors[review.source]} text-white px-2 py-1 rounded text-xs font-bold`}>
                          {review.source}
                        </span>
                        <div className="flex items-center space-x-1">
                          {renderStars(review.rating)}
                        </div>
                      </div>
                      <span className="text-xs text-gray-400">{review.date}</span>
                    </div>
                    <p className="text-gray-300 mb-2 text-sm italic">"{review.text}"</p>
                    <p className="text-xs text-green-400">— {review.author}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Mobile Action Buttons */}
        <div className="space-y-3">
          <button
            onClick={onSpinAgain}
            className="w-full bg-gradient-to-r from-red-600 via-red-700 to-red-600 hover:from-red-700 hover:via-red-800 hover:to-red-700 text-white py-4 px-6 rounded-xl font-bold text-lg flex items-center justify-center space-x-2 transition-all active:scale-95 border-2 border-yellow-400"
          >
            <RotateCcw className="h-5 w-5" />
            <span>SPIN AGAIN</span>
          </button>
          
          <div className="grid grid-cols-2 gap-3">
            <button className="bg-green-600 hover:bg-green-700 text-white py-3 px-4 rounded-lg font-bold flex items-center justify-center space-x-2 transition-all active:scale-95 border border-green-400">
              <ExternalLink className="h-4 w-4" />
              <span>DIRECTIONS</span>
            </button>
            
            <button className="bg-blue-600 hover:bg-blue-700 text-white py-3 px-4 rounded-lg font-bold flex items-center justify-center space-x-2 transition-all active:scale-95 border border-blue-400">
              <Phone className="h-4 w-4" />
              <span>CALL</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}