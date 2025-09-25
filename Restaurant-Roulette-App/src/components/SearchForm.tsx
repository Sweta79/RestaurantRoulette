import React, { useState } from 'react';
import { MapPin, Sparkles, Search } from 'lucide-react';

interface SearchFormProps {
  onSearch: (location: string, mood: string) => void;
  isLoading: boolean;
}

const moodSuggestions = [
  { label: 'Spicy & Exciting', value: 'spicy and exciting', description: 'Hot, bold flavors with energetic atmosphere' },
  { label: 'Romantic & Cozy', value: 'romantic and cozy', description: 'Intimate settings perfect for dates' },
  { label: 'Casual & Fun', value: 'casual and fun', description: 'Relaxed atmosphere for friends and family' },
  { label: 'Upscale & Elegant', value: 'upscale and elegant', description: 'Fine dining with sophisticated ambiance' },
];

const locationSuggestions = [
  'New York City, NY',
  'Somerset, NJ',
  'Los Angeles, CA',
  'Chicago, IL',
  'Miami, FL',
  'San Francisco, CA',
];

export function SearchForm({ onSearch, isLoading }: SearchFormProps) {
  const [location, setLocation] = useState('');
  const [mood, setMood] = useState('');
  const [selectedMood, setSelectedMood] = useState<string>('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (location.trim() && mood.trim()) {
      onSearch(location.trim(), mood.trim());
    }
  };

  const handleMoodSelect = (moodValue: string) => {
    setMood(moodValue);
    setSelectedMood(moodValue);
  };

  const handleLocationSelect = (locationValue: string) => {
    setLocation(locationValue);
  };

  return (
    <div className="w-full">
      <form onSubmit={handleSubmit} className="bg-black/80 backdrop-blur-sm rounded-2xl shadow-2xl p-6 space-y-5 border-2 border-green-500/30">
        <div className="text-center mb-4">
          <h2 className="text-xl font-bold text-white mb-2">Find Your Perfect Restaurant</h2>
          <p className="text-green-200 text-sm">Enter your location and dining mood!</p>
        </div>

        {/* Mobile Location Input */}
        <div className="space-y-3">
          <label className="flex items-center text-sm font-bold text-white">
            <MapPin className="h-4 w-4 mr-2 text-green-400" />
            📍 Where's the action?
          </label>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Enter city, area, or address..."
            className="w-full px-4 py-3 bg-gray-900/80 border-2 border-green-500/50 rounded-lg focus:ring-2 focus:ring-green-400 focus:border-green-400 transition-all text-white placeholder-gray-400"
            required
          />
          
          {/* Mobile Location Suggestions */}
          <div className="grid grid-cols-2 gap-2">
            {locationSuggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => handleLocationSelect(suggestion)}
                className="px-3 py-2 text-xs bg-red-600/80 hover:bg-red-500 text-white rounded-lg transition-colors font-medium border border-red-500/50"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>

        {/* Mobile Mood Selection */}
        <div className="space-y-3">
          <label className="flex items-center text-sm font-bold text-white">
            <Sparkles className="h-4 w-4 mr-2 text-red-400" />
            🎲 What's your vibe?
          </label>
          
          {/* Mobile Mood Cards */}
          <div className="space-y-2">
            {moodSuggestions.map((moodOption) => (
              <button
                key={moodOption.value}
                type="button"
                onClick={() => handleMoodSelect(moodOption.value)}
                className={`w-full p-3 text-left rounded-lg border-2 transition-all ${
                  selectedMood === moodOption.value
                    ? 'border-yellow-400 bg-yellow-500/20 shadow-lg'
                    : 'border-gray-600 bg-gray-800/50 hover:border-yellow-500/50'
                }`}
              >
                <div className="font-bold text-white text-sm">{moodOption.label}</div>
                <div className="text-xs text-gray-300 mt-1">{moodOption.description}</div>
              </button>
            ))}
          </div>

          {/* Custom Mood Input */}
          <div className="mt-3">
            <input
              type="text"
              value={mood}
              onChange={(e) => setMood(e.target.value)}
              placeholder="Or create your own mood..."
              className="w-full px-4 py-3 bg-gray-900/80 border-2 border-red-500/50 rounded-lg focus:ring-2 focus:ring-red-400 focus:border-red-400 transition-all text-white placeholder-gray-400"
            />
          </div>
        </div>

        {/* Mobile Submit Button */}
        <button
          type="submit"
          disabled={isLoading || !location.trim() || !mood.trim()}
          className="w-full bg-gradient-to-r from-green-600 via-green-700 to-green-600 hover:from-green-700 hover:via-green-800 hover:to-green-700 disabled:from-gray-600 disabled:to-gray-700 text-white py-4 px-6 rounded-xl font-bold text-lg flex items-center justify-center space-x-3 transition-all transform active:scale-95 disabled:scale-100 shadow-2xl border-2 border-yellow-400"
        >
          {isLoading ? (
            <>
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
              <span>🔍 FINDING RESTAURANTS...</span>
            </>
          ) : (
            <>
              <Search className="h-6 w-6" />
              <span>SPIN ROULETTE!</span>
            </>
          )}
        </button>

        {/* Mobile Example Text */}
        <div className="text-center bg-gray-800/50 rounded-lg p-3 border border-gray-600">
          <p className="text-xs text-gray-400">
            💡 Try: "Somerset, NJ" + "romantic and cozy"
          </p>
          <p className="text-xs text-green-400 mt-1">
            Let luck decide where you dine tonight! 🍀
          </p>
        </div>
      </form>
    </div>
  );
}