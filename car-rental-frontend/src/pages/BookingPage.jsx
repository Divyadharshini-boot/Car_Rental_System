import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { vehicleService, bookingService, paymentService } from '../services/apiService';
import { useAuth } from '../context/AuthContext';

const BookingPage = () => {
  const { vehicleId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  
  // Date states
  const [pickupDate, setPickupDate] = useState('');
  const [dropDate, setDropDate] = useState('');
  
  // Location Branch
  const [selectedLocation, setSelectedLocation] = useState('');
  
  // Addons
  const [insurance, setInsurance] = useState(false);
  const [gps, setGps] = useState(false);
  const [childSeat, setChildSeat] = useState(false);

  // Payment method
  const [paymentMethod, setPaymentMethod] = useState('CREDIT_CARD');

  const [totalPrice, setTotalPrice] = useState(0);
  const [error, setError] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  
  // UPI Payment Modal
  const [showUPIModal, setShowUPIModal] = useState(false);
  const [upiId, setUpiId] = useState('');
  
  useEffect(() => {
    vehicleService.getById(vehicleId)
      .then(res => setVehicle(res.data))
      .catch(() => navigate('/cars'))
      .finally(() => setLoading(false));
  }, [vehicleId, navigate]);

  useEffect(() => {
    if (vehicle) {
      if (vehicle.city === 'Chennai') {
        setSelectedLocation('Chennai International Airport');
      } else if (vehicle.city === 'Coimbatore') {
        setSelectedLocation('Coimbatore International Airport');
      } else {
        setSelectedLocation(vehicle.city || 'Default Location');
      }
    }
  }, [vehicle]);

  const getBranches = () => {
    if (vehicle?.city === 'Chennai') return ['Chennai International Airport', 'T. Nagar, Chennai'];
    if (vehicle?.city === 'Coimbatore') return ['Coimbatore International Airport', 'Gandhipuram, Coimbatore'];
    return [vehicle?.city || 'Default Location'];
  };

  useEffect(() => {
    if (pickupDate && dropDate && vehicle) {
      bookingService.calculatePrice({
        vehicleId: vehicle.vehicleId,
        pickupDate: pickupDate,
        dropDate: dropDate,
        insurance,
        gps,
        childSeat,
      })
        .then(res => setTotalPrice(res.data.totalPrice))
        .catch(() => {});
    } else {
      setTotalPrice(0);
    }
  }, [pickupDate, dropDate, vehicle, insurance, gps, childSeat]);

  const getDays = () => {
    if (!pickupDate || !dropDate) return 0;
    const diff = new Date(dropDate) - new Date(pickupDate);
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  const finalPrice = totalPrice;

  const handleProceedClick = () => {
    if (!pickupDate || !dropDate) {
      setError('Please select both pickup and drop-off dates.');
      return;
    }
    if (paymentMethod === 'CREDIT_CARD' || paymentMethod === 'DEBIT_CARD') {
      setShowUPIModal(true);
    } else {
      handleBooking();
    }
  };

  const handleBooking = async () => {
    if (!pickupDate || !dropDate) {
      setError('Please select both pickup and drop-off dates.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const res = await bookingService.create({
        customerId: user.userId,
        vehicleId: parseInt(vehicleId),
        pickupDate: pickupDate,
        dropDate: dropDate,
        insurance,
        gps,
        childSeat,
        promoCode: null,
      });

      await paymentService.process({
        bookingId: res.data.bookingId,
        paymentMethod: paymentMethod,
      });
      
      setShowUPIModal(false);
      setShowSuccess(true);
      setTimeout(() => navigate('/dashboard', { state: { activeTab: 'bookings' } }), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Booking failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500" />
      </div>
    );
  }

  if (!vehicle) return null;

  const today = new Date().toISOString().split('T')[0];
  const days = getDays();

  if (showSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="bg-white rounded-3xl shadow-2xl p-12 text-center max-w-md w-full animate-fade-in relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-2 bg-emerald-500"></div>
          <div className="w-24 h-24 bg-emerald-100 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_0_40px_rgba(16,185,129,0.2)]">
            <span className="text-5xl">✓</span>
          </div>
          <h2 className="text-3xl font-extrabold text-gray-900 mb-4 tracking-tight">Paid Successfully!</h2>
          <p className="text-gray-500 font-medium mb-6">Your payment is successful and the vehicle is securely reserved.</p>
          <div className="inline-flex items-center justify-center p-3 px-6 bg-gray-100 rounded-full">
            <div className="w-4 h-4 rounded-full border-2 border-primary-500 border-t-transparent animate-spin mr-3"></div>
            <span className="text-sm font-bold text-gray-600">Redirecting to Dashboard...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-20">
      <div className="max-w-2xl mx-auto px-4 sm:px-6">
        
        {/* Header */}
        <div className="flex items-center space-x-4 mb-6">
          <button onClick={() => navigate(-1)} className="text-gray-500 hover:text-gray-900 font-bold">
            ← Back
          </button>
          <h1 className="text-2xl font-bold text-gray-900">Complete Booking</h1>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200 text-red-600 font-medium text-sm">
            ⚠️ {error}
          </div>
        )}

        {/* Vehicle Info */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex items-center gap-6">
            <img src={vehicle.imageUrl || 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=600'} alt={vehicle.model} 
              className="w-32 h-24 object-cover rounded-lg" />
            <div>
              <h2 className="text-xl font-bold text-gray-900">{vehicle.brand} {vehicle.model}</h2>
              <p className="text-sm text-gray-500 mt-1">{vehicle.year} • {vehicle.seatCapacity} Seater</p>
              <p className="text-primary-600 font-bold mt-2">₹{vehicle.pricePerDay}/day</p>
            </div>
          </div>
        </div>

        {/* 1. Dates & Location Selection */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Pickup Location & Dates</h3>
          
          <div className="mb-4">
            <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Location Branch</label>
            <select
              value={selectedLocation}
              onChange={e => setSelectedLocation(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-primary-500 bg-white"
            >
              {getBranches().map(branch => (
                <option key={branch} value={branch}>{branch}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Pickup Date</label>
              <input type="date" value={pickupDate} min={today}
                onChange={e => setPickupDate(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-primary-500" />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Return Date</label>
              <input type="date" value={dropDate} min={pickupDate || today}
                onChange={e => setDropDate(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-primary-500" />
            </div>
          </div>
        </div>

        {/* 2. Add-on Extras */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Add-on Extras</h3>
          <div className="space-y-3">
            <label className="flex items-center justify-between p-4 rounded-lg border border-gray-200 cursor-pointer hover:bg-gray-50">
              <div className="flex items-center gap-3">
                <input type="checkbox" checked={insurance} onChange={e => setInsurance(e.target.checked)}
                  className="w-5 h-5 accent-primary-500" />
                <span className="font-medium text-gray-900">Insurance</span>
              </div>
              <span className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded">₹5/day</span>
            </label>
            <label className="flex items-center justify-between p-4 rounded-lg border border-gray-200 cursor-pointer hover:bg-gray-50">
              <div className="flex items-center gap-3">
                <input type="checkbox" checked={gps} onChange={e => setGps(e.target.checked)}
                  className="w-5 h-5 accent-primary-500" />
                <span className="font-medium text-gray-900">GPS Navigation</span>
              </div>
              <span className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded">₹3/day</span>
            </label>
            <label className="flex items-center justify-between p-4 rounded-lg border border-gray-200 cursor-pointer hover:bg-gray-50">
              <div className="flex items-center gap-3">
                <input type="checkbox" checked={childSeat} onChange={e => setChildSeat(e.target.checked)}
                  className="w-5 h-5 accent-primary-500" />
                <span className="font-medium text-gray-900">Child Seat</span>
              </div>
              <span className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded">₹2/day</span>
            </label>
          </div>
        </div>

        {/* Price Details */}

        {/* 3. Total Bill (Price Details) */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Total Bill</h3>
          <div className="space-y-3 pb-4 border-b border-gray-200">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Base Fare {days > 0 ? `(${days} days)` : ''}</span>
              <span className="font-medium text-gray-900">₹{days > 0 ? (vehicle.pricePerDay * days) : 0}</span>
            </div>
            {insurance && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Insurance ({days} days)</span>
                <span className="font-medium text-gray-900">₹{5 * days}</span>
              </div>
            )}
            {gps && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">GPS ({days} days)</span>
                <span className="font-medium text-gray-900">₹{3 * days}</span>
              </div>
            )}
            {childSeat && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Child Seat ({days} days)</span>
                <span className="font-medium text-gray-900">₹{2 * days}</span>
              </div>
            )}
            {/* No discounts applied */}
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Refundable Deposit</span>
              <span className="font-medium text-gray-900">₹5,000</span>
            </div>
          </div>
          <div className="flex justify-between items-center pt-4">
            <span className="text-lg font-bold text-gray-900">Total Payable</span>
            <span className="text-2xl font-bold text-primary-600">₹{finalPrice.toLocaleString('en-IN')}</span>
          </div>
        </div>

        {/* 4. Payment Method */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Payment Method</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { value: 'CREDIT_CARD', label: 'Credit Card', icon: '💳' },
              { value: 'DEBIT_CARD', label: 'Debit Card', icon: '🏦' },
              { value: 'CASH', label: 'Cash', icon: '💵' },
            ].map(method => (
              <label key={method.value}
                className={`flex items-center gap-3 p-4 rounded-lg border-2 cursor-pointer transition-colors ${paymentMethod === method.value ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-gray-300'}`}>
                <input type="radio" name="paymentMethod" value={method.value}
                  checked={paymentMethod === method.value}
                  onChange={e => setPaymentMethod(e.target.value)}
                  className="w-4 h-4 accent-primary-500" />
                <span className="font-bold text-gray-900 text-sm flex items-center gap-2">
                  {method.icon} {method.label}
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* 5. Proceed to Pay Button */}
        <button 
          onClick={handleProceedClick}
          disabled={submitting || totalPrice === 0 || !pickupDate || !dropDate}
          className="w-full bg-primary-500 hover:bg-primary-600 text-gray-900 font-bold py-4 rounded-xl text-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
        >
          {submitting && paymentMethod === 'CASH' ? 'Processing...' : `Proceed to pay (₹${finalPrice.toLocaleString('en-IN')})`}
        </button>

      </div>

      {/* UPI Payment Modal */}
      {showUPIModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-[2rem] shadow-2xl p-8 max-w-md w-full relative">
            <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-20 h-20 bg-primary-500 rounded-full border-4 border-white flex items-center justify-center shadow-lg">
              <span className="text-3xl">📱</span>
            </div>
            
            <div className="text-center mt-6 mb-8">
              <h3 className="text-2xl font-black text-gray-900 mb-2">Complete Payment</h3>
              <p className="text-sm font-medium text-gray-500">Please enter your UPI ID to process the transaction securely.</p>
            </div>

            <div className="bg-gray-50 border border-gray-100 rounded-2xl p-5 mb-6 text-center">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Total Amount</p>
              <p className="text-4xl font-black text-gray-900">₹{finalPrice.toLocaleString('en-IN')}</p>
            </div>

            <div className="mb-8">
              <label className="block text-sm font-bold text-gray-700 mb-2">UPI ID</label>
              <div className="relative">
                <input 
                  type="text" 
                  value={upiId} 
                  onChange={e => setUpiId(e.target.value)} 
                  placeholder="username@bank" 
                  className="w-full pl-12 pr-4 py-4 rounded-xl border-2 border-gray-200 text-gray-900 font-bold focus:outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 transition-all placeholder:font-normal"
                />
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl opacity-50">🔒</span>
              </div>
              {error && <p className="text-red-500 text-xs font-bold mt-2 text-center">{error}</p>}
            </div>

            <div className="flex gap-4">
              <button 
                onClick={() => setShowUPIModal(false)} 
                disabled={submitting}
                className="flex-1 py-4 text-sm font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button 
                onClick={handleBooking} 
                disabled={submitting || !upiId.trim() || !upiId.includes('@')} 
                className="flex-1 py-4 text-sm font-black text-gray-900 bg-primary-500 hover:bg-primary-600 rounded-xl shadow-[0_8px_20px_rgba(196,214,0,0.3)] transition-all transform hover:-translate-y-1 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none flex justify-center items-center gap-2"
              >
                {submitting ? (
                  <>
                    <div className="w-4 h-4 rounded-full border-2 border-gray-900 border-t-transparent animate-spin"></div>
                    Processing
                  </>
                ) : (
                  <>Pay Now</>
                )}
              </button>
            </div>
            
            <p className="text-center text-[10px] text-gray-400 mt-6 font-medium uppercase tracking-widest flex items-center justify-center gap-1">
              <span>🛡️</span> Secured by 256-bit encryption
            </p>
          </div>
        </div>
      )}

    </div>
  );
};

export default BookingPage;
