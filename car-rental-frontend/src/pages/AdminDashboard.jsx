import { useState, useEffect } from 'react';
import { dashboardService, vehicleService, bookingService, customerService, maintenanceService, reportService, notificationService, paymentService } from '../services/apiService';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [vehicles, setVehicles] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [maintenanceRecords, setMaintenanceRecords] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [selectedNotification, setSelectedNotification] = useState(null);
  const [lastNotificationCount, setLastNotificationCount] = useState(0);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState('');
  const [showNotificationPanel, setShowNotificationPanel] = useState(false);
  const [showVehicleForm, setShowVehicleForm] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState(null);
  const [showMaintenanceForm, setShowMaintenanceForm] = useState(false);
  const [vehicleForm, setVehicleForm] = useState({
    brand: '', model: '', year: 2024, pricePerDay: '',
    fuelType: 'Petrol', seatCapacity: 5, vehicleStatus: 'AVAILABLE',
    imageUrl: '', description: '', registrationNumber: '', insuranceExpiry: '', vehicleCondition: 'Excellent',
    city: 'Chennai', locationBranch: 'Chennai International Airport',
  });
  const [maintForm, setMaintForm] = useState({
    vehicleId: '', maintenanceType: 'GENERAL_SERVICE', description: '', scheduledDate: '', cost: '',
  });

  const [isNewCity, setIsNewCity] = useState(false);
  const [isNewLocation, setIsNewLocation] = useState(false);

  const uniqueCities = [...new Set(vehicles.map(v => v.city).filter(Boolean))];
  const uniqueLocationsForCity = [...new Set(vehicles.filter(v => v.city === vehicleForm.city).map(v => v.locationBranch).filter(Boolean))];


  useEffect(() => { 
    loadData();
    const interval = setInterval(() => loadData(false), 30000); // Silent refresh every 30s
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    setLastNotificationCount(notifications.length);
  }, [notifications]);

  const loadData = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    try {
      const [statsRes, vehiclesRes, bookingsRes, customersRes, maintRes, reportRes, notifyRes] = await Promise.all([
        dashboardService.getStats(), vehicleService.getAll(), bookingService.getAll(),
        customerService.getAll(), maintenanceService.getAll(), reportService.getReport(),
        notificationService.getUnread()
      ]);
      setStats(statsRes.data); setVehicles(vehiclesRes.data); setBookings(bookingsRes.data);
      setCustomers(customersRes.data); setMaintenanceRecords(maintRes.data);
      setReport(reportRes.data); setNotifications(notifyRes.data);
    } catch (err) { 
      console.error("Data loading error:", err);
      if (showLoading) setToastMessage("Error loading dashboard data. ⚠️");
    } finally { if (showLoading) setLoading(false); }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      setNotifications(prev => prev.filter(n => n.id !== id));
    } catch { alert('Failed to mark as read'); }
  };

  const handleVehicleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingVehicle) {
        await vehicleService.update(editingVehicle.vehicleId, vehicleForm);
        setToastMessage('Vehicle updated successfully! ✨');
      } else {
        await vehicleService.create(vehicleForm);
        setToastMessage('vehicle added successfully');
      }
      setShowVehicleForm(false); setEditingVehicle(null); resetVehicleForm(); loadData();
      setTimeout(() => setToastMessage(''), 4000);
    } catch (err) { alert(err.response?.data?.error || 'Failed to save vehicle'); }
  };

  const handleDeleteVehicle = async (id) => {
    if (!window.confirm('Delete this vehicle?')) return;
    try { await vehicleService.delete(id); loadData(); } catch { alert('Failed to delete vehicle'); }
  };

  const handleTakeCar = async (id) => {
    try { 
      await bookingService.take(id); 
      loadData(); 
      setToastMessage('Car marked as taken! 🚗'); 
      setTimeout(() => setToastMessage(''), 4000); 
    } catch { alert('Failed to pick up car'); }
  };

  const handleCompleteBooking = async (id) => {
    try { 
      await bookingService.complete(id); 
      loadData(); 
      setToastMessage('Car returned successfully! ✅'); 
      setTimeout(() => setToastMessage(''), 4000); 
    } catch { alert('Failed to complete booking'); }
  };
  const handleCancelBooking = async (id) => {
    try { await bookingService.cancel(id); loadData(); } catch { alert('Failed to cancel booking'); }
  };

  const handleCompletePayment = async (paymentId) => {
    if (!paymentId) return;
    try {
      await paymentService.complete(paymentId);
      setToastMessage('Payment marked as COMPLETED! 💳');
      loadData(false);
      setTimeout(() => setToastMessage(''), 4000);
    } catch {
      alert('Failed to update payment status');
    }
  };

  const handleDeleteBooking = async (id) => {
    if (!window.confirm('⚠️ Permanent Delete: Are you sure? This will remove the record and restore vehicle availability.')) return;
    try {
      await bookingService.delete(id);
      setToastMessage('Booking deleted successfully! 🗑️');
      loadData();
      setTimeout(() => setToastMessage(''), 4000);
    } catch { alert('Failed to delete booking'); }
  };

  const handleStatusChange = async (vehicleId, newStatus) => {
    try {
      const vehicle = vehicles.find(v => v.vehicleId === vehicleId);
      if (!vehicle) return;
      const updatedVehicle = { ...vehicle, vehicleStatus: newStatus };
      await vehicleService.update(vehicleId, updatedVehicle);
      setToastMessage('Status updated successfully');
      // Update ui optimistically
      setVehicles(prev => prev.map(v => v.vehicleId === vehicleId ? { ...v, vehicleStatus: newStatus } : v));
      setTimeout(() => setToastMessage(''), 4000);
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const editVehicle = (v) => {
    setEditingVehicle(v);
    setVehicleForm({
      brand: v.brand, model: v.model, year: v.year, pricePerDay: v.pricePerDay,
      fuelType: v.fuelType, seatCapacity: v.seatCapacity, vehicleStatus: v.vehicleStatus || 'AVAILABLE',
      imageUrl: v.imageUrl || '', description: v.description || '',
      registrationNumber: v.registrationNumber || '', insuranceExpiry: v.insuranceExpiry || '', vehicleCondition: v.vehicleCondition || 'Good',
      city: v.city || 'Chennai', locationBranch: v.locationBranch || 'Chennai International Airport',
    });
    setIsNewCity(false);
    setIsNewLocation(false);
    setShowVehicleForm(true);
  };

  const resetVehicleForm = () => {
    setVehicleForm({ brand: '', model: '', year: 2024, pricePerDay: '', fuelType: 'Petrol', seatCapacity: 5, vehicleStatus: 'AVAILABLE', imageUrl: '', description: '', registrationNumber: '', insuranceExpiry: '', vehicleCondition: 'Excellent', city: 'Chennai', locationBranch: 'Chennai International Airport' });
    setIsNewCity(false);
    setIsNewLocation(false);
  };

  const handleMaintenanceSubmit = async (e) => {
    e.preventDefault();
    try { await maintenanceService.schedule(maintForm); setShowMaintenanceForm(false); setMaintForm({ vehicleId: '', maintenanceType: 'GENERAL_SERVICE', description: '', scheduledDate: '', cost: '' }); loadData(); }
    catch (err) { alert(err.response?.data?.error || 'Failed to schedule maintenance'); }
  };

  const handleCompleteMaint = async (id) => {
    try { await maintenanceService.complete(id); loadData(); } catch { alert('Failed'); }
  };
  const handleCancelMaint = async (id) => {
    try { await maintenanceService.cancel(id); loadData(); } catch { alert('Failed'); }
  };
  const handleDeleteMaint = async (id) => {
    if (!window.confirm('Are you sure you want to delete this maintenance record?')) return;
    try {
      await maintenanceService.delete(id);
      setToastMessage('Maintenance record deleted successfully! 🗑️');
      loadData();
      setTimeout(() => setToastMessage(''), 4000);
    } catch { alert('Failed to delete maintenance record'); }
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: '📊' }, { id: 'vehicles', label: 'Vehicles', icon: '🚗' },
    { id: 'bookings', label: 'Bookings', icon: '📅' }, { id: 'customers', label: 'Customers', icon: '👥' },
    { id: 'maintenance', label: 'Maintenance', icon: '🔧' },
    { id: 'reports', label: 'Reports', icon: '📈' },
  ];

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-dark-950"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500" /></div>;

  return (
    <div className="min-h-screen bg-dark-950 pt-24 pb-16 text-white selection:bg-primary-500/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        {toastMessage && (
          <div className="fixed top-24 right-6 z-50 animate-fade-in">
            <div className="flex items-center gap-3 bg-dark-800 border border-dark-700 text-white px-6 py-4 rounded-xl shadow-2xl font-bold backdrop-blur-md">
              <span className="text-xl">✨</span> {toastMessage}
            </div>
          </div>
        )}
        <div className="mb-8">
          <h1 className="text-3xl font-black text-white tracking-tight">Admin <span className="text-primary-500">Dashboard</span></h1>
          <p className="text-dark-400 font-medium mt-1">Manage your premium car rental fleet</p>
        </div>

        <div className="flex space-x-1 bg-dark-900/50 border border-dark-800 shadow-xl rounded-xl p-1 mb-8 overflow-x-auto backdrop-blur-sm">
          {tabs.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-lg text-sm font-bold transition-all whitespace-nowrap ${activeTab === tab.id ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/20' : 'text-dark-400 hover:text-white hover:bg-dark-800'}`}>
              <span>{tab.icon}</span><span>{tab.label}</span>
            </button>
          ))}
        </div>
        
        {/* Maintenance Alert Top Banner */}
        {notifications.filter(n => n.type === 'MAINTENANCE_REMINDER').length > 0 && (
          <div className="mb-6 animate-slide-down space-y-3">
            {notifications.filter(n => n.type === 'MAINTENANCE_REMINDER').map(n => {
              // Parse vehicle name and type from message: "Brand Model - TYPE"
              const msgParts = n.message ? n.message.split(' - ') : [];
              const vehicleNameBanner = msgParts.slice(0, msgParts.length - 1).join(' - ') || n.message || 'Vehicle';
              const maintTypeBanner = msgParts[msgParts.length - 1] || 'Maintenance';
              return (
                <div 
                  key={n.id} 
                  className="bg-orange-500/10 border border-orange-500/30 p-4 rounded-2xl shadow-xl flex justify-between items-center backdrop-blur-md group"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-orange-500/20 flex items-center justify-center text-orange-400 font-bold border border-orange-500/20 ring-4 ring-orange-500/5">
                      ⚠
                    </div>
                    <div>
                      <p className="text-sm font-black text-orange-400 uppercase tracking-tight">
                        🚗 {vehicleNameBanner} &mdash; <span className="text-white">{maintTypeBanner}</span>
                      </p>
                      <p className="text-[10px] text-orange-200/50 font-bold uppercase tracking-widest mt-0.5">Upcoming Maintenance Alert</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-6">
                    <button 
                      onClick={() => setSelectedNotification(n)}
                      className="flex flex-col items-center gap-1 group/btn"
                    >
                      <span className="text-[10px] font-black text-orange-500 uppercase tracking-widest group-hover/btn:text-white transition-colors">Click to View</span>
                      <div className="h-0.5 w-8 bg-orange-500/30 group-hover/btn:w-12 group-hover/btn:bg-white transition-all duration-300"></div>
                    </button>
                    <div className="h-8 w-px bg-orange-500/20"></div>
                    <button 
                      onClick={async () => {
                        try {
                          await notificationService.markAsRead(n.id);
                          setNotifications(prev => prev.filter(x => x.id !== n.id));
                        } catch { alert('Failed to dismiss alert'); }
                      }} 
                      className="text-dark-500 hover:text-white transition-colors"
                    >
                      <span className="text-xl font-light">✕</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Selected Notification Detail Modal */}
        {selectedNotification && (() => {
          // Parse message: "Brand Model - MAINTENANCE TYPE"
          const msgParts = selectedNotification.message ? selectedNotification.message.split(' - ') : [];
          const vehicleName = msgParts.slice(0, msgParts.length - 1).join(' - ') || selectedNotification.message || 'Vehicle';
          const maintType = msgParts[msgParts.length - 1] || 'Maintenance';

          // Parse detail: "Date: 2026-03-21\nPurpose: tire rotation is needed"
          let scheduledDate = '';
          let purpose = '';
          if (selectedNotification.detail) {
            selectedNotification.detail.split('\n').forEach(line => {
              if (line.startsWith('Date:')) scheduledDate = line.replace('Date:', '').trim();
              else if (line.startsWith('Purpose:')) purpose = line.replace('Purpose:', '').trim();
              // Also handle alternate format from auto-scheduler
              else if (!scheduledDate && line.includes(' on ')) {
                const dateMatch = line.match(/(\d{4}-\d{2}-\d{2})/);
                if (dateMatch) scheduledDate = dateMatch[1];
              }
              if (!purpose && line.includes('Purpose:')) purpose = line.split('Purpose:')[1]?.trim();
            });
          }

          return (
            <div className="fixed inset-0 z-[60] flex items-center justify-center bg-dark-950/95 backdrop-blur-2xl p-4">
              <div className="bg-dark-900 border border-dark-800 rounded-[2.5rem] p-10 w-full max-w-xl shadow-full-glow overflow-hidden relative">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-500 via-primary-500 to-indigo-500"></div>
                
                <div className="flex justify-between items-center mb-8">
                  <div className="h-14 w-14 rounded-2xl bg-orange-500/10 flex items-center justify-center text-3xl shadow-inner border border-orange-500/20">
                    🚨
                  </div>
                  <button onClick={() => setSelectedNotification(null)} className="h-12 w-12 rounded-full border border-dark-800 flex items-center justify-center text-dark-500 hover:text-white hover:bg-dark-800 transition-all">✕</button>
                </div>

                <label className="text-[10px] font-black text-orange-500 uppercase tracking-[0.4em] mb-6 block opacity-80">
                  <span className="mr-2">⚠️</span> Upcoming Maintenance Alert
                </label>

                {/* Step-by-step info cards */}
                <div className="space-y-3">
                  {/* Step 1 - Vehicle Name */}
                  <div className="flex items-start gap-4 bg-dark-800/50 border border-dark-700/50 p-4 rounded-2xl">
                    <div className="w-7 h-7 rounded-full bg-orange-500/20 border border-orange-500/40 flex items-center justify-center text-xs font-black text-orange-400 flex-shrink-0 mt-0.5">1</div>
                    <div className="flex-1">
                      <p className="text-[10px] font-black text-dark-400 uppercase tracking-widest mb-1">Vehicle Name</p>
                      <p className="text-base font-black text-white">🚗 {vehicleName}</p>
                    </div>
                  </div>

                  {/* Step 2 - Maintenance Type */}
                  <div className="flex items-start gap-4 bg-dark-800/50 border border-dark-700/50 p-4 rounded-2xl">
                    <div className="w-7 h-7 rounded-full bg-primary-500/20 border border-primary-500/40 flex items-center justify-center text-xs font-black text-primary-400 flex-shrink-0 mt-0.5">2</div>
                    <div className="flex-1">
                      <p className="text-[10px] font-black text-dark-400 uppercase tracking-widest mb-1">Maintenance Type</p>
                      <p className="text-base font-black text-primary-400">🔧 {maintType}</p>
                    </div>
                  </div>

                  {/* Step 3 - Scheduled Date */}
                  {scheduledDate && (
                    <div className="flex items-start gap-4 bg-dark-800/50 border border-dark-700/50 p-4 rounded-2xl">
                      <div className="w-7 h-7 rounded-full bg-blue-500/20 border border-blue-500/40 flex items-center justify-center text-xs font-black text-blue-400 flex-shrink-0 mt-0.5">3</div>
                      <div className="flex-1">
                        <p className="text-[10px] font-black text-dark-400 uppercase tracking-widest mb-1">Scheduled Date</p>
                        <p className="text-base font-black text-blue-300">📅 {scheduledDate}</p>
                      </div>
                    </div>
                  )}

                  {/* Step 4 - Description / Purpose */}
                  {purpose && (
                    <div className="flex items-start gap-4 bg-dark-800/50 border border-dark-700/50 p-4 rounded-2xl">
                      <div className="w-7 h-7 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-xs font-black text-emerald-400 flex-shrink-0 mt-0.5">{scheduledDate ? '4' : '3'}</div>
                      <div className="flex-1">
                        <p className="text-[10px] font-black text-dark-400 uppercase tracking-widest mb-1">Description / Purpose</p>
                        <p className="text-sm font-bold text-dark-200 italic">📝 {purpose}</p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex flex-col items-center gap-4 pt-7">
                  <button 
                    onClick={async () => { 
                      try {
                        await notificationService.acknowledge(selectedNotification.id);
                        setNotifications(prev => prev.filter(nn => nn.id !== selectedNotification.id));
                        setToastMessage('Vehicle moved to MAINTENANCE status. 🔧');
                        setSelectedNotification(null);
                        loadData();
                        setTimeout(() => setToastMessage(''), 4000);
                      } catch (err) { alert('Failed to acknowledge maintenance'); }
                    }} 
                    className="w-full bg-white text-dark-950 hover:bg-orange-500 hover:text-white font-black py-5 rounded-2xl shadow-xl transition-all uppercase tracking-widest text-xs flex items-center justify-center gap-2 group/main"
                  >
                    <span>Mark as Read &amp; Dismiss</span>
                    <span className="group-hover/main:translate-x-1 transition-transform">→</span>
                  </button>
                  <button onClick={() => setSelectedNotification(null)} className="text-dark-500 hover:text-white font-black uppercase tracking-widest text-[10px] py-2">Skip for now</button>
                </div>
              </div>
            </div>
          );
        })()}

        {/* Overview */}
        {activeTab === 'overview' && stats && (
          <div className="animate-fade-in">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <StatCard title="Total Vehicles" value={stats.totalVehicles} icon="🚗" color="primary" />
              <StatCard title="Total Bookings" value={stats.totalBookings} icon="📅" color="accent" />
              <StatCard title="Active Rentals" value={stats.activeRentals} icon="🔑" color="emerald" />
              <StatCard title="Revenue" value={`₹${stats.totalRevenue}`} icon="💰" color="purple" />
              <StatCard title="Total Customers" value={stats.totalCustomers} icon="👥" color="blue" />
              <StatCard title="Maintenance Alerts" value={notifications.length} icon="🔔" color="orange" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
              <StatCard title="Available Cars" value={stats.availableVehicles} icon="✅" color="emerald" />
            </div>
            {stats.bookingsByStatus && (
              <div className="bg-dark-900 border border-dark-800 shadow-2xl rounded-2xl p-6">
                <h3 className="text-lg font-bold text-white mb-4">Bookings by Status</h3>
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 text-center"><div className="text-2xl font-black text-emerald-400">{stats.bookingsByStatus.BOOKED || 0}</div><div className="text-xs font-bold text-emerald-400/70 uppercase mt-1">Active</div></div>
                  <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 text-center"><div className="text-2xl font-black text-blue-400">{stats.bookingsByStatus.COMPLETED || 0}</div><div className="text-xs font-bold text-blue-400/70 uppercase mt-1">Completed</div></div>
                  <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 text-center"><div className="text-2xl font-black text-red-400">{stats.bookingsByStatus.CANCELLED || 0}</div><div className="text-xs font-bold text-red-400/70 uppercase mt-1">Cancelled</div></div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Vehicles Tab */}
        {activeTab === 'vehicles' && (
          <div className="animate-fade-in">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-white">Vehicle Management</h2>
              <button onClick={() => { resetVehicleForm(); setEditingVehicle(null); setShowVehicleForm(true); }} className="bg-primary-500 hover:bg-primary-400 text-white font-bold py-2 px-6 rounded-xl transition-all shadow-lg shadow-primary-500/20 text-sm tracking-tight">+ Add Vehicle</button>
            </div>
            {showVehicleForm && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-dark-950/80 backdrop-blur-xl p-4">
                <div className="bg-dark-900 border border-dark-800 rounded-3xl p-8 w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-full-glow">
                  <div className="flex justify-between items-center mb-8 border-b border-dark-800 pb-5">
                    <h3 className="text-xl font-black text-white">{editingVehicle ? 'Edit Vehicle' : 'Add New Vehicle'}</h3>
                    <button onClick={() => setShowVehicleForm(false)} className="text-dark-400 hover:text-white p-2">✕</button>
                  </div>
                  <form onSubmit={handleVehicleSubmit} className="space-y-5">
                    <div className="grid grid-cols-2 gap-4">
                      <div><label className="block text-xs font-black text-dark-400 uppercase tracking-widest mb-2">Brand</label><input type="text" value={vehicleForm.brand} onChange={e => setVehicleForm(p => ({ ...p, brand: e.target.value }))} className="input-field" required /></div>
                      <div><label className="block text-xs font-black text-dark-400 uppercase tracking-widest mb-2">Model</label><input type="text" value={vehicleForm.model} onChange={e => setVehicleForm(p => ({ ...p, model: e.target.value }))} className="input-field" required /></div>
                    </div>
                    {/* ... (rest of form fields stay same as input-field handles style) */}
                    <div className="grid grid-cols-2 gap-4">
                      <div><label className="block text-xs font-black text-dark-400 uppercase tracking-widest mb-2">Year</label><input type="number" value={vehicleForm.year} onChange={e => setVehicleForm(p => ({ ...p, year: parseInt(e.target.value) }))} className="input-field" required /></div>
                      <div><label className="block text-xs font-black text-dark-400 uppercase tracking-widest mb-2">Price/Day (₹)</label><input type="number" step="0.01" value={vehicleForm.pricePerDay} onChange={e => setVehicleForm(p => ({ ...p, pricePerDay: e.target.value }))} className="input-field" required /></div>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div><label className="block text-xs font-black text-dark-400 uppercase tracking-widest mb-2">Fuel</label><select value={vehicleForm.fuelType} onChange={e => setVehicleForm(p => ({ ...p, fuelType: e.target.value }))} className="input-field"><option>Petrol</option><option>Diesel</option><option>CNG</option><option>Electric</option></select></div>
                      <div><label className="block text-xs font-black text-dark-400 uppercase tracking-widest mb-2">Status</label><select value={vehicleForm.vehicleStatus} onChange={e => setVehicleForm(p => ({ ...p, vehicleStatus: e.target.value }))} className="input-field"><option value="AVAILABLE">Available</option><option value="RENTED">Rented</option><option value="MAINTENANCE">Maintenance</option></select></div>
                      <div><label className="block text-xs font-black text-dark-400 uppercase tracking-widest mb-2">Seats</label><input type="number" value={vehicleForm.seatCapacity} onChange={e => setVehicleForm(p => ({ ...p, seatCapacity: parseInt(e.target.value) }))} className="input-field" required /></div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div><label className="block text-xs font-black text-dark-400 uppercase tracking-widest mb-2">Reg. Number</label><input type="text" value={vehicleForm.registrationNumber} onChange={e => setVehicleForm(p => ({ ...p, registrationNumber: e.target.value }))} className="input-field" placeholder="TN-01-AB-1234" /></div>
                      <div><label className="block text-xs font-black text-dark-400 uppercase tracking-widest mb-2">Insurance Expiry</label><input type="date" value={vehicleForm.insuranceExpiry} onChange={e => setVehicleForm(p => ({ ...p, insuranceExpiry: e.target.value }))} className="input-field" /></div>
                    </div>
                    <div><label className="block text-xs font-black text-dark-400 uppercase tracking-widest mb-2">Condition</label><select value={vehicleForm.vehicleCondition} onChange={e => setVehicleForm(p => ({ ...p, vehicleCondition: e.target.value }))} className="input-field"><option>Excellent</option><option>Good</option><option>Fair</option><option>Needs Service</option></select></div>
                    <div><label className="block text-xs font-black text-dark-400 uppercase tracking-widest mb-2">Image URL</label><input type="url" value={vehicleForm.imageUrl} onChange={e => setVehicleForm(p => ({ ...p, imageUrl: e.target.value }))} className="input-field" /></div>
                    <div><label className="block text-xs font-black text-dark-400 uppercase tracking-widest mb-2">Description</label><textarea value={vehicleForm.description} onChange={e => setVehicleForm(p => ({ ...p, description: e.target.value }))} className="input-field" rows={2} /></div>
                    <div className="flex gap-4 pt-6">
                      <button type="button" onClick={() => setShowVehicleForm(false)} className="flex-1 py-4 rounded-xl text-sm font-black text-dark-400 bg-dark-800 hover:text-white transition-all uppercase tracking-widest">Cancel</button>
                      <button type="submit" className="flex-1 bg-primary-500 hover:bg-primary-400 text-white font-black py-4 rounded-xl transition-all shadow-lg shadow-primary-500/20 uppercase tracking-widest">{editingVehicle ? 'Update Vehicle' : 'Save Vehicle'}</button>
                    </div>
                  </form>
                </div>
              </div>
            )}
            <div className="bg-dark-900 border border-dark-800 shadow-2xl rounded-2xl overflow-hidden overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b border-dark-800 bg-dark-800/50"><th className="text-left p-4 text-xs font-bold text-dark-400 uppercase">Vehicle</th><th className="text-left p-4 text-xs font-bold text-dark-400 uppercase">Price</th><th className="text-left p-4 text-xs font-bold text-dark-400 uppercase">Status</th><th className="text-left p-4 text-xs font-bold text-dark-400 uppercase">Reg/Insurance</th><th className="text-left p-4 text-xs font-bold text-dark-400 uppercase">Condition</th><th className="text-right p-4 text-xs font-bold text-dark-400 uppercase">Actions</th></tr></thead>
                <tbody className="divide-y divide-dark-800">
                  {vehicles.map(v => (
                    <tr key={v.vehicleId} className="hover:bg-dark-800/60 transition-colors">
                      <td className="p-4"><div className="flex items-center space-x-4"><img src={v.imageUrl} alt="" className="w-20 h-12 rounded-xl object-cover shadow-lg border border-dark-700" /><div><p className="font-bold text-white text-base">{v.brand} {v.model}</p><p className="text-xs font-medium text-dark-400 uppercase tracking-wider">{v.year} • {v.fuelType}</p><p className="text-[10px] font-black text-primary-400 mt-1 uppercase tracking-tighter opacity-80">{v.city} - {v.locationBranch}</p></div></div></td>
                      <td className="p-4 text-emerald-400 font-black text-lg">₹{v.pricePerDay}<span className="text-[10px] text-dark-500 font-bold">/day</span></td>
                      <td className="p-4">
                        <select
                          value={v.vehicleStatus || 'AVAILABLE'}
                          onChange={(e) => handleStatusChange(v.vehicleId, e.target.value)}
                          className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest border-0 outline-none cursor-pointer transition-all ${v.vehicleStatus === 'AVAILABLE' ? 'text-emerald-400 bg-emerald-400/10 hover:bg-emerald-400/20' : v.vehicleStatus === 'RENTED' ? 'text-yellow-400 bg-yellow-400/10 hover:bg-yellow-400/20' : 'text-red-400 bg-red-400/10 hover:bg-red-400/20'}`}
                        >
                          <option value="AVAILABLE" className="bg-dark-900 text-white">Available</option>
                          <option value="RENTED" className="bg-dark-900 text-white">Booked</option>
                          <option value="MAINTENANCE" className="bg-dark-900 text-white">Maintenance</option>
                        </select>
                      </td>
                      <td className="p-4 text-xs text-dark-300"><p className="font-bold tracking-tight">{v.registrationNumber || 'N/A'}</p><p className="text-dark-500 font-medium">EXP: {v.insuranceExpiry || 'N/A'}</p></td>
                      <td className="p-4"><span className={`px-2 py-1 rounded-lg text-xs font-black uppercase tracking-tighter ${v.vehicleCondition === 'Excellent' ? 'text-emerald-400 bg-emerald-400/10' : v.vehicleCondition === 'Good' ? 'text-blue-400 bg-blue-400/10' : 'text-orange-400 bg-orange-400/10'}`}>{v.vehicleCondition || 'N/A'}</span></td>
                      <td className="p-4 text-right"><button onClick={() => editVehicle(v)} className="text-primary-400 hover:text-primary-300 mr-4 text-xs font-black uppercase tracking-widest">Edit</button><button onClick={() => handleDeleteVehicle(v.vehicleId)} className="text-dark-500 hover:text-red-500 text-xs font-black uppercase tracking-widest">Delete</button></td>
                    </tr>
                  ))}
                </tbody></table>
            </div>
          </div>
        )}

        {/* Bookings Tab */}
        {activeTab === 'bookings' && (
          <div className="animate-fade-in">
            <h2 className="text-xl font-bold text-white mb-6">All Bookings</h2>
            <div className="bg-dark-900 border border-dark-800 shadow-2xl rounded-2xl overflow-hidden overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-dark-800 bg-dark-800/50">
                    <th className="text-left p-4 text-xs font-bold text-dark-400 uppercase">ID</th>
                    <th className="text-left p-4 text-xs font-bold text-dark-400 uppercase">Customer</th>
                    <th className="text-left p-4 text-xs font-bold text-dark-400 uppercase">Vehicle</th>
                    <th className="text-left p-4 text-xs font-bold text-dark-400 uppercase">Dates</th>
                    <th className="text-left p-4 text-xs font-bold text-dark-400 uppercase">Total</th>
                    <th className="text-left p-4 text-xs font-bold text-dark-400 uppercase">Addons</th>
                    <th className="text-left p-4 text-xs font-bold text-dark-400 uppercase">Status</th>
                    <th className="text-left p-4 text-xs font-bold text-dark-400 uppercase">Payment</th>
                    <th className="text-right p-4 text-xs font-bold text-dark-400 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dark-800">
                  {bookings.map(b => (
                    <tr key={b.bookingId} className="hover:bg-dark-800/60 transition-colors">
                      <td className="p-4 text-dark-500 font-medium">#{b.bookingId}</td>
                      <td className="p-4"><p className="text-white font-bold">{b.customerName}</p></td>
                      <td className="p-4 text-white font-bold">{b.vehicleBrand} {b.vehicleModel}</td>
                      <td className="p-4 text-dark-400 font-medium text-xs">{b.pickupDate}<br />→ {b.dropDate}</td>
                      <td className="p-4"><p className="text-primary-400 font-bold">₹{b.totalPrice}</p>{b.promoCode && <p className="text-xs text-emerald-400">🎟️ {b.promoCode} (-₹{b.discountAmount})</p>}</td>
                      <td className="p-4 text-xs text-dark-400">{[b.insurance && '🛡️', b.gps && '📍', b.childSeat && '👶'].filter(Boolean).join(' ') || '—'}</td>
                      <td className="p-4"><span className={`px-2 py-1 rounded-full text-xs font-bold ${b.bookingStatus === 'BOOKED' ? 'text-emerald-400 bg-emerald-400/10' : b.bookingStatus === 'ACTIVE' ? 'text-orange-400 bg-orange-400/10' : b.bookingStatus === 'COMPLETED' ? 'text-blue-400 bg-blue-400/10' : 'text-red-400 bg-red-400/10'}`}>{b.bookingStatus === 'ACTIVE' ? 'CAR TAKEN' : b.bookingStatus}</span></td>
                      <td className="p-4">
                        <div className="flex flex-col gap-1 items-start">
                          <span className={`px-2 py-1 rounded-sm text-[10px] font-black uppercase tracking-widest ${b.paymentStatus === 'COMPLETED' ? 'text-emerald-400 bg-emerald-400/10' : b.paymentStatus === 'PENDING' ? 'text-orange-400 bg-orange-400/10' : 'text-dark-400 bg-dark-800'}`}>
                            {b.paymentStatus || 'N/A'}
                          </span>
                          <span className="text-[10px] font-bold text-dark-500 uppercase">{b.paymentMethod || 'N/A'}</span>
                          {b.paymentStatus === 'PENDING' && (
                            <button onClick={() => handleCompletePayment(b.paymentId)} className="mt-1 text-emerald-400 hover:text-white bg-emerald-400/10 hover:bg-emerald-500 text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded transition-colors shadow-lg">Mark Paid</button>
                          )}
                        </div>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex justify-end gap-2">
                          {/* Removed Car Tooked and Cancel buttons per request */}

                          {b.bookingStatus === 'ACTIVE' && (
                            <>
                              <button onClick={() => handleCompleteBooking(b.bookingId)} className="text-emerald-400 hover:text-emerald-300 text-xs font-bold bg-emerald-400/5 px-2 py-1 rounded whitespace-nowrap">Returned</button>
                            </>
                          )}
                          <button onClick={() => handleDeleteBooking(b.bookingId)} className="text-dark-500 hover:text-red-400 text-xs font-bold p-1" title="Delete Permanent">🗑️</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody></table>
              {bookings.length === 0 && <div className="p-8 text-center text-dark-500 font-medium">No bookings yet</div>}
            </div>
          </div>
        )}

        {/* Customers Tab */}
        {activeTab === 'customers' && (
          <div className="animate-fade-in">
            <h2 className="text-xl font-bold text-white mb-6">Customer Management</h2>
            <div className="bg-dark-900 border border-dark-800 shadow-2xl rounded-2xl overflow-hidden overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-dark-800 bg-dark-800/50">
                    <th className="text-left p-4 text-xs font-bold text-dark-400 uppercase">Customer</th>
                    <th className="text-left p-4 text-xs font-bold text-dark-400 uppercase">Contact</th>
                    <th className="text-left p-4 text-xs font-bold text-dark-400 uppercase">Profile Status</th>
                    <th className="text-left p-4 text-xs font-bold text-dark-400 uppercase">DL</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dark-800">
                  {customers.map(c => (
                    <tr key={c.id || c.customerId} className="hover:bg-dark-800/60 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 rounded-full overflow-hidden bg-dark-800 border border-dark-700 shadow-sm flex-shrink-0">
                            {c.profilePic ? <img src={c.profilePic} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center font-bold text-dark-500 uppercase">{c.name?.charAt(0)}</div>}
                          </div>
                          <div><p className="font-bold text-white">{c.name}</p><p className="text-[10px] font-black text-dark-500 uppercase">#{c.id || c.customerId}</p></div>
                        </div>
                      </td>
                      <td className="p-4"><p className="text-white font-medium text-sm">{c.email}</p><p className="text-dark-500 font-bold text-xs">{c.phone || '—'}</p></td>
                      <td className="p-4"><span className={`px-2 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${c.profileCompleted ? 'text-emerald-400 bg-emerald-400/10' : 'text-yellow-400 bg-yellow-400/10'}`}>{c.profileCompleted ? 'Completed' : 'Pending'}</span></td>
                      <td className="p-4">
                        <div className="flex gap-2 items-center">
                          {c.dlFront ? <img src={c.dlFront} alt="Front DL" className="w-12 h-8 object-cover rounded border border-dark-700 shadow-sm cursor-zoom-in hover:scale-[3] hover:z-50 origin-left transition-transform duration-300" /> : <span className="text-[10px] text-dark-500 font-black uppercase">No Front</span>}
                          {c.dlBack ? <img src={c.dlBack} alt="Back DL" className="w-12 h-8 object-cover rounded border border-dark-700 shadow-sm cursor-zoom-in hover:scale-[3] hover:z-50 origin-left transition-transform duration-300" /> : <span className="text-[10px] text-dark-500 font-black uppercase">No Back</span>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {customers.length === 0 && <div className="p-16 text-center text-dark-500 font-bold uppercase tracking-widest">No registered customers</div>}
            </div>
          </div>
        )}

        {/* Maintenance Tab */}
        {activeTab === 'maintenance' && (
          <div className="animate-fade-in">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-white">Maintenance Management</h2>
              <button onClick={() => setShowMaintenanceForm(true)} className="bg-primary-500 hover:bg-primary-400 text-white font-black py-2.5 px-6 rounded-xl transition-all shadow-lg shadow-primary-500/20 text-sm uppercase tracking-widest">+ Schedule</button>
            </div>
            {showMaintenanceForm && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-dark-950/80 backdrop-blur-xl p-4">
                <div className="bg-dark-900 border border-dark-800 rounded-3xl p-8 w-full max-w-md shadow-full-glow">
                  <div className="flex justify-between items-center mb-8 border-b border-dark-800 pb-5"><h3 className="text-xl font-black text-white uppercase tracking-tight">Schedule Service</h3><button onClick={() => setShowMaintenanceForm(false)} className="text-dark-400 hover:text-white p-2">✕</button></div>
                  <form onSubmit={handleMaintenanceSubmit} className="space-y-5">
                    <div><label className="block text-[10px] font-black uppercase tracking-widest text-dark-400 mb-2">Vehicle</label><select value={maintForm.vehicleId} onChange={e => setMaintForm(p => ({ ...p, vehicleId: e.target.value }))} className="input-field" required><option value="" className="bg-dark-900">Select Vehicle</option>{vehicles.map(v => <option key={v.vehicleId} value={v.vehicleId} className="bg-dark-900">{v.brand} {v.model}</option>)}</select></div>
                    <div><label className="block text-[10px] font-black uppercase tracking-widest text-dark-400 mb-2">Type</label><select value={maintForm.maintenanceType} onChange={e => setMaintForm(p => ({ ...p, maintenanceType: e.target.value }))} className="input-field"><option value="GENERAL_SERVICE" className="bg-dark-900">General Service</option><option value="OIL_CHANGE" className="bg-dark-900">Oil Change</option><option value="TIRE_ROTATION" className="bg-dark-900">Tire Rotation</option><option value="BRAKE_INSPECTION" className="bg-dark-900">Brake Inspection</option></select></div>
                    <div><label className="block text-[10px] font-black uppercase tracking-widest text-dark-400 mb-2">Date</label><input type="date" value={maintForm.scheduledDate} onChange={e => setMaintForm(p => ({ ...p, scheduledDate: e.target.value }))} className="input-field" required /></div>
                    <div><label className="block text-[10px] font-black uppercase tracking-widest text-dark-400 mb-2">Cost (₹)</label><input type="number" step="0.01" value={maintForm.cost} onChange={e => setMaintForm(p => ({ ...p, cost: e.target.value }))} className="input-field" /></div>
                    <div><label className="block text-[10px] font-black uppercase tracking-widest text-dark-400 mb-2">Description</label><textarea value={maintForm.description} onChange={e => setMaintForm(p => ({ ...p, description: e.target.value }))} className="input-field" rows={2} /></div>
                    <div className="flex gap-4 pt-6"><button type="button" onClick={() => setShowMaintenanceForm(false)} className="flex-1 py-4 rounded-xl text-xs font-black text-dark-400 bg-dark-800 hover:text-white transition-all uppercase tracking-widest">Cancel</button><button type="submit" className="flex-1 bg-primary-500 text-white font-black py-4 rounded-xl shadow-lg shadow-primary-500/20 uppercase tracking-widest">Confirm</button></div>
                  </form>
                </div>
              </div>
            )}
            <div className="bg-dark-900 border border-dark-800 shadow-2xl rounded-2xl overflow-hidden overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-dark-800 bg-dark-800/50">
                    <th className="text-left p-4 text-xs font-bold text-dark-400 uppercase">Vehicle</th>
                    <th className="text-left p-4 text-xs font-bold text-dark-400 uppercase">Type</th>
                    <th className="text-left p-4 text-xs font-bold text-dark-400 uppercase">Purpose</th>
                    <th className="text-left p-4 text-xs font-bold text-dark-400 uppercase">Date</th>
                    <th className="text-left p-4 text-xs font-bold text-dark-400 uppercase">Cost</th>
                    <th className="text-left p-4 text-xs font-bold text-dark-400 uppercase">Status</th>
                    <th className="text-right p-4 text-xs font-bold text-dark-400 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dark-800">
                  {maintenanceRecords.map(m => (
                    <tr key={m.id} className="hover:bg-dark-800/60 transition-colors">
                      <td className="p-4 font-bold text-white">{m.vehicleBrand} {m.vehicleModel}</td>
                      <td className="p-4 text-dark-400 text-xs font-black uppercase">
                        <span className="bg-dark-800 px-3 py-1 rounded-md border border-dark-700">{m.maintenanceType?.replace(/_/g, ' ')}</span>
                      </td>
                      <td className="p-4 text-dark-400 text-xs italic opacity-80">{m.description || '—'}</td>
                      <td className="p-4 text-dark-400 text-xs font-medium">
                        {m.scheduledDate}{m.completedDate && <><br /><span className="text-emerald-400 font-bold">DONE: {m.completedDate}</span></>}
                      </td>
                      <td className="p-4 font-bold text-white">₹{m.cost || '0'}</td>
                      <td className="p-4">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${m.status === 'COMPLETED' ? 'text-emerald-400 bg-emerald-400/10' : m.status === 'SCHEDULED' ? 'text-blue-400 bg-blue-400/10' : 'text-red-400 bg-red-400/10'}`}>{m.status}</span>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex justify-end gap-3">
                          {(m.status === 'SCHEDULED' || m.status === 'IN_PROGRESS') && (
                            <>
                              <button onClick={() => handleCompleteMaint(m.id)} className="text-emerald-400 hover:text-emerald-300 text-xs font-bold bg-emerald-400/5 px-2 py-1 rounded">Complete</button>
                              <button onClick={() => handleCancelMaint(m.id)} className="text-red-400 hover:text-red-300 text-xs font-bold bg-red-400/5 px-2 py-1 rounded">Cancel</button>
                            </>
                          )}
                          <button onClick={() => handleDeleteMaint(m.id)} className="text-dark-500 hover:text-red-400 p-1" title="Delete Permanent">🗑️</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Reports Tab */}
        {activeTab === 'reports' && report && (
          <div className="animate-fade-in space-y-8">
            <h2 className="text-xl font-bold text-white">Business Intelligence</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard title="Total Revenue" value={`₹${report.totalRevenue}`} icon="💰" color="purple" />
              <StatCard title="This Month" value={`₹${report.monthlyRevenue}`} icon="📊" color="primary" />
              <StatCard title="Avg Booking" value={`₹${report.averageBookingValue?.toFixed(0)}`} icon="📈" color="blue" />
              <StatCard title="Utilization" value={`${report.vehicleUtilizationRate?.toFixed(0)}%`} icon="🚗" color="emerald" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Monthly Revenue */}
              <div className="bg-dark-900 border border-dark-800 shadow-2xl rounded-2xl p-6">
                <h3 className="text-lg font-bold text-white mb-6 uppercase tracking-tight">Revenue Trend</h3>
                {report.monthlyRevenueData && <div className="space-y-4">{Object.entries(report.monthlyRevenueData).map(([month, rev]) => { const maxRev = Math.max(...Object.values(report.monthlyRevenueData).map(Number), 1); return (<div key={month} className="flex items-center gap-4"><span className="text-xs font-black text-dark-500 w-24 uppercase truncate">{month}</span><div className="flex-1 bg-dark-800 rounded-full h-8 overflow-hidden"><div className="bg-gradient-to-r from-primary-600 to-indigo-500 h-full rounded-full flex items-center justify-end px-3 transition-all duration-1000" style={{ width: `${Math.max((Number(rev) / maxRev) * 100, 10)}%` }}><span className="text-[10px] font-black text-white">₹{Number(rev).toLocaleString()}</span></div></div></div>); })}</div>}
              </div>
              {/* Bookings by Month */}
              <div className="bg-dark-900 border border-dark-800 shadow-2xl rounded-2xl p-6">
                <h3 className="text-lg font-bold text-white mb-6 uppercase tracking-tight">Booking Volume</h3>
                {report.bookingsByMonth && <div className="space-y-4">{Object.entries(report.bookingsByMonth).map(([month, count]) => { const maxC = Math.max(...Object.values(report.bookingsByMonth), 1); return (<div key={month} className="flex items-center gap-4"><span className="text-xs font-black text-dark-500 w-24 uppercase truncate">{month}</span><div className="flex-1 bg-dark-800 rounded-full h-8 overflow-hidden"><div className="bg-gradient-to-r from-blue-600 to-emerald-500 h-full rounded-full flex items-center justify-end px-3" style={{ width: `${Math.max((count / maxC) * 100, 10)}%` }}><span className="text-[10px] font-black text-white">{count}</span></div></div></div>); })}</div>}
              </div>
            </div>

            <div className="bg-dark-900 border border-dark-800 shadow-2xl rounded-2xl p-6">
              <h3 className="text-lg font-bold text-white mb-6 uppercase tracking-tight">Fleet Analytics</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <p className="text-xs font-black text-dark-400 uppercase tracking-widest mb-4">Brand Distribution</p>
                  {report.vehiclesByBrand && <div className="space-y-2">{Object.entries(report.vehiclesByBrand).map(([brand, count]) => (<div key={brand} className="flex justify-between items-center p-4 bg-dark-800 rounded-xl border border-dark-700/50"><span className="font-bold text-white text-sm">{brand}</span><span className="text-primary-400 font-black">{count} UNITS</span></div>))}</div>}
                </div>
                <div>
                  <p className="text-xs font-black text-dark-400 uppercase tracking-widest mb-4">Popular Demand</p>
                  <div className="flex flex-wrap gap-3">{report.popularVehicles?.map((v, i) => (<div key={i} className="bg-dark-800 px-4 py-3 rounded-xl border border-dark-700/50 flex flex-col items-center min-w-[100px]"><span className="text-[10px] font-black text-dark-400 uppercase mb-1 truncate max-w-[80px]">{v.name}</span><span className="text-xl font-black text-primary-400">{v.bookingCount}</span></div>))}</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Alerts Tab Removed as per request */}
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon, color }) => {
  const colors = { 
    primary: 'bg-primary-500/10 border-primary-500/20 text-primary-400', 
    accent: 'bg-dark-800 border-dark-700 text-white', 
    emerald: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400', 
    purple: 'bg-purple-500/10 border-purple-500/20 text-purple-400', 
    blue: 'bg-blue-500/10 border-blue-500/20 text-blue-400', 
    orange: 'bg-orange-500/10 border-orange-500/20 text-orange-400' 
  };
  return (
    <div className={`rounded-2xl p-5 border ${colors[color]} card-hover shadow-xl backdrop-blur-md`}>
      <div className="flex justify-between items-start">
        <div>
          <p className="text-xs font-black uppercase tracking-widest opacity-60">{title}</p>
          <p className="text-2xl font-black mt-1.5 tracking-tight">{value}</p>
        </div>
        <div className="text-3xl filter drop-shadow-[0_0_10px_rgba(255,255,255,0.2)]">{icon}</div>
      </div>
    </div>
  );
};

export default AdminDashboard;
