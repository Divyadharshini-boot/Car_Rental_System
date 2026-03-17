import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const VehicleCard = ({ vehicle }) => {
  const { user } = useAuth();
  
  const statusColor = {
    AVAILABLE: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/30',
    RENTED: 'text-amber-400 bg-amber-400/10 border-amber-400/30',
    MAINTENANCE: 'text-red-400 bg-red-400/10 border-red-400/30',
  };

  return (
    <div className="bg-white rounded-2xl overflow-hidden card-hover group shadow-lg border border-gray-100">
      {/* Image */}
      <div className="relative h-60 overflow-hidden bg-gray-50">
        <img
          src={vehicle.imageUrl || 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=600'}
          alt={`${vehicle.brand} ${vehicle.model}`}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
        <div className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-bold shadow-sm ${statusColor[vehicle.vehicleStatus] || statusColor.AVAILABLE}`}>
          {vehicle.vehicleStatus}
        </div>
        <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-sm px-3 py-1.5 text-gray-900 font-bold rounded-lg shadow-sm">
          <span className="text-xl">₹{vehicle.pricePerDay}</span>
          <span className="text-xs text-gray-600">/day</span>
        </div>
      </div>

      {/* Content */}
      <div className="p-5">
        <h3 className="text-xl font-bold text-gray-900 mb-1">{vehicle.brand} {vehicle.model}</h3>
        <p className="text-sm text-gray-500 mb-4 font-medium">{vehicle.year} Model</p>

        {/* Specs */}
        <div className="flex gap-2 mb-6">
          <SpecBadge icon="📍" label={vehicle.locationBranch || vehicle.city || 'Location'} />
          <SpecBadge icon="👥" label={`${vehicle.seatCapacity} Seats`} />
          <SpecBadge icon="📅" label={`${vehicle.year}`} />
        </div>

        {/* Action */}
        <div className="flex space-x-3 mt-auto">
          <Link to={`/cars/${vehicle.vehicleId}`}
            className="flex-1 text-center py-2.5 rounded-xl text-sm font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 transition-all duration-300">
            Details
          </Link>
          {vehicle.vehicleStatus === 'AVAILABLE' && (
            <Link 
              to={user ? `/booking/${vehicle.vehicleId}` : '/login'}
              state={!user ? { returnTo: `/booking/${vehicle.vehicleId}` } : undefined}
              className="flex-1 text-center py-2.5 rounded-xl text-sm font-bold text-white bg-primary-400 hover:bg-primary-500 shadow-md shadow-primary-500/30 transition-all duration-300">
              Book Now
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

const SpecBadge = ({ icon, label }) => (
  <div title={label} className="flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg bg-gray-50 border border-gray-100 text-[10px] sm:text-xs font-bold text-gray-700 flex-1 whitespace-nowrap overflow-hidden">
    <span>{icon}</span>
    <span className="truncate">{label}</span>
  </div>
);

export default VehicleCard;
