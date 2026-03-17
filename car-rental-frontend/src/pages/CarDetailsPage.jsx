import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { vehicleService } from '../services/apiService';
import { useAuth } from '../context/AuthContext';

const CarDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    vehicleService.getById(id)
      .then(res => setVehicle(res.data))
      .catch(() => navigate('/cars'))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-dark-900">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500" />
      </div>
    );
  }

  if (!vehicle) return null;

  const specs = [
    { label: 'Brand', value: vehicle.brand, icon: '🏷️' },
    { label: 'Model', value: vehicle.model, icon: '🚗' },
    { label: 'Year', value: vehicle.year, icon: '📅' },
    { label: 'City', value: vehicle.city || 'Chennai', icon: '📍' },
    { label: 'Seats', value: vehicle.seatCapacity, icon: '👥' },
    { label: 'Condition', value: vehicle.vehicleCondition || 'Good', icon: '✅' },
  ];

  return (
    <div className="min-h-screen bg-dark-900 pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="flex items-center space-x-2 text-sm text-dark-400 mb-8">
          <Link to="/cars" className="hover:text-primary-400 transition-colors">Cars</Link>
          <span>/</span>
          <span className="text-white">{vehicle.brand} {vehicle.model}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Image Section */}
          <div className="rounded-2xl overflow-hidden flex items-center justify-center shadow-2xl bg-black/20">
            <img
              src={vehicle.imageUrl || 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=800'}
              alt={`${vehicle.brand} ${vehicle.model}`}
              className="w-full h-auto aspect-[4/3] object-cover"
            />
          </div>

          {/* Details Section */}
          <div>
            <div className="glass rounded-2xl p-8">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h1 className="text-3xl font-bold text-white mb-1">{vehicle.brand} {vehicle.model}</h1>
                  <p className="text-dark-400">{vehicle.year} Model</p>
                </div>
                <span className={`px-3 py-1.5 rounded-full text-sm font-semibold ${
                  vehicle.vehicleStatus === 'AVAILABLE' 
                    ? 'text-emerald-400 bg-emerald-400/10 border border-emerald-400/30'
                    : vehicle.vehicleStatus === 'RENTED'
                    ? 'text-amber-400 bg-amber-400/10 border border-amber-400/30'
                    : 'text-red-400 bg-red-400/10 border border-red-400/30'
                }`}>
                  {vehicle.vehicleStatus}
                </span>
              </div>

              {/* Price */}
              <div className="glass-light rounded-xl p-4 mb-6">
                <div className="flex items-baseline space-x-2">
                  <span className="text-4xl font-bold text-gradient">₹{vehicle.pricePerDay}</span>
                  <span className="text-dark-400">/day</span>
                </div>
                <div className="flex flex-wrap gap-4 mt-3 text-sm text-dark-400">
                  <span>📅 Weekly: <span className="text-primary-400 font-semibold">
                    Use code WEEKLY10</span> (10% off)
                  </span>
                  <span>📅 Monthly: <span className="text-primary-400 font-semibold">
                    Use code MONTHLY25</span> (25% off)
                  </span>
                </div>
              </div>

              {/* Description */}
              {vehicle.description && (
                <p className="text-dark-300 mb-6 leading-relaxed">{vehicle.description}</p>
              )}

              {/* Specs Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-8">
                {specs.map(spec => (
                  <div key={spec.label} className="glass-light rounded-xl p-3 text-center">
                    <div className="text-lg mb-1">{spec.icon}</div>
                    <div className="text-xs text-dark-400">{spec.label}</div>
                    <div className="text-sm font-semibold text-white">{spec.value}</div>
                  </div>
                ))}
              </div>

              {/* Extras Info */}
              <div className="glass-light rounded-xl p-4 mb-6">
                <h3 className="text-sm font-semibold text-white mb-3">Available Add-ons</h3>
                <div className="grid grid-cols-3 gap-3">
                  <div className="text-center">
                    <div className="text-lg">🛡️</div>
                    <div className="text-xs text-dark-400">Insurance</div>
                    <div className="text-sm font-semibold text-emerald-400">₹300/day</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg">📍</div>
                    <div className="text-xs text-dark-400">GPS</div>
                    <div className="text-sm font-semibold text-emerald-400">₹200/day</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg">👶</div>
                    <div className="text-xs text-dark-400">Child Seat</div>
                    <div className="text-sm font-semibold text-emerald-400">₹150/day</div>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3">
                {vehicle.vehicleStatus === 'AVAILABLE' ? (
                  <Link 
                    to={user ? `/booking/${vehicle.vehicleId}` : '/login'} 
                    state={!user ? { returnTo: `/booking/${vehicle.vehicleId}` } : undefined}
                    className="flex-1 btn-primary text-center text-lg">
                    Book Now
                  </Link>
                ) : (
                  <button disabled className="flex-1 px-6 py-3 rounded-xl font-semibold text-dark-400 bg-dark-700 cursor-not-allowed">
                    Not Available
                  </button>
                )}
                <Link to="/cars"
                  className="px-6 py-3 rounded-xl font-semibold text-dark-300 border border-dark-600 hover:border-primary-500 hover:text-primary-400 transition-all">
                  ← Back
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CarDetailsPage;
