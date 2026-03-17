import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const SearchBar = ({ className = '' }) => {
  const navigate = useNavigate();
  const [pickupDate, setPickupDate] = useState('');
  const [dropDate, setDropDate] = useState('');
  const [location, setLocation] = useState('');
  const [showLocationPicker, setShowLocationPicker] = useState(false);

  const topCities = [
    { name: 'Bengaluru', icon: '🏰' },
    { name: 'Hyderabad', icon: '🏛️' },
    { name: 'Chennai', icon: '🛕' },
    { name: 'Calicut', icon: '🌴' },
    { name: 'Mumbai', icon: '🏙️' },
    { name: 'Cochin', icon: '🏖️' },
    { name: 'Trivandrum', icon: '🏯' },
  ];
  
  const otherCities = [
    { name: 'Kannur', icon: '🏛️' },
    { name: 'Thalassery', icon: '🏰' },
    { name: 'Kottayam', icon: '⛪' },
  ];

  const cityLocations = {
    'Bengaluru': [
      { name: 'IndusGo Bangalore', icon: '🏢' },
      { name: 'Kempegowda International Airport', icon: '✈️' },
      { name: 'KSR Bengaluru City Railway Station', icon: '🚆' },
      { name: 'Bangलोर Cantonment Railway Station', icon: '🚉' }
    ],
    'Chennai': [
      { name: 'Chennai Central Railway Station', icon: '🚆' },
      { name: 'Chennai International Airport', icon: '✈️' }
    ]
  };

  const [selectedCity, setSelectedCity] = useState(null);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (pickupDate) {
      params.set('pickupDate', pickupDate);
      localStorage.setItem('booking_pickup', pickupDate);
    }
    if (dropDate) {
      params.set('dropDate', dropDate);
      localStorage.setItem('booking_drop', dropDate);
    }
    if (location) {
      localStorage.setItem('booking_location', location);
    }
    navigate(`/cars?${params.toString()}`);
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <div className={`bg-white rounded-xl shadow-2xl p-6 ${className}`}>
      <h3 className="text-xl sm:text-2xl font-semibold text-primary-500 text-center mb-6">
        Find the right car now !
      </h3>
      
      {/* Vehicle Type Icons - Mockup */}
      <div className="flex justify-center space-x-12 mb-6 border-b border-gray-200 pb-4">
        <button className="flex flex-col items-center opacity-100">
          <span className="text-3xl mb-1">🚗</span>
        </button>
      </div>

      <form onSubmit={handleSearch} className="space-y-4">
        {/* Toggle Return Location */}
        <div className="flex items-center space-x-3 mb-2">
          <label className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" value="" className="sr-only peer" />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-500"></div>
          </label>
          <span className="text-sm text-gray-500 font-medium">Return car to another location</span>
        </div>

        {/* Pickup Location */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <span className="text-gray-400">📍</span>
          </div>
          <button 
            type="button" 
            onClick={() => setShowLocationPicker(true)}
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 text-gray-800 bg-white focus:outline-none focus:border-primary-500 text-left transition-colors font-medium">
            {location || 'Choose pick up location'}
          </button>
        </div>

        {/* Date Grid */}
        <div className="grid grid-cols-2 gap-3">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <span className="text-gray-400 font-xs">Pickup</span>
            </div>
            <input
              type="date"
              value={pickupDate}
              onChange={(e) => setPickupDate(e.target.value)}
              min={today}
              className="w-full pl-16 pr-2 py-3 rounded-xl border border-gray-200 text-gray-800 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-colors text-sm"
              required
            />
          </div>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <span className="text-gray-400 font-xs">Return</span>
            </div>
            <input
              type="date"
              value={dropDate}
              onChange={(e) => setDropDate(e.target.value)}
              min={pickupDate || today}
              className="w-full pl-16 pr-2 py-3 rounded-xl border border-gray-200 text-gray-800 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-colors text-sm"
              required
            />
          </div>
        </div>

        {/* Submit Button */}
        <button type="submit"
          className="w-full bg-primary-400 hover:bg-primary-500 text-white font-bold py-3.5 rounded-xl transition-colors mt-2">
          Go
        </button>
      </form>

      {/* Location Modal */}
      {showLocationPicker && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-[#fbffdd] rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl animate-scale-in border border-[#e4ec99]">
            <div className="p-4 border-b border-[#e4ec99] flex justify-between items-center sticky top-0 bg-[#fbffdd]/95 backdrop-blur z-10">
              <h3 className="text-lg font-bold text-gray-900">Choose your pick location</h3>
              <button 
                type="button"
                onClick={() => setShowLocationPicker(false)}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-white border border-[#e4ec99] text-[#c4d600] text-lg font-bold hover:bg-[#c4d600] hover:text-white transition-colors">
                ✕
              </button>
            </div>
            
            <div className="p-6 bg-white">
              {!selectedCity ? (
                <>
                  <h4 className="text-sm font-bold text-gray-900 mb-4">Top Cities</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
                    {topCities.map(city => (
                      <button
                        key={city.name}
                        type="button"
                        onClick={() => setSelectedCity(city.name)}
                        className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all ${
                          selectedCity === city.name 
                            ? 'border-[#c4d600] bg-[#f4f7c5] shadow-sm' 
                            : 'border-gray-100 hover:border-[#c4d600] hover:bg-gray-50'
                        }`}
                      >
                        <span className="text-3xl mb-2">{city.icon}</span>
                        <span className="text-xs font-bold text-gray-700">{city.name}</span>
                      </button>
                    ))}
                  </div>

                  <h4 className="text-sm font-bold text-gray-900 mb-4">Other Cities</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                    {otherCities.map(city => (
                      <button
                        key={city.name}
                        type="button"
                        onClick={() => setSelectedCity(city.name)}
                        className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all ${
                          selectedCity === city.name 
                            ? 'border-[#c4d600] bg-[#f4f7c5] shadow-sm' 
                            : 'border-gray-100 hover:border-[#c4d600] hover:bg-gray-50'
                        }`}
                      >
                        <span className="text-3xl mb-2">{city.icon}</span>
                        <span className="text-xs font-bold text-gray-700">{city.name}</span>
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <div className="animate-fade-in">
                  <div className="flex items-center space-x-3 mb-6">
                    <button onClick={() => setSelectedCity(null)} className="text-gray-400 hover:text-gray-900 text-xl">
                      ←
                    </button>
                    <h4 className="text-sm font-bold text-gray-900">Our locations in {selectedCity}</h4>
                  </div>
                  <div className="space-y-3 mb-6">
                    {(cityLocations[selectedCity] || [{name: `${selectedCity} Central`, icon: '🏢'}]).map(loc => (
                      <button
                        key={loc.name}
                        type="button"
                        onClick={() => {
                          setLocation(`${loc.name}, ${selectedCity}`);
                        }}
                        className={`w-full flex items-center space-x-4 p-4 rounded-xl border transition-all ${
                          location === `${loc.name}, ${selectedCity}`
                            ? 'border-[#c4d600] bg-[#f4f7c5] shadow-sm text-gray-900' 
                            : 'border-gray-200 hover:border-[#c4d600] hover:bg-gray-50 text-gray-600'
                        }`}
                      >
                        <span className="text-xl opacity-70">{loc.icon}</span>
                        <span className="text-sm font-semibold">{loc.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="bg-[#f4f7c5] rounded-xl p-6 text-center shadow-inner mt-4 border border-[#e4ec99]">
                <button 
                  onClick={() => setShowLocationPicker(false)}
                  disabled={!location}
                  className="w-full bg-[#c4d600] hover:bg-[#b3c400] disabled:opacity-50 disabled:cursor-not-allowed text-gray-900 font-bold py-3 rounded-xl transition-colors">
                  Next
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchBar;
