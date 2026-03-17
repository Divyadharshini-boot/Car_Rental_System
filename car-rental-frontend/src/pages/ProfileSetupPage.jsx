import { useState, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { customerService } from '../services/apiService';
import loginBg from '../assets/login-bg.png';

const ProfileSetupPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // File upload states
  const [dlFront, setDlFront] = useState(null);
  const [dlBack, setDlBack] = useState(null);
  const [dragOver, setDragOver] = useState(null);

  const dlFrontRef = useRef(null);
  const dlBackRef = useRef(null);

  const handleFileChange = (e, setter) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => setter(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = (e, setter) => {
    e.preventDefault();
    setDragOver(null);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onloadend = () => setter(reader.result);
        reader.readAsDataURL(file);
      }
    }
  };

  const handleCompleteProfile = async () => {
    if (!dlFront || !dlBack) return;
    setLoading(true);
    try {
      // Send the dl vectors and mark profile Completed
      await customerService.updateProfile(user.userId, { 
        name: user.name,
        email: user.email,
        phone: user.phone,
        dob: user.dob,
        dlFront, 
        dlBack, 
        profileCompleted: true 
      });
      
      setSuccess(true);

      // give them 2 seconds to read "Profile Created Successfully!"
      setTimeout(() => {
        const returnTo = location.state?.returnTo;
        if (returnTo) {
          navigate(returnTo); // Go back to original booking requested
        } else {
          navigate('/dashboard');
        }
      }, 2000);

    } catch (err) {
      alert("Failed to complete profile. Try again.");
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 relative bg-[#050505]">
        <div className="absolute inset-0 bg-cover bg-center opacity-30" style={{ backgroundImage: `url(${loginBg})` }} />
        <div className="relative z-10 bg-white/10 backdrop-blur-xl border border-white/20 p-12 rounded-3xl shadow-2xl text-center max-w-lg w-full">
          <div className="w-24 h-24 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_0_40px_rgba(16,185,129,0.4)]">
            <span className="text-5xl text-white">✓</span>
          </div>
          <h2 className="text-3xl font-extrabold text-white mb-4">Profile Created Successfully!</h2>
          <p className="text-gray-300 font-medium">Redirecting you to complete your booking...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 text-white relative bg-[#050505] pt-24 pb-12">
      <div className="absolute inset-0 z-0 overflow-hidden">
        <div className="absolute inset-0 bg-black/60 z-10"></div>
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${loginBg})` }} />
      </div>

      <div className="relative z-20 w-full max-w-2xl mx-auto">
        <div className="bg-[#0a0a0a]/80 backdrop-blur-xl border border-gray-700/50 rounded-3xl p-8 lg:p-10 shadow-2xl">
          
          <div className="text-center mb-8">
            <div className="inline-block px-4 py-1.5 rounded-full bg-[#c4d600]/10 border border-[#c4d600]/30 text-[#c4d600] font-bold text-sm mb-4">Final Step</div>
            <h1 className="text-4xl font-extrabold text-white tracking-tight mb-3">
              Verify Your Identity
            </h1>
            <p className="text-gray-400 font-medium text-lg">
              Please upload your driving license to complete your profile
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-10">
            {/* Front Side */}
            <div>
              <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-3 flex items-center gap-2">
                <span>🔖</span> Front Side of License
              </label>
              {dlFront ? (
                <div className="relative w-full h-52 rounded-2xl overflow-hidden border-2 border-gray-700 bg-black/50 hover:border-gray-500 transition-colors">
                  <img src={dlFront} alt="DL Front" className="w-full h-full object-contain" />
                  <button onClick={() => setDlFront(null)}
                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-red-500/80 backdrop-blur-md text-white flex items-center justify-center hover:bg-red-500 transition-colors">
                    ✕
                  </button>
                </div>
              ) : (
                <div
                  className={`w-full h-52 border-2 border-dashed ${dragOver === 'front' ? 'border-[#c4d600] bg-[#c4d600]/5' : 'border-gray-700 bg-black/30'} rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:border-[#c4d600]/50 transition-all`}
                  onClick={() => dlFrontRef.current?.click()}
                  onDragOver={(e) => { e.preventDefault(); setDragOver('front'); }}
                  onDragLeave={() => setDragOver(null)}
                  onDrop={(e) => handleDrop(e, setDlFront)}
                >
                  <span className="text-4xl mb-3 opacity-60">📄</span>
                  <p className="text-sm font-bold text-gray-300">Upload Front Side</p>
                  <p className="text-xs text-gray-500 mt-1">JPEG, PNG • Max 5MB</p>
                  <input ref={dlFrontRef} type="file" className="hidden" accept=".png,.jpeg,.jpg" onChange={(e) => handleFileChange(e, setDlFront)} />
                </div>
              )}
            </div>

            {/* Back Side */}
            <div>
              <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-3 flex items-center gap-2">
                <span>🔖</span> Back Side of License
              </label>
              {dlBack ? (
                <div className="relative w-full h-52 rounded-2xl overflow-hidden border-2 border-gray-700 bg-black/50 hover:border-gray-500 transition-colors">
                  <img src={dlBack} alt="DL Back" className="w-full h-full object-contain" />
                  <button onClick={() => setDlBack(null)}
                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-red-500/80 backdrop-blur-md text-white flex items-center justify-center hover:bg-red-500 transition-colors">
                    ✕
                  </button>
                </div>
              ) : (
                <div
                  className={`w-full h-52 border-2 border-dashed ${dragOver === 'back' ? 'border-[#c4d600] bg-[#c4d600]/5' : 'border-gray-700 bg-black/30'} rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:border-[#c4d600]/50 transition-all`}
                  onClick={() => dlBackRef.current?.click()}
                  onDragOver={(e) => { e.preventDefault(); setDragOver('back'); }}
                  onDragLeave={() => setDragOver(null)}
                  onDrop={(e) => handleDrop(e, setDlBack)}
                >
                  <span className="text-4xl mb-3 opacity-60">📄</span>
                  <p className="text-sm font-bold text-gray-300">Upload Back Side</p>
                  <p className="text-xs text-gray-500 mt-1">JPEG, PNG • Max 5MB</p>
                  <input ref={dlBackRef} type="file" className="hidden" accept=".png,.jpeg,.jpg" onChange={(e) => handleFileChange(e, setDlBack)} />
                </div>
              )}
            </div>
          </div>

          <button 
            onClick={handleCompleteProfile}
            disabled={!dlFront || !dlBack || loading}
            className="w-full bg-[#c4d600] hover:bg-[#d4e600] text-black font-extrabold py-5 rounded-2xl transition-all disabled:opacity-50 text-lg shadow-[0_4px_14px_0_rgba(196,214,0,0.39)] hover:shadow-[0_6px_20px_rgba(196,214,0,0.23)] active:scale-[0.98]">
            {loading ? 'Processing...' : 'Complete Profile'}
          </button>
          
        </div>
      </div>
    </div>
  );
};

export default ProfileSetupPage;
