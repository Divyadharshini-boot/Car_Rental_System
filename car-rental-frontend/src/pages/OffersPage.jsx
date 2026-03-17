import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';

const OffersPage = () => {
  const { user } = useAuth();
  const [promoCodes, setPromoCodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copiedCode, setCopiedCode] = useState('');

  useEffect(() => {
    API.get('/promo-codes')
      .then(res => setPromoCodes(res.data.filter(p => p.active)))
      .catch(() => setPromoCodes([]))
      .finally(() => setLoading(false));
  }, []);

  const handleCopy = (code) => {
    navigator.clipboard.writeText(code).catch(() => {
      const el = document.createElement('textarea');
      el.value = code;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    });
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(''), 2500);
  };

  // Categorise codes
  const newUserCodes = promoCodes.filter(p =>
    p.code.includes('WELCOME') || p.code.includes('NEW') || p.description.toLowerCase().includes('first') || p.description.toLowerCase().includes('new user')
  );

  const weeklyCodes = promoCodes.filter(p =>
    p.code.includes('WEEK') || p.description.toLowerCase().includes('week')
  );

  const monthlyCodes = promoCodes.filter(p =>
    p.code.includes('MONTH') || p.code.includes('LONG') || p.description.toLowerCase().includes('month')
  );

  const otherCodes = promoCodes.filter(p =>
    !newUserCodes.includes(p) && !weeklyCodes.includes(p) && !monthlyCodes.includes(p)
  );

  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-16">
      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(24px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes shine {
          0%   { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
        @keyframes badgePop {
          0%   { transform: scale(0.7); opacity: 0; }
          60%  { transform: scale(1.1); }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes copyFlash {
          0%, 100% { transform: scale(1); }
          50%       { transform: scale(1.15); }
        }
        .offer-card {
          transition: all 0.35s cubic-bezier(.4,0,.2,1);
          animation: fadeUp 0.5s ease-out both;
        }
        .offer-card:hover {
          transform: translateY(-6px);
          box-shadow: 0 20px 50px rgba(0,0,0,0.10);
        }
        .promo-badge {
          animation: badgePop 0.4s ease-out both;
          letter-spacing: 2px;
        }
        .copy-btn {
          transition: all 0.25s ease;
        }
        .copy-btn:hover {
          transform: translateY(-1px);
          box-shadow: 0 6px 16px rgba(196,214,0,0.30);
        }
        .copy-btn.copied {
          animation: copyFlash 0.35s ease;
        }
        .shine-text {
          background: linear-gradient(90deg, #c4d600, #f0e040, #c4d600);
          background-size: 200% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: shine 2.5s linear infinite;
        }
        .section-wave {
          position: relative;
          overflow: hidden;
        }
        .section-wave::before {
          content: '';
          position: absolute;
          inset: 0;
          background: radial-gradient(ellipse at 30% 50%, rgba(196,214,0,0.07), transparent 70%),
                      radial-gradient(ellipse at 70% 20%, rgba(196,214,0,0.05), transparent 60%);
          pointer-events: none;
        }
      `}</style>

      {/* Hero Banner */}
      <section className="bg-gray-900 section-wave py-16 px-4 mb-12 relative">
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <span className="inline-block bg-[#c4d600]/15 text-[#c4d600] text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-widest mb-5 border border-[#c4d600]/25">
            🎉 Exclusive Deals
          </span>
          <h1 className="text-4xl sm:text-5xl font-black text-white mb-4 leading-tight">
            Offers &amp; <span className="shine-text">Promo Codes</span>
          </h1>
          <p className="text-gray-400 text-lg max-w-xl mx-auto font-medium mb-8">
            Save big on every ride. Copy a promo code, paste it at checkout and enjoy the discount instantly.
          </p>
          {!user && (
            <div className="inline-flex items-center gap-3 bg-white/5 border border-white/10 rounded-2xl px-6 py-3 backdrop-blur">
              <span className="text-2xl">👋</span>
              <span className="text-white/80 text-sm font-medium">
                <Link to="/register" className="text-[#c4d600] font-bold hover:underline">Create a free account</Link>
                {' '}to unlock exclusive new-user deals!
              </span>
            </div>
          )}
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {loading ? (
          <div className="flex justify-center py-24">
            <div className="animate-spin rounded-full h-14 w-14 border-t-4 border-[#c4d600]" />
          </div>
        ) : (
          <div className="space-y-16">

            {/* ===== NEW USER SECTION ===== */}
            {(newUserCodes.length > 0 || !user) && (
              <OfferSection
                icon="🎁"
                badge="New User"
                badgeColor="bg-emerald-100 text-emerald-700"
                title="Welcome Deals"
                subtitle="Just joined? These exclusive codes are waiting for you on your very first booking."
                gradient="from-emerald-50 to-white"
                borderColor="border-emerald-200"
                codes={newUserCodes.length > 0 ? newUserCodes : []}
                copiedCode={copiedCode}
                onCopy={handleCopy}
                today={today}
                emptyMsg="New user promo codes coming soon — register to be the first to know!"
              />
            )}

            {/* ===== WEEKLY RENTAL SECTION ===== */}
            <OfferSection
              icon="📅"
              badge="Weekly Deal"
              badgeColor="bg-blue-100 text-blue-700"
              title="Weekly Rental Offers"
              subtitle="Renting for 7 days or more? Apply these codes and save on your week-long adventure."
              gradient="from-blue-50 to-white"
              borderColor="border-blue-200"
              codes={weeklyCodes}
              copiedCode={copiedCode}
              onCopy={handleCopy}
              today={today}
              emptyMsg="Weekly deals are being prepared. Check back soon!"
            />

            {/* ===== MONTHLY RENTAL SECTION ===== */}
            <OfferSection
              icon="🗓️"
              badge="Monthly Deal"
              badgeColor="bg-purple-100 text-purple-700"
              title="Monthly Rental Offers"
              subtitle="Planning a long trip or need a car for the month? These codes give you the deepest discounts."
              gradient="from-purple-50 to-white"
              borderColor="border-purple-200"
              codes={monthlyCodes}
              copiedCode={copiedCode}
              onCopy={handleCopy}
              today={today}
              emptyMsg="Monthly deals are being prepared. Check back soon!"
            />

            {/* ===== OTHER OFFERS SECTION ===== */}
            {otherCodes.length > 0 && (
              <OfferSection
                icon="⚡"
                badge="Special Offer"
                badgeColor="bg-orange-100 text-orange-700"
                title="Other Deals"
                subtitle="Limited-time seasonal and special offers just for you."
                gradient="from-orange-50 to-white"
                borderColor="border-orange-200"
                codes={otherCodes}
                copiedCode={copiedCode}
                onCopy={handleCopy}
                today={today}
                emptyMsg=""
              />
            )}

            {/* CTA */}
            <div className="bg-gray-900 rounded-3xl p-10 text-center relative overflow-hidden">
              <div className="absolute inset-0 opacity-10"
                style={{ backgroundImage: 'radial-gradient(#c4d600 1.5px, transparent 1.5px)', backgroundSize: '28px 28px' }} />
              <div className="relative z-10">
                <p className="text-4xl mb-4">🚗</p>
                <h2 className="text-2xl sm:text-3xl font-black text-white mb-3">Ready to Hit the Road?</h2>
                <p className="text-gray-400 mb-7 font-medium max-w-md mx-auto">
                  Copy your promo code above and use it while booking your next ride to enjoy instant savings.
                </p>
                <Link
                  to="/cars"
                  className="inline-flex items-center gap-2 bg-[#c4d600] hover:bg-[#b3c400] text-gray-900 font-black px-8 py-3.5 rounded-xl text-base transition-all hover:shadow-xl hover:shadow-[#c4d600]/25 hover:-translate-y-0.5"
                >
                  Browse Cars Now →
                </Link>
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
};

/* ─── Reusable Section Component ─── */
const OfferSection = ({ icon, badge, badgeColor, title, subtitle, gradient, borderColor, codes, copiedCode, onCopy, today, emptyMsg }) => (
  <div>
    {/* Section Header */}
    <div className="flex items-center gap-4 mb-6">
      <div className="w-12 h-12 rounded-2xl bg-gray-100 flex items-center justify-center text-2xl shadow-sm flex-shrink-0">
        {icon}
      </div>
      <div>
        <span className={`inline-block text-xs font-bold px-3 py-1 rounded-full mb-1 ${badgeColor}`}>{badge}</span>
        <h2 className="text-2xl font-black text-gray-900 leading-tight">{title}</h2>
        <p className="text-gray-500 text-sm font-medium mt-0.5 max-w-lg">{subtitle}</p>
      </div>
    </div>

    {codes.length === 0 ? (
      <div className={`bg-gradient-to-r ${gradient} border ${borderColor} rounded-2xl p-8 text-center`}>
        <p className="text-gray-500 font-medium">{emptyMsg}</p>
      </div>
    ) : (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {codes.map((promo, i) => (
          <PromoCard
            key={promo.id}
            promo={promo}
            gradient={gradient}
            borderColor={borderColor}
            copiedCode={copiedCode}
            onCopy={onCopy}
            today={today}
            delay={i * 0.07}
          />
        ))}
      </div>
    )}
  </div>
);

/* ─── Individual Promo Card ─── */
const PromoCard = ({ promo, gradient, borderColor, copiedCode, onCopy, today, delay }) => {
  const isCopied = copiedCode === promo.code;
  const isExpiringSoon = promo.validTo && new Date(promo.validTo) <= new Date(Date.now() + 7 * 86400000);
  const usagePercent = promo.usageLimit > 0 ? Math.round((promo.usedCount / promo.usageLimit) * 100) : 0;

  return (
    <div
      className={`offer-card bg-gradient-to-br ${gradient} border-2 ${borderColor} rounded-2xl p-6 flex flex-col relative overflow-hidden`}
      style={{ animationDelay: `${delay}s` }}
    >
      {/* Expiring soon badge */}
      {isExpiringSoon && (
        <span className="absolute top-3 right-3 bg-red-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider promo-badge">
          Expiring Soon!
        </span>
      )}

      {/* Discount chip */}
      <div className="mb-4">
        <span className="inline-block bg-gray-900 text-[#c4d600] text-lg font-black px-4 py-1.5 rounded-xl tracking-wide">
          {promo.discountType === 'PERCENTAGE' ? `${promo.discountValue}% OFF` : `₹${promo.discountValue} OFF`}
        </span>
      </div>

      {/* Code */}
      <div className="flex items-center gap-2 mb-3">
        <span className="promo-badge bg-white border-2 border-dashed border-gray-300 text-gray-900 font-black text-sm px-4 py-2 rounded-xl tracking-[3px] flex-1 text-center">
          {promo.code}
        </span>
      </div>

      {/* Description */}
      <p className="text-gray-600 text-sm font-medium mb-3 leading-relaxed">{promo.description}</p>

      {/* Details */}
      <div className="text-xs text-gray-500 font-medium space-y-1 mb-4 flex-1">
        {promo.minBookingAmount > 0 && (
          <p>📋 Min. booking: <strong className="text-gray-700">₹{promo.minBookingAmount}</strong></p>
        )}
        {promo.maxDiscount && (
          <p>🎯 Max discount: <strong className="text-gray-700">₹{promo.maxDiscount}</strong></p>
        )}
        {promo.validTo && (
          <p>⏳ Valid till: <strong className={isExpiringSoon ? 'text-red-600' : 'text-gray-700'}>{promo.validTo}</strong></p>
        )}
        {promo.usageLimit > 0 && (
          <div className="mt-2">
            <div className="flex justify-between mb-1">
              <span>Uses remaining</span>
              <span className="font-bold text-gray-700">{promo.usageLimit - promo.usedCount} / {promo.usageLimit}</span>
            </div>
            <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#c4d600] to-[#a3b300] rounded-full transition-all"
                style={{ width: `${100 - usagePercent}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Copy button */}
      <button
        onClick={() => onCopy(promo.code)}
        className={`copy-btn w-full py-3 rounded-xl font-black text-sm transition-all flex items-center justify-center gap-2
          ${isCopied
            ? 'bg-emerald-500 text-white copied'
            : 'bg-gray-900 hover:bg-[#c4d600] text-white hover:text-gray-900'
          }`}
      >
        {isCopied ? (
          <><span>✅</span> Copied!</>
        ) : (
          <><span>📋</span> Copy Code</>
        )}
      </button>
    </div>
  );
};

export default OffersPage;
