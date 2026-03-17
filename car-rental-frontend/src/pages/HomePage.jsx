import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import VehicleCard from '../components/VehicleCard';
import { vehicleService } from '../services/apiService';

const HomePage = () => {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    vehicleService.getAll()
      .then(res => setVehicles(res.data.filter(v => v.vehicleStatus === 'AVAILABLE').slice(0, 6)))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden bg-gray-900 border-b-4 border-primary-400">
        {/* Background Image Setup */}
        <div 
          className="absolute inset-0 bg-center bg-cover bg-no-repeat"
          style={{ backgroundImage: "url('https://static.vecteezy.com/system/resources/thumbnails/053/733/179/small/every-detail-of-a-sleek-modern-car-captured-in-close-up-photo.jpg')" }}
        />
        {/* Dark overlay for text readability */}
        <div className="absolute inset-0 bg-black/50" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32 w-full">
          <div className="max-w-2xl">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-white leading-tight mb-6 animate-slide-up">
              Self Drive Car Rental In Chennai
            </h1>

            <p className="text-lg sm:text-xl text-gray-200 mb-10 animate-slide-up" style={{ animationDelay: '0.1s' }}>
              IndusGo offers the best self-drive car rentals in Chennai, with a range of vehicles
              and convenient doorstep delivery. Hire a self-drive rental car in Chennai today
              for flexible, affordable travel options tailored to your needs.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 animate-slide-up" style={{ animationDelay: '0.2s' }}>
              <Link to="/cars" className="bg-primary-400 hover:bg-primary-500 text-white px-8 py-4 rounded-xl font-bold text-lg transition-colors shadow-xl shadow-primary-500/20">
                Browse Cars
              </Link>
              <Link to="/register" className="bg-white/10 hover:bg-white/20 backdrop-blur text-white px-8 py-4 rounded-xl font-bold text-lg transition-colors border border-white/20">
                Create Account
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-white section-padding border-b border-gray-100">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <StatCard number="40K+" label="Happy Customers" icon="😊" />
            <StatCard number="1000+" label="Fleet of Cars" icon="🚗" />
            <StatCard number="4.6/5" label="Google Rating" icon="⭐" />
            <StatCard number="24/7" label="Support" icon="📞" />
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-gray-50 section-padding">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              How It <span className="text-primary-500 text-gradient">Works</span>
            </h2>
            <p className="text-gray-600 max-w-xl mx-auto font-medium">
              Rent a car in 3 simple steps. No hassle, no paperwork, just pure driving pleasure.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <StepCard step="01" title="Choose Your Car"
              description="Browse our premium fleet and pick the car that matches your style and needs."
              icon="🔍" />
            <StepCard step="02" title="Book & Reserve"
              description="Select your dates, add extras like GPS or insurance, and confirm your booking."
              icon="📅" />
            <StepCard step="03" title="Drive & Enjoy"
              description="Pick up your car and hit the road. Return it when you're done — that simple!"
              icon="🚗" />
          </div>
        </div>
      </section>

      {/* Featured Cars */}
      <section className="bg-white section-padding">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
                Featured <span className="text-primary-500">Cars</span>
              </h2>
              <p className="text-gray-500 font-medium">Our most popular picks for you</p>
            </div>
            <Link to="/cars" className="bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold py-2 px-6 rounded-lg text-sm hidden sm:inline-flex transition-colors">
              View All 
            </Link>
          </div>

          {loading ? (
            <div className="flex justify-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500" />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {vehicles.map(vehicle => (
                <VehicleCard key={vehicle.vehicleId} vehicle={vehicle} />
              ))}
            </div>
          )}

          <div className="text-center mt-8 sm:hidden">
            <Link to="/cars" className="bg-gray-100 text-gray-800 font-bold py-3 px-8 rounded-lg text-sm w-full block">View All Cars</Link>
          </div>
        </div>
      </section>

      {/* ───── Offers Banner ───── */}
      <section className="bg-gray-900 py-16 px-4 relative overflow-hidden">
        {/* subtle dot grid */}
        <div className="absolute inset-0 opacity-[0.06]"
          style={{ backgroundImage: 'radial-gradient(#c4d600 1.5px, transparent 1.5px)', backgroundSize: '26px 26px' }} />
        <div className="max-w-6xl mx-auto relative z-10">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-10">
            {/* Left text */}
            <div className="flex-1 text-center lg:text-left">
              <span className="inline-block bg-[#c4d600]/15 text-[#c4d600] text-xs font-black px-4 py-1.5 rounded-full uppercase tracking-widest mb-4 border border-[#c4d600]/25">
                🎉 Limited Time
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-white mb-3 leading-tight">
                Exclusive Offers &amp;<br />
                <span style={{
                  background: 'linear-gradient(90deg,#c4d600,#f0e040,#c4d600)',
                  backgroundSize: '200% auto',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  animation: 'shine 2.5s linear infinite'
                }}>
                  Promo Codes
                </span>
              </h2>
              <p className="text-gray-400 text-base font-medium max-w-lg mx-auto lg:mx-0 mb-6">
                New user? Renting for a week or a whole month? We have special promo codes for every occasion — save up to <strong className="text-[#c4d600]">30%</strong> on your next booking!
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
                <Link
                  to="/offers"
                  className="inline-flex items-center justify-center gap-2 bg-[#c4d600] hover:bg-[#b3c400] text-gray-900 font-black px-8 py-3.5 rounded-xl text-base transition-all hover:shadow-xl hover:shadow-[#c4d600]/25 hover:-translate-y-0.5"
                  id="home-view-offers-btn"
                >
                  View All Offers →
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white font-bold px-6 py-3.5 rounded-xl text-base border border-white/15 transition-all"
                >
                  🎁 New User Benefits
                </Link>
              </div>
            </div>

            {/* Right — promo pills preview */}
            <div className="flex-shrink-0 flex flex-col gap-3 w-full max-w-xs">
              {[
                { code: 'WELCOME20', label: '20% off — New User', color: 'from-emerald-500/20 to-emerald-600/10', badge: '🎁' },
                { code: 'WEEKLY10',  label: '10% off — Weekly Rental', color: 'from-blue-500/20 to-blue-600/10',   badge: '📅' },
                { code: 'MONTHLY25', label: '25% off — Monthly Rental', color: 'from-purple-500/20 to-purple-600/10', badge: '🗓️' },
              ].map(item => (
                <div
                  key={item.code}
                  className={`bg-gradient-to-r ${item.color} border border-white/10 rounded-2xl p-4 flex items-center justify-between backdrop-blur`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{item.badge}</span>
                    <div>
                      <p className="text-white font-black text-sm tracking-wider">{item.code}</p>
                      <p className="text-gray-400 text-xs font-medium">{item.label}</p>
                    </div>
                  </div>
                  <Link
                    to="/offers"
                    className="text-[#c4d600] text-xs font-black bg-[#c4d600]/10 px-3 py-1.5 rounded-lg hover:bg-[#c4d600]/25 transition-colors whitespace-nowrap"
                  >
                    Get Code →
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
        <style>{`
          @keyframes shine {
            0%   { background-position: -200% center; }
            100% { background-position: 200% center; }
          }
        `}</style>
      </section>

      {/* Testimonials */}
      <section className="bg-gray-50 section-padding border-t border-gray-100">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              What Our Customers <span className="text-primary-500">Say</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <TestimonialCard
              text="My first experience with self-drive car rental was awesome. The car was in very good condition and well-maintained. Highly professional!"
              name="Priya Kumar"
              rating={5}
            />
            <TestimonialCard
              text="Great service! Pick up and drop of the car was very simple and smooth. Highly recommend it and will definitely rent again."
              name="Rahul Sharma"
              rating={5}
            />
            <TestimonialCard
              text="Really the best experience! I got a brand new car with great driving experience. The staff guided me from booking until ending my trip."
              name="Meera Reddy"
              rating={5}
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary-500 pt-20 pb-20 px-4 sm:px-6 relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(#000 2px, transparent 2px)', backgroundSize: '30px 30px' }}></div>
        
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <h2 className="text-3xl sm:text-5xl font-black text-white mb-6">
            Ready to Hit the Road?
          </h2>
          <p className="text-lg text-white/90 mb-10 font-medium max-w-2xl mx-auto">
            Join thousands of happy customers who chose IndusGo for their journey. Best rates guaranteed!
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/cars" className="bg-gray-900 hover:bg-black text-white px-8 py-3.5 rounded-xl font-bold text-lg transition-colors shadow-xl">
              Browse Cars
            </Link>
            <Link to="/register" className="bg-white hover:bg-gray-50 text-gray-900 px-8 py-3.5 rounded-xl font-bold text-lg transition-colors shadow-xl">
              Create Account
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

const StatCard = ({ number, label, icon }) => (
  <div className="bg-gray-50 border border-gray-100 rounded-2xl p-6 text-center card-hover shadow-sm">
    <div className="text-3xl mb-2">{icon}</div>
    <div className="text-2xl sm:text-3xl font-bold text-primary-500 mb-1">{number}</div>
    <div className="text-sm font-medium text-gray-600">{label}</div>
  </div>
);

const StepCard = ({ step, title, description, icon }) => (
  <div className="bg-white border border-gray-100 rounded-2xl p-8 text-center card-hover shadow-lg relative mt-4">
    <div className="absolute -top-5 left-1/2 transform -translate-x-1/2 w-10 h-10 rounded-full bg-primary-500 flex items-center justify-center text-sm font-bold text-white shadow-lg shadow-primary-500/30">
      {step}
    </div>
    <div className="text-4xl mb-4 mt-2">{icon}</div>
    <h3 className="text-lg font-bold text-gray-900 mb-2">{title}</h3>
    <p className="text-sm text-gray-500 font-medium">{description}</p>
  </div>
);

const TestimonialCard = ({ text, name, rating }) => (
  <div className="bg-white border border-gray-100 rounded-2xl p-6 card-hover shadow-md">
    <div className="flex mb-4">
      {[...Array(rating)].map((_, i) => (
        <span key={i} className="text-yellow-400 text-lg">★</span>
      ))}
    </div>
    <p className="text-sm text-gray-600 mb-6 leading-relaxed italic font-medium">"{text}"</p>
    <div className="flex items-center space-x-3 pt-4 border-t border-gray-100">
      <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-sm font-bold text-primary-600">
        {name.charAt(0)}
      </div>
      <span className="text-sm font-bold text-gray-900">{name}</span>
    </div>
  </div>
);

export default HomePage;
