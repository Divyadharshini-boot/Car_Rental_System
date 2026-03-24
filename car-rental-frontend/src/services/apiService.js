import API from './api';

export const authService = {
  login: (data) => API.post('/auth/login', data),
  register: (data) => API.post('/auth/register', data),
};

export const vehicleService = {
  getAll: () => API.get('/vehicles'),
  getById: (id) => API.get(`/vehicles/${id}`),
  create: (data) => API.post('/vehicles', data),
  update: (id, data) => API.put(`/vehicles/${id}`, data),
  delete: (id) => API.delete(`/vehicles/${id}`),
  getAvailable: (pickupDate, dropDate) =>
    API.get(`/vehicles/available?pickupDate=${pickupDate}&dropDate=${dropDate}`),
  search: (params) => API.get('/vehicles/search', { params }),
};

export const bookingService = {
  create: (data) => API.post('/bookings', data),
  getAll: () => API.get('/bookings'),
  getById: (id) => API.get(`/bookings/${id}`),
  getByCustomer: (customerId) => API.get(`/bookings/customer/${customerId}`),
  cancel: (id) => API.put(`/bookings/${id}/cancel`),
  take: (id) => API.put(`/bookings/${id}/take`),
  complete: (id) => API.put(`/bookings/${id}/complete`),
  calculatePrice: (params) => API.get('/bookings/calculate-price', { params }),
  delete: (id) => API.delete(`/bookings/${id}`),
};

export const paymentService = {
  process: (data) => API.post('/payments', data),
  complete: (id) => API.put(`/payments/${id}/complete`),
  getAll: () => API.get('/payments'),
  getByBooking: (bookingId) => API.get(`/payments/booking/${bookingId}`),
};

export const customerService = {
  getAll: () => API.get('/customers'),
  getById: (id) => API.get(`/customers/${id}`),
  updateProfile: (id, data) => API.put(`/customers/${id}/profile`, data),
};

export const dashboardService = {
  getStats: () => API.get('/dashboard/stats'),
};

export const promoCodeService = {
  getAll: () => API.get('/promo-codes'),
  create: (data) => API.post('/promo-codes', data),
  update: (id, data) => API.put(`/promo-codes/${id}`, data),
  delete: (id) => API.delete(`/promo-codes/${id}`),
  validate: (code, amount) => API.post('/promo-codes/validate', { code, amount }),
};

export const maintenanceService = {
  getAll: () => API.get('/maintenance'),
  getByVehicle: (vehicleId) => API.get(`/maintenance/vehicle/${vehicleId}`),
  schedule: (data) => API.post('/maintenance', data),
  complete: (id) => API.put(`/maintenance/${id}/complete`),
  cancel: (id) => API.put(`/maintenance/${id}/cancel`),
  delete: (id) => API.delete(`/maintenance/${id}`),
};

export const reportService = {
  getReport: () => API.get('/reports'),
};

export const notificationService = {
  getUnread: () => API.get('/notifications/unread'),
  markAsRead: (id) => API.put(`/notifications/${id}/read`),
  acknowledge: (id) => API.post(`/notifications/${id}/acknowledge`),
};
