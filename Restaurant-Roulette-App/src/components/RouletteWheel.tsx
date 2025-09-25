import React, { useState, useRef, useEffect } from 'react';
import { RotateCcw, Play, Zap, UtensilsCrossed } from 'lucide-react';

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

interface RouletteWheelProps {
  restaurants: Restaurant[];
  onResult: (restaurant: Restaurant) => void;
}

export function RouletteWheel({ restaurants, onResult }: RouletteWheelProps) {
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const wheelRef = useRef<HTMLDivElement>(null);

  // Traditional roulette numbers (European style with 0-36)
  const rouletteNumbers = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
  
  const getRouletteColor = (num: number) => {
    if (num === 0) return '#16A34A'; // Green for 0
    const redNumbers = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];
    return redNumbers.includes(num) ? '#DC2626' : '#000000';
  };

  const segmentAngle = 360 / restaurants.length;

  const spinWheel = () => {
    if (isSpinning || restaurants.length === 0) return;
    
    setIsSpinning(true);
    setSelectedIndex(null);
    
    // Generate random spin: 3-6 full rotations + random final position
    const minSpins = 3;
    const maxSpins = 6;
    const spins = Math.random() * (maxSpins - minSpins) + minSpins;
    const finalAngle = Math.random() * 360;
    const totalRotation = rotation + (spins * 360) + finalAngle;
    
    setRotation(totalRotation);
    
    // Calculate which restaurant was selected
    setTimeout(() => {
      const normalizedAngle = (360 - (totalRotation % 360)) % 360;
      const selectedSegment = Math.floor(normalizedAngle / segmentAngle);
      const finalIndex = selectedSegment % restaurants.length;
      
      setSelectedIndex(finalIndex);
      setIsSpinning(false);
      onResult(restaurants[finalIndex]);
    }, 4000);
  };

  const resetWheel = () => {
    setRotation(0);
    setSelectedIndex(null);
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="relative flex flex-col items-center space-y-6">
        {/* Roulette Wheel */}
        <div className="relative">
          {/* Outer gold rim */}
          <div className="w-80 h-80 rounded-full bg-gradient-to-br from-yellow-300 via-yellow-500 to-yellow-600 p-2 shadow-2xl">
            {/* Inner rim with numbers */}
            <div className="w-full h-full rounded-full bg-gradient-to-br from-yellow-400 to-yellow-600 relative">
              {/* Numbers around the edge */}
              {restaurants.map((_, index) => {
                const angle = (index * segmentAngle) - 90; // -90 to start at top
                const radius = 136; // Distance from center
                const x = Math.cos((angle * Math.PI) / 180) * radius;
                const y = Math.sin((angle * Math.PI) / 180) * radius;
                const rouletteNum = rouletteNumbers[index % rouletteNumbers.length];
                
                return (
                  <div
                    key={`number-${index}`}
                    className="absolute w-8 h-8 flex items-center justify-center"
                    style={{
                      left: `calc(50% + ${x}px - 16px)`,
                      top: `calc(50% + ${y}px - 16px)`,
                    }}
                  >
                    <div className="w-7 h-7 bg-white rounded-sm flex items-center justify-center border border-yellow-600 shadow-sm">
                      <span className="text-xs font-bold text-black">{rouletteNum}</span>
                    </div>
                  </div>
                );
              })}
              
              {/* Inner wheel */}
              <div className="absolute top-4 left-4 right-4 bottom-4">
                <div
                  ref={wheelRef}
                  className="w-full h-full rounded-full overflow-hidden shadow-inner relative"
                  style={{
                    transform: `rotate(${rotation}deg)`,
                    transition: isSpinning ? 'transform 4s cubic-bezier(0.25, 0.1, 0.25, 1)' : 'none',
                  }}
                >
                  {/* Restaurant Segments */}
                  {restaurants.map((restaurant, index) => {
                    const startAngle = index * segmentAngle;
                    const rouletteNum = rouletteNumbers[index % rouletteNumbers.length];
                    const color = getRouletteColor(rouletteNum);
                    
                    return (
                      <div
                        key={restaurant.id}
                        className="absolute w-full h-full"
                        style={{
                          background: `conic-gradient(from ${startAngle}deg, ${color} ${segmentAngle}deg, transparent ${segmentAngle}deg)`,
                          clipPath: `polygon(50% 50%, ${
                            50 + 50 * Math.cos((startAngle * Math.PI) / 180)
                          }% ${
                            50 + 50 * Math.sin((startAngle * Math.PI) / 180)
                          }%, ${
                            50 + 50 * Math.cos(((startAngle + segmentAngle) * Math.PI) / 180)
                          }% ${
                            50 + 50 * Math.sin(((startAngle + segmentAngle) * Math.PI) / 180)
                          }%)`,
                        }}
                      >
                        {/* Restaurant Name */}
                        <div
                          className="absolute text-white font-bold text-xs"
                          style={{
                            top: '30%',
                            left: '65%',
                            transform: `rotate(${startAngle + segmentAngle / 2 - 90}deg)`,
                            transformOrigin: 'center',
                            textShadow: '1px 1px 2px rgba(0,0,0,0.9)',
                            whiteSpace: 'nowrap',
                            maxWidth: '60px',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {restaurant.name.length > 10 ? restaurant.name.substring(0, 10) + '...' : restaurant.name}
                        </div>
                      </div>
                    );
                  })}

                  {/* Center green circle with icon */}
                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-16 h-16 bg-green-600 rounded-full shadow-xl flex items-center justify-center border-2 border-green-400">
                    <UtensilsCrossed className="h-8 w-8 text-white" />
                  </div>
                </div>
              </div>
              
              {/* Pointer/Ball */}
              <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1 w-0 h-0 border-l-3 border-r-3 border-b-6 border-transparent border-b-white shadow-lg z-20"></div>
            </div>
          </div>
        </div>

        {/* Spin Button */}
        <button
          onClick={spinWheel}
          disabled={isSpinning}
          className="bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-white px-6 py-3 rounded-lg font-bold text-lg shadow-xl transition-all transform hover:scale-105 active:scale-95 disabled:scale-100 border-2 border-green-400 flex items-center space-x-2"
        >
          {isSpinning ? (
            <>
              <RotateCcw className="h-5 w-5 animate-spin" />
              <span>Spinning...</span>
            </>
          ) : (
            <>
              <Play className="h-5 w-5" />
              <span>Spin the Roulette!</span>
            </>
          )}
        </button>

        {/* Instructions */}
        <div className="text-center text-white">
          <p className="text-sm">Click to spin and discover a random restaurant view!</p>
        </div>

        {/* Restaurant List */}
        <div className="w-full bg-black/60 backdrop-blur-sm rounded-lg p-4 border border-green-500/30">
          <h3 className="text-base font-bold text-white mb-3 flex items-center">
            🎯 Roulette Table:
            <span className="ml-2 text-green-400">{restaurants.length} Options</span>
          </h3>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {restaurants.map((restaurant, index) => {
              const rouletteNum = rouletteNumbers[index % rouletteNumbers.length];
              const rouletteColor = getRouletteColor(rouletteNum);
              
              return (
                <div
                  key={restaurant.id}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    selectedIndex === index
                      ? 'border-yellow-400 bg-yellow-500/20 shadow-lg'
                      : 'border-gray-600 bg-gray-800/50'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center space-x-2">
                      <div
                        className="w-6 h-6 rounded-sm flex items-center justify-center border border-gray-300 text-xs font-bold"
                        style={{ 
                          backgroundColor: rouletteColor,
                          color: rouletteColor === '#000000' ? 'white' : rouletteColor === '#16A34A' ? 'white' : 'white'
                        }}
                      >
                        {rouletteNum}
                      </div>
                    </div>
                    <div className="flex-grow min-w-0">
                      <h4 className="font-semibold text-white text-sm truncate">{restaurant.name}</h4>
                      <p className="text-gray-400 text-xs">{restaurant.cuisine} • {restaurant.priceLevel}</p>
                    </div>
                    {selectedIndex === index && (
                      <div className="text-yellow-400 font-bold text-sm flex-shrink-0">WINNER!</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}