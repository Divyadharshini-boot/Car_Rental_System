import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import VehicleCard from '../components/VehicleCard';
import { vehicleService } from '../services/apiService';

const CarListingPage = () => {
  const [searchParams] = useSearchParams();
  const [vehicles, setVehicles] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    brand: '',
    city: '',
    locationBranch: '',
    sortBy: 'priceAsc',
  });

  useEffect(() => {
    const pickupDate = searchParams.get('pickupDate');
    const dropDate = searchParams.get('dropDate');

    const fetchVehicles = async () => {
      try {
        let res;
        if (pickupDate && dropDate) {
          res = await vehicleService.getAvailable(pickupDate, dropDate);
        } else {
          res = await vehicleService.getAll();
        }
        setVehicles(res.data);
        setFiltered(res.data);
      } catch {
        setVehicles([]);
      } finally {
        setLoading(false);
      }
    };

    fetchVehicles();
  }, [searchParams]);

  useEffect(() => {
    let result = [...vehicles];

    if (filters.brand) {
      result = result.filter(v => v.brand.toLowerCase().includes(filters.brand.toLowerCase()));
    }
    if (filters.city) {
      result = result.filter(v => v.city === filters.city);
    }
    if (filters.locationBranch) {
      result = result.filter(v => v.locationBranch === filters.locationBranch);
    }

    switch (filters.sortBy) {
      case 'priceAsc':
        result.sort((a, b) => a.pricePerDay - b.pricePerDay);
        break;
      case 'priceDesc':
        result.sort((a, b) => b.pricePerDay - a.pricePerDay);
        break;
      case 'nameAsc':
        result.sort((a, b) => `${a.brand} ${a.model}`.localeCompare(`${b.brand} ${b.model}`));
        break;
      default:
        break;
    }

    setFiltered(result);
  }, [filters, vehicles]);

  const uniqueBrands = [...new Set(vehicles.map(v => v.brand).filter(Boolean))];
  const uniqueCities = [...new Set(vehicles.map(v => v.city).filter(Boolean))];
  
  // Available locations based on selected city, otherwise all
  const availableLocations = [...new Set(
    vehicles
      .filter(v => !filters.city || v.city === filters.city)
      .map(v => v.locationBranch)
      .filter(Boolean)
  )];

  const handleFilterChange = (key, value) => {
    setFilters(prev => {
      const newFilters = { ...prev, [key]: value };
      // reset locationBranch when city changes
      if (key === 'city') newFilters.locationBranch = '';
      return newFilters;
    });
  };

  const clearFilters = () => {
    setFilters({ brand: '', city: '', locationBranch: '', sortBy: 'priceAsc' });
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
            Browse Our <span className="text-primary-500">Fleet</span>
          </h1>
          <p className="text-gray-600 font-medium">
            {filtered.length} vehicles available
            {searchParams.get('pickupDate') && ` for ${searchParams.get('pickupDate')} to ${searchParams.get('dropDate')}`}
          </p>
        </div>

          <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters Sidebar */}
          <div className="lg:w-72 flex-shrink-0">
            <div className="bg-white border border-gray-100 shadow-sm rounded-2xl p-6 sticky top-24">
              <div className="flex justify-between items-center mb-6 border-b border-gray-100 pb-4">
                <h3 className="text-lg font-bold text-gray-900">Filters</h3>
                <button onClick={clearFilters} className="text-xs font-bold text-primary-500 hover:text-primary-600">
                  Clear all
                </button>
              </div>

              <div className="space-y-5">
                {/* Brand */}
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Brand</label>
                  <select value={filters.brand} onChange={(e) => handleFilterChange('brand', e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-gray-800 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 text-sm">
                    <option value="">All Brands</option>
                    {uniqueBrands.map(b => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>

                {/* City */}
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">City</label>
                  <select value={filters.city} onChange={(e) => handleFilterChange('city', e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-gray-800 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 text-sm">
                    <option value="">All Cities</option>
                    {uniqueCities.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                {/* Location Branch */}
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Location</label>
                  <select value={filters.locationBranch} onChange={(e) => handleFilterChange('locationBranch', e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-gray-800 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 text-sm">
                    <option value="">All Locations</option>
                    {availableLocations.map(loc => <option key={loc} value={loc}>{loc}</option>)}
                  </select>
                </div>

                {/* Sort */}
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Sort By</label>
                  <select value={filters.sortBy} onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-gray-800 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 text-sm">
                    <option value="priceAsc">Price: Low to High</option>
                    <option value="priceDesc">Price: High to Low</option>
                    <option value="nameAsc">Name: A to Z</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Car Grid */}
          <div className="flex-1">
            {loading ? (
              <div className="flex justify-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500" />
              </div>
            ) : filtered.length === 0 ? (
              <div className="bg-white border border-gray-100 shadow-sm rounded-2xl p-12 text-center">
                <div className="text-5xl mb-4">🚗</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">No vehicles found</h3>
                <p className="text-gray-500 font-medium">Try adjusting your filters or dates</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {filtered.map(vehicle => (
                  <VehicleCard key={vehicle.vehicleId} vehicle={vehicle} />
                ))}
              </div>
            )}
          </div>
        </div>
        {/* ─── Offers Banner ─── */}
        <div className="mt-12 bg-gray-900 rounded-3xl p-8 relative overflow-hidden">
          <div className="absolute inset-0 opacity-[0.07]"
            style={{ backgroundImage: 'radial-gradient(#c4d600 1.5px, transparent 1.5px)', backgroundSize: '24px 24px' }} />
          <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div>
              <span className="inline-block bg-[#c4d600]/15 text-[#c4d600] text-xs font-black px-3 py-1 rounded-full uppercase tracking-widest mb-2 border border-[#c4d600]/25">
                🎉 Promo Codes Available
              </span>
              <h3 className="text-white text-xl font-black mb-1">Save up to 30% on your booking!</h3>
              <p className="text-gray-400 text-sm font-medium">
                New user, weekly or monthly rental? We have exclusive promo codes for you.
              </p>
            </div>
            <div className="flex-shrink-0">
              <Link
                to="/offers"
                className="inline-flex items-center gap-2 bg-[#c4d600] hover:bg-[#b3c400] text-gray-900 font-black px-7 py-3.5 rounded-xl text-sm transition-all hover:shadow-xl hover:shadow-[#c4d600]/25 hover:-translate-y-0.5 whitespace-nowrap"
                id="carlisting-offers-btn"
              >
                🎁 View All Offers
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CarListingPage;
