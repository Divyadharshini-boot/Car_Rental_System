import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { bookingService, customerService } from '../services/apiService';
import dashboardBg from '../assets/dashboard-bg.png';

const UserDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState(location.state?.activeTab || 'profile');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [dragOver, setDragOver] = useState(null); // which zone is being dragged over

  // File upload states
  const [profilePic, setProfilePic] = useState(null);
  const [dlFront, setDlFront] = useState(null);
  const [dlBack, setDlBack] = useState(null);

  const profileInputRef = useRef(null);
  const dlFrontRef = useRef(null);
  const dlBackRef = useRef(null);

  const handleFileChange = (e, setter) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setter(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = (e, setter, zone) => {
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

  // Profile form state
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    dob: user?.dob || ''
  });

  const [isProfileCompleted, setIsProfileCompleted] = useState(false);

  useEffect(() => {
    if (user?.userId) {
      bookingService.getByCustomer(user.userId)
        .then(res => setBookings(res.data))
        .catch(() => { })
        .finally(() => setLoading(false));

      customerService.getById(user.userId)
        .then(res => {
          const fetchedUser = res.data;
          setProfileForm({
            name: fetchedUser.name || user?.name || '',
            email: fetchedUser.email || user?.email || '',
            phone: fetchedUser.phone || user?.phone || '',
            dob: fetchedUser.dob || user?.dob || ''
          });
          if (fetchedUser.profilePic) setProfilePic(fetchedUser.profilePic);
          if (fetchedUser.dlFront) setDlFront(fetchedUser.dlFront);
          if (fetchedUser.dlBack) setDlBack(fetchedUser.dlBack);
          setIsProfileCompleted(fetchedUser.profileCompleted || false);
        })
        .catch(() => {
          setProfileForm({
            name: user?.name || '',
            email: user?.email || '',
            phone: user?.phone || '',
            dob: user?.dob || ''
          });
        });
    }
  }, [user]);

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    setCancellingId(id);
    try {
      await bookingService.cancel(id);
      setBookings(prev => prev.map(b =>
        b.bookingId === id ? { ...b, bookingStatus: 'CANCELLED' } : b
      ));
    } catch {
      alert('Failed to cancel booking');
    } finally {
      setCancellingId(null);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleSave = async (isCompleting = false) => {
    try {
      const payload = { ...profileForm, profilePic, dlFront, dlBack };
      await customerService.updateProfile(user.userId, payload);
      setSaveSuccess(true);
      setIsEditing(false);
      if (isCompleting) setIsProfileCompleted(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      alert('Failed to save profile. Please try again.');
    }
  };

  const statusBadge = (status) => {
    const styles = {
      BOOKED: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/30',
      ACTIVE: 'text-orange-400 bg-orange-400/10 border-orange-400/30',
      COMPLETED: 'text-blue-400 bg-blue-400/10 border-blue-400/30',
      CANCELLED: 'text-red-400 bg-red-400/10 border-red-400/30',
    };
    return `px-2.5 py-1 rounded-full text-xs font-semibold border ${styles[status] || ''}`;
  };

  const sidebarItems = [
    { key: 'profile', icon: '👤', label: 'My Profile' },
    { key: 'bookings', icon: '⏱️', label: 'Bookings' },
  ];

  return (
    <>
      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeInLeft {
          from { opacity: 0; transform: translateX(-20px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes fadeInRight {
          from { opacity: 0; transform: translateX(20px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes scaleIn {
          from { opacity: 0; transform: scale(0.9); }
          to { opacity: 1; transform: scale(1); }
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulseGlow {
          0%, 100% { box-shadow: 0 0 20px rgba(196, 214, 0, 0.15); }
          50% { box-shadow: 0 0 40px rgba(196, 214, 0, 0.35); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }
        @keyframes ripple {
          to { transform: scale(4); opacity: 0; }
        }
        @keyframes checkPop {
          from { transform: scale(0) rotate(-45deg); opacity: 0; }
          60% { transform: scale(1.2) rotate(0deg); }
          to { transform: scale(1) rotate(0deg); opacity: 1; }
        }
        @keyframes borderDance {
          0% { background-position: 0% 50%; }
          100% { background-position: 200% 50%; }
        }
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        
        .dash-fade-up { animation: fadeInUp 0.5s ease-out both; }
        .dash-fade-up-1 { animation: fadeInUp 0.5s ease-out 0.1s both; }
        .dash-fade-up-2 { animation: fadeInUp 0.5s ease-out 0.2s both; }
        .dash-fade-up-3 { animation: fadeInUp 0.5s ease-out 0.3s both; }
        .dash-fade-up-4 { animation: fadeInUp 0.5s ease-out 0.4s both; }
        .dash-fade-up-5 { animation: fadeInUp 0.5s ease-out 0.5s both; }
        .dash-fade-left { animation: fadeInLeft 0.5s ease-out both; }
        .dash-fade-right { animation: fadeInRight 0.6s ease-out 0.2s both; }
        .dash-scale-in { animation: scaleIn 0.4s ease-out both; }

        .sidebar-card {
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .sidebar-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.12);
        }

        .sidebar-btn {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
          overflow: hidden;
        }
        .sidebar-btn::before {
          content: '';
          position: absolute;
          left: 0; top: 0;
          width: 4px; height: 100%;
          background: #c4d600;
          transform: scaleY(0);
          transition: transform 0.3s ease;
        }
        .sidebar-btn:hover::before,
        .sidebar-btn.active::before {
          transform: scaleY(1);
        }
        .sidebar-btn:hover {
          background: rgba(196, 214, 0, 0.06);
          padding-left: 2rem;
        }
        .sidebar-btn.active {
          background: linear-gradient(90deg, rgba(196, 214, 0, 0.12), transparent);
          padding-left: 2rem;
        }
        .sidebar-btn .sidebar-icon {
          transition: all 0.3s ease;
        }
        .sidebar-btn:hover .sidebar-icon,
        .sidebar-btn.active .sidebar-icon {
          transform: scale(1.15) rotate(-5deg);
        }

        .profile-avatar {
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
        }
        .profile-avatar:hover {
          transform: scale(1.03);
          box-shadow: 0 0 0 4px rgba(196, 214, 0, 0.3), 0 15px 40px rgba(0, 0, 0, 0.2);
        }
        .profile-avatar .avatar-overlay {
          transition: all 0.3s ease;
          opacity: 0;
        }
        .profile-avatar:hover .avatar-overlay {
          opacity: 1;
        }

        .profile-field {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .profile-field:hover {
          transform: translateY(-1px);
        }
        .profile-field input {
          transition: all 0.3s ease;
        }
        .profile-field:hover input:not(:disabled) {
          border-color: rgba(196, 214, 0, 0.4);
        }

        .upload-zone {
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
        }
        .upload-zone:hover {
          transform: translateY(-3px);
          box-shadow: 0 12px 35px rgba(0, 0, 0, 0.1);
        }
        .upload-zone.drag-over {
          transform: translateY(-5px) scale(1.02);
          border-color: #c4d600 !important;
          box-shadow: 0 0 0 4px rgba(196, 214, 0, 0.2), 0 15px 40px rgba(196, 214, 0, 0.15);
        }
        .upload-zone .upload-icon {
          transition: all 0.3s ease;
        }
        .upload-zone:hover .upload-icon {
          transform: scale(1.15) translateY(-2px);
          animation: float 2s ease-in-out infinite;
        }
        .upload-zone .upload-text {
          transition: all 0.3s ease;
        }
        .upload-zone:hover .upload-text {
          color: #c4d600;
        }

        .dl-preview {
          transition: all 0.4s ease;
        }
        .dl-preview:hover {
          transform: scale(1.02);
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
        }
        .dl-preview .dl-remove-btn {
          transition: all 0.3s ease;
          opacity: 0;
          transform: scale(0.8);
        }
        .dl-preview:hover .dl-remove-btn {
          opacity: 1;
          transform: scale(1);
        }

        .content-card {
          transition: all 0.4s ease;
          animation: pulseGlow 4s ease-in-out infinite;
        }

        .edit-btn {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
          overflow: hidden;
        }
        .edit-btn::before {
          content: '';
          position: absolute;
          top: 0; left: -100%;
          width: 100%; height: 100%;
          background: linear-gradient(90deg, transparent, rgba(196, 214, 0, 0.2), transparent);
          transition: left 0.5s ease;
        }
        .edit-btn:hover::before {
          left: 100%;
        }
        .edit-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(196, 214, 0, 0.2);
        }

        .save-btn {
          position: relative;
          overflow: hidden;
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          background: linear-gradient(135deg, #c4d600 0%, #e2f040 30%, #c4d600 60%, #a3b320 100%);
          background-size: 300% 100%;
          animation: borderDance 4s ease infinite;
        }
        .save-btn:hover {
          transform: translateY(-3px) scale(1.02);
          box-shadow: 0 15px 40px rgba(196, 214, 0, 0.35);
        }
        .save-btn::before {
          content: '';
          position: absolute;
          top: 0; left: -100%;
          width: 100%; height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent);
          transition: left 0.5s ease;
        }
        .save-btn:hover::before {
          left: 100%;
        }

        .success-toast {
          animation: slideUp 0.4s ease-out both;
        }

        .booking-card {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .booking-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 12px 35px rgba(0, 0, 0, 0.08);
          border-color: rgba(196, 214, 0, 0.3);
        }    

        .deposit-badge {
          background: linear-gradient(135deg, rgba(196, 214, 0, 0.08), rgba(196, 214, 0, 0.02));
          border: 1px solid rgba(196, 214, 0, 0.15);
          transition: all 0.3s ease;
        }
        .deposit-badge:hover {
          border-color: rgba(196, 214, 0, 0.4);
          transform: scale(1.02);
        }
      `}</style>

      <div className="min-h-screen bg-transparent pt-24 pb-16 relative">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat bg-fixed z-0"
          style={{ backgroundImage: `url(${dashboardBg})` }}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-black/80 via-black/50 to-black/70"></div>
        </div>

        {/* Success Toast */}
        {saveSuccess && (
          <div className="fixed top-24 right-6 z-50 success-toast">
            <div className="flex items-center gap-3 bg-green-500 text-white px-6 py-4 rounded-2xl shadow-2xl font-bold">
              <span className="text-xl" style={{ animation: 'checkPop 0.5s ease-out both' }}>✅</span>
              Profile saved successfully!
            </div>
          </div>
        )}

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col md:flex-row gap-8">

            {/* Sidebar */}
            <div className="w-full md:w-80 flex-shrink-0 dash-fade-left">
              <div className="sidebar-card bg-white/95 backdrop-blur-xl border border-white/20 shadow-2xl rounded-3xl overflow-hidden">
                {/* Profile pic in sidebar */}
                <div className="bg-gradient-to-b from-gray-50 to-white p-8 text-center flex flex-col items-center justify-center border-b border-gray-100/50">
                  <div
                    className="profile-avatar w-32 h-32 mx-auto rounded-full bg-gradient-to-br from-gray-400 to-gray-600 flex items-center justify-center text-5xl font-bold text-white shadow-xl mb-4 overflow-hidden cursor-pointer ring-4 ring-white"
                    onClick={() => profileInputRef.current?.click()}
                  >
                    {profilePic ? (
                      <img src={profilePic} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      user?.name?.charAt(0).toUpperCase()
                    )}
                    <div className="avatar-overlay absolute inset-0 bg-black/50 flex flex-col items-center justify-center gap-1 rounded-full">
                      <span className="text-2xl">📸</span>
                      <span className="text-white text-[10px] font-bold uppercase tracking-wider">Upload</span>
                    </div>
                    <input
                      ref={profileInputRef}
                      type="file" className="hidden" accept=".png,.jpeg,.jpg"
                      onChange={(e) => handleFileChange(e, setProfilePic)}
                    />
                  </div>
                  <h2 className="text-2xl font-extrabold text-gray-900">{user?.name}</h2>
                  <p className="text-xs text-gray-400 mt-1 font-medium">{user?.email}</p>
                </div>



                <div className="flex flex-col pb-2">
                  {sidebarItems.map((item, i) => (
                    <button
                      key={item.key}
                      onClick={() => setActiveTab(item.key)}
                      className={`sidebar-btn flex items-center space-x-3 px-6 py-4 text-left ${activeTab === item.key ? 'active' : ''}`}
                      style={{ animationDelay: `${i * 0.05}s` }}
                    >
                      <span className="sidebar-icon text-2xl">{item.icon}</span>
                      <span className={`font-bold text-base ${activeTab === item.key ? 'text-gray-900' : 'text-gray-600'}`}>{item.label}</span>
                    </button>
                  ))}
                  <div className="border-t border-gray-100 my-2" />
                  <button
                    onClick={handleLogout}
                    className="sidebar-btn flex items-center space-x-3 px-6 py-4 text-left"
                  >
                    <span className="sidebar-icon text-2xl">↪️</span>
                    <span className="font-bold text-base text-gray-600">Logout</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 content-card bg-white/95 backdrop-blur-xl border border-white/20 shadow-2xl rounded-3xl p-8 dash-fade-right">

              {/* =========== PROFILE TAB =========== */}
              {activeTab === 'profile' && (
                <div className="dash-scale-in">
                  {/* Header */}
                  <div className="flex justify-between items-center mb-8 border-b border-gray-100 pb-5 dash-fade-up">
                    <div>
                      <h2 className="text-3xl font-extrabold text-gray-900">My Profile</h2>
                      <p className="text-sm text-gray-400 mt-1">Manage your personal information</p>
                    </div>
                    {!isEditing ? (
                      <button onClick={() => setIsEditing(true)}
                        className="edit-btn bg-[#c4d600]/15 hover:bg-[#c4d600]/30 text-[#5a6200] px-6 py-3 rounded-xl text-sm font-bold flex items-center gap-2">
                        <span>✏️</span> Edit Profile
                      </button>
                    ) : (
                      <div className="flex gap-3">
                        <button onClick={() => setIsEditing(false)}
                          className="px-5 py-3 rounded-xl text-sm font-bold text-gray-500 hover:text-gray-800 hover:bg-gray-100 transition-all">
                          Cancel
                        </button>
                        <button onClick={handleSave}
                          className="save-btn px-8 py-3 rounded-xl text-sm font-black text-[#0f172a] flex items-center gap-2">
                          <span>💾</span> Save Changes
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Profile section */}
                  <div className="flex flex-col lg:flex-row gap-8 mb-10">
                    {/* Big Avatar */}
                    <div className="flex flex-col items-center flex-shrink-0 dash-fade-up-1">
                      <div
                        className="profile-avatar w-44 h-44 rounded-3xl bg-gradient-to-br from-gray-500 to-gray-700 flex items-center justify-center text-7xl font-bold text-white shadow-2xl overflow-hidden cursor-pointer"
                        onClick={() => profileInputRef.current?.click()}
                        onDragOver={(e) => { e.preventDefault(); setDragOver('profile'); }}
                        onDragLeave={() => setDragOver(null)}
                        onDrop={(e) => handleDrop(e, setProfilePic, 'profile')}
                      >
                        {profilePic ? (
                          <>
                            <img src={profilePic} alt="Profile" className="w-full h-full object-cover" />
                            <div className="avatar-overlay absolute inset-0 bg-black/50 flex flex-col items-center justify-center gap-2 rounded-3xl">
                              <span className="text-3xl">📸</span>
                              <span className="text-white text-xs font-bold">Change Photo</span>
                            </div>
                          </>
                        ) : (
                          <>
                            {user?.name?.charAt(0).toUpperCase()}
                            <div className="avatar-overlay absolute inset-0 bg-black/50 flex flex-col items-center justify-center gap-2 rounded-3xl">
                              <span className="text-3xl">📸</span>
                              <span className="text-white text-xs font-bold">Upload Photo</span>
                            </div>
                          </>
                        )}
                      </div>
                      <p className="text-xs text-gray-400 mt-3 font-medium text-center">Click or drag to upload</p>
                      {profilePic && (
                        <button onClick={() => setProfilePic(null)} className="text-xs text-red-400 hover:text-red-600 mt-1 font-bold transition-colors">
                          Remove photo
                        </button>
                      )}
                    </div>

                    {/* Form fields */}
                    <div className="flex-1 space-y-5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div className="profile-field dash-fade-up-2">
                          <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                            <span>👤</span> Name
                          </label>
                          <input type="text" value={profileForm.name}
                            disabled={!isEditing}
                            onChange={e => setProfileForm(p => ({ ...p, name: e.target.value }))}
                            className={`w-full px-4 py-3.5 rounded-xl border-2 ${isEditing ? 'border-gray-200 text-gray-900 bg-white focus:border-[#c4d600] focus:ring-2 focus:ring-[#c4d600]/20' : 'border-transparent bg-gray-50 text-gray-700 cursor-default'} transition-all text-base font-bold outline-none`} />
                        </div>
                        <div className="profile-field dash-fade-up-2">
                          <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                            <span>✉️</span> Email
                          </label>
                          <input type="email" value={profileForm.email}
                            readOnly
                            className="w-full px-4 py-3.5 rounded-xl border-2 border-transparent bg-gray-50 text-gray-500 text-base font-bold cursor-not-allowed opacity-80" />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div className="profile-field dash-fade-up-3">
                          <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                            <span>📱</span> Phone Number
                          </label>
                          <input type="tel" value={profileForm.phone}
                            disabled={!isEditing}
                            onChange={e => setProfileForm(p => ({ ...p, phone: e.target.value }))}
                            placeholder="Enter your phone number"
                            className={`w-full px-4 py-3.5 rounded-xl border-2 ${isEditing ? 'border-gray-200 text-gray-900 bg-white focus:border-[#c4d600] focus:ring-2 focus:ring-[#c4d600]/20' : 'border-transparent bg-gray-50 text-gray-700 cursor-default'} transition-all text-base font-bold outline-none`} />
                        </div>
                        <div className="profile-field dash-fade-up-3">
                          <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                            <span>📅</span> Date of Birth
                          </label>
                          <input type="date" value={profileForm.dob}
                            disabled={!isEditing}
                            onChange={e => setProfileForm(p => ({ ...p, dob: e.target.value }))}
                            className={`w-full px-4 py-3.5 rounded-xl border-2 ${isEditing ? 'border-gray-200 text-gray-900 bg-white focus:border-[#c4d600] focus:ring-2 focus:ring-[#c4d600]/20' : 'border-transparent bg-gray-50 text-gray-700 cursor-default'} transition-all text-base font-bold outline-none`} />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Driving License Section */}
                  <div className="border-t border-gray-100 pt-8 dash-fade-up-4">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 rounded-xl bg-[#c4d600]/10 flex items-center justify-center">
                        <span className="text-xl">🪪</span>
                      </div>
                      <div>
                        <h3 className="text-lg font-extrabold text-gray-900">Driving License</h3>
                        <p className="text-xs text-gray-400">Upload front and back of your driving license</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      {/* Front Side */}
                      <div className="dash-fade-up-4">
                        <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                          <span>🔖</span> Front Side
                        </label>
                        {dlFront ? (
                          <div className="dl-preview relative w-full h-52 rounded-2xl overflow-hidden border-2 border-gray-100 bg-white">
                            <img src={dlFront} alt="DL Front" className="w-full h-full object-contain" />
                            <button onClick={() => setDlFront(null)}
                              className="dl-remove-btn absolute top-3 right-3 w-8 h-8 rounded-full bg-red-500 text-white flex items-center justify-center text-sm font-bold shadow-lg hover:bg-red-600">
                              ✕
                            </button>
                            <button onClick={() => dlFrontRef.current?.click()}
                              className="dl-remove-btn absolute bottom-3 right-3 px-3 py-1.5 rounded-lg bg-[#c4d600] text-[#0f172a] text-xs font-bold shadow-lg hover:bg-[#a3b320] flex items-center gap-1">
                              🔄 Replace
                            </button>
                            <input ref={dlFrontRef} type="file" className="hidden" accept=".png,.jpeg,.jpg" onChange={(e) => handleFileChange(e, setDlFront)} />
                          </div>
                        ) : (
                          <div
                            className={`upload-zone w-full h-52 border-2 border-dashed ${dragOver === 'dlFront' ? 'drag-over border-[#c4d600]' : 'border-gray-200'} rounded-2xl bg-gray-50/50 flex flex-col items-center justify-center cursor-pointer hover:bg-[#c4d600]/5`}
                            onClick={() => dlFrontRef.current?.click()}
                            onDragOver={(e) => { e.preventDefault(); setDragOver('dlFront'); }}
                            onDragLeave={() => setDragOver(null)}
                            onDrop={(e) => handleDrop(e, setDlFront, 'dlFront')}
                          >
                            <span className="upload-icon text-4xl mb-3 opacity-60">📄</span>
                            <p className="upload-text text-sm text-gray-500 font-bold">Click or drag to upload</p>
                            <p className="text-[10px] text-gray-400 mt-1 font-medium">JPEG, PNG • Max 5MB</p>
                            <input ref={dlFrontRef} type="file" className="hidden" accept=".png,.jpeg,.jpg" onChange={(e) => handleFileChange(e, setDlFront)} />
                          </div>
                        )}
                      </div>

                      {/* Back Side */}
                      <div className="dash-fade-up-5">
                        <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                          <span>🔖</span> Back Side
                        </label>
                        {dlBack ? (
                          <div className="dl-preview relative w-full h-52 rounded-2xl overflow-hidden border-2 border-gray-100 bg-white">
                            <img src={dlBack} alt="DL Back" className="w-full h-full object-contain" />
                            <button onClick={() => setDlBack(null)}
                              className="dl-remove-btn absolute top-3 right-3 w-8 h-8 rounded-full bg-red-500 text-white flex items-center justify-center text-sm font-bold shadow-lg hover:bg-red-600">
                              ✕
                            </button>
                            <button onClick={() => dlBackRef.current?.click()}
                              className="dl-remove-btn absolute bottom-3 right-3 px-3 py-1.5 rounded-lg bg-[#c4d600] text-[#0f172a] text-xs font-bold shadow-lg hover:bg-[#a3b320] flex items-center gap-1">
                              🔄 Replace
                            </button>
                            <input ref={dlBackRef} type="file" className="hidden" accept=".png,.jpeg,.jpg" onChange={(e) => handleFileChange(e, setDlBack)} />
                          </div>
                        ) : (
                          <div
                            className={`upload-zone w-full h-52 border-2 border-dashed ${dragOver === 'dlBack' ? 'drag-over border-[#c4d600]' : 'border-gray-200'} rounded-2xl bg-gray-50/50 flex flex-col items-center justify-center cursor-pointer hover:bg-[#c4d600]/5`}
                            onClick={() => dlBackRef.current?.click()}
                            onDragOver={(e) => { e.preventDefault(); setDragOver('dlBack'); }}
                            onDragLeave={() => setDragOver(null)}
                            onDrop={(e) => handleDrop(e, setDlBack, 'dlBack')}
                          >
                            <span className="upload-icon text-4xl mb-3 opacity-60">📄</span>
                            <p className="upload-text text-sm text-gray-500 font-bold">Click or drag to upload</p>
                            <p className="text-[10px] text-gray-400 mt-1 font-medium">JPEG, PNG • Max 5MB</p>
                            <input ref={dlBackRef} type="file" className="hidden" accept=".png,.jpeg,.jpg" onChange={(e) => handleFileChange(e, setDlBack)} />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Bottom Save / Complete Profile */}
                  <div className="mt-8 pt-6 border-t border-gray-100 flex justify-end items-center gap-4 dash-fade-up">
                    {/* Auto-show 'Complete Profile' if both DL photos are uploaded and profile not yet completed */}
                    {dlFront && dlBack && !isProfileCompleted && (
                      <button onClick={() => handleSave(true)}
                        className="save-btn px-10 py-3.5 rounded-xl font-black text-[#0f172a] text-base flex items-center gap-2 animate-bounce hover:animate-none">
                        <span>🚀</span> Complete Profile
                      </button>
                    )}

                    {isEditing && (
                      <>
                        <button onClick={() => setIsEditing(false)}
                          className="text-gray-500 hover:text-gray-800 font-bold py-3 px-8 transition-colors rounded-xl hover:bg-gray-100">
                          Cancel
                        </button>
                        <button onClick={() => handleSave(false)}
                          className="save-btn px-10 py-3.5 rounded-xl font-black text-[#0f172a] text-base flex items-center gap-2">
                          <span>💾</span> Save Changes
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* =========== BOOKINGS TAB =========== */}
              {activeTab === 'bookings' && (
                <div className="dash-scale-in">
                  <div className="flex justify-between items-center border-b border-gray-100 pb-5 mb-6 dash-fade-up">
                    <div>
                      <h2 className="text-3xl font-extrabold text-gray-900">My Bookings</h2>
                      <p className="text-sm text-gray-400 mt-1">Your booking history and active reservations</p>
                    </div>
                    <Link to="/cars" className="edit-btn bg-[#c4d600] hover:bg-[#b3c400] text-gray-900 px-6 py-3 rounded-xl text-sm font-bold transition-colors flex items-center gap-2">
                      <span>🚗</span> Book New Car
                    </Link>
                  </div>

                  {loading ? (
                    <div className="flex flex-col items-center justify-center py-16">
                      <div className="animate-spin rounded-full h-12 w-12 border-t-3 border-b-3 border-[#c4d600] mb-4" />
                      <p className="text-gray-400 text-sm font-medium">Loading bookings...</p>
                    </div>
                  ) : bookings.length === 0 ? (
                    <div className="p-16 text-center bg-gray-50/50 rounded-2xl border-2 border-dashed border-gray-200 dash-fade-up">
                      <div className="text-6xl mb-4 opacity-40" style={{ animation: 'float 3s ease-in-out infinite' }}>🚗</div>
                      <p className="text-gray-500 font-bold text-lg mb-2">No bookings yet</p>
                      <p className="text-gray-400 text-sm mb-6">Start your journey by booking a premium vehicle</p>
                      <Link to="/cars" className="inline-flex items-center gap-2 bg-[#c4d600] text-[#0f172a] px-6 py-3 rounded-xl font-bold text-sm hover:bg-[#b3c400] transition-all">
                        Browse our fleet →
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {bookings.map((booking, i) => (
                        <div key={booking.bookingId}
                          className="booking-card bg-white border-2 border-gray-100 rounded-2xl p-5 hover:shadow-md"
                          style={{ animation: `fadeInUp 0.4s ease-out ${i * 0.08}s both` }}
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex items-center space-x-3 mb-2">
                                <h3 className="text-lg font-bold text-gray-900">
                                  {booking.vehicleBrand} {booking.vehicleModel}
                                </h3>
                                <span className={statusBadge(booking.bookingStatus)}>{booking.bookingStatus === 'ACTIVE' ? 'CAR TAKEN' : booking.bookingStatus}</span>
                              </div>
                              <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-gray-600">
                                <span className="flex items-center gap-1">📅 {booking.pickupDate} to {booking.dropDate}</span>
                                <span className="flex items-center gap-1">💰 <strong className="text-gray-900 ml-1">₹{booking.totalPrice}</strong></span>
                                <span className="flex items-center bg-gray-100 px-2 py-0.5 rounded-lg text-xs">#{booking.bookingId}</span>
                              </div>
                            </div>
                            {booking.bookingStatus === 'BOOKED' && (
                              <button onClick={() => handleCancel(booking.bookingId)}
                                disabled={cancellingId === booking.bookingId}
                                className="px-5 py-2.5 rounded-xl text-sm font-bold text-red-600 bg-red-50 border border-red-100 hover:bg-red-100 transition-all disabled:opacity-50 whitespace-nowrap hover:shadow-md">
                                {cancellingId === booking.bookingId ? 'Cancelling...' : 'Cancel Booking'}
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}


            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default UserDashboard;
