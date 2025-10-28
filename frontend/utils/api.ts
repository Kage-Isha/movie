import axios, { AxiosError } from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response) {
      // Server responded with error status
      const message = (error.response.data as any)?.message || error.message;
      console.error('API Error:', message);
    } else if (error.request) {
      // Request made but no response
      console.error('Network Error: No response from server');
    } else {
      console.error('Error:', error.message);
    }
    return Promise.reject(error);
  }
);

// Areas
export const areasAPI = {
  getAll: () => api.get('/areas/?page_size=1000'),
  getById: (id: number) => api.get(`/areas/${id}/`),
  create: (data: any) => api.post('/areas/', data),
  update: (id: number, data: any) => api.put(`/areas/${id}/`, data),
  delete: (id: number) => api.delete(`/areas/${id}/`),
  getCinemaHalls: (id: number) => api.get(`/areas/${id}/cinema_halls/`),
};

// Cinema Halls
export const cinemaHallsAPI = {
  getAll: () => api.get('/cinema-halls/?page_size=1000'),
  getById: (id: number) => api.get(`/cinema-halls/${id}/`),
  create: (data: any) => api.post('/cinema-halls/', data),
  update: (id: number, data: any) => api.put(`/cinema-halls/${id}/`, data),
  delete: (id: number) => api.delete(`/cinema-halls/${id}/`),
  getScreens: (id: number) => api.get(`/cinema-halls/${id}/screens/`),
};

// Screens
export const screensAPI = {
  getAll: () => api.get('/screens/?page_size=1000'),
  getById: (id: number) => api.get(`/screens/${id}/`),
  create: (data: any) => api.post('/screens/', data),
  update: (id: number, data: any) => api.put(`/screens/${id}/`, data),
  delete: (id: number) => api.delete(`/screens/${id}/`),
  getSeats: (id: number) => api.get(`/screens/${id}/seats/`),
  generateSeats: (id: number) => api.post(`/screens/${id}/generate_seats/`),
};

// Movies
export const moviesAPI = {
  getAll: () => api.get('/movies/?page_size=1000'),
  getById: (id: number) => api.get(`/movies/${id}/`),
  create: (data: any) => {
    const config = data instanceof FormData ? {
      headers: { 'Content-Type': 'multipart/form-data' }
    } : {};
    return api.post('/movies/', data, config);
  },
  update: (id: number, data: any) => {
    const config = data instanceof FormData ? {
      headers: { 'Content-Type': 'multipart/form-data' }
    } : {};
    return api.put(`/movies/${id}/`, data, config);
  },
  delete: (id: number) => api.delete(`/movies/${id}/`),
  getShows: (id: number) => api.get(`/movies/${id}/shows/`),
};

// Shows
export const showsAPI = {
  getAll: () => api.get('/shows/?page_size=1000'),
  getById: (id: number) => api.get(`/shows/${id}/`),
  create: (data: any) => api.post('/shows/', data),
  update: (id: number, data: any) => api.put(`/shows/${id}/`, data),
  delete: (id: number) => api.delete(`/shows/${id}/`),
  getAvailableSeats: (id: number) => api.get(`/shows/${id}/available_seats/`),
  getBookings: (id: number) => api.get(`/shows/${id}/bookings/`),
};

// Bookings
export const bookingsAPI = {
  getAll: () => api.get('/bookings/'),
  getById: (id: number) => api.get(`/bookings/${id}/`),
  create: (data: any) => api.post('/bookings/', data),
  update: (id: number, data: any) => api.put(`/bookings/${id}/`, data),
  delete: (id: number) => api.delete(`/bookings/${id}/`),
  confirm: (id: number) => api.post(`/bookings/${id}/confirm/`),
  cancel: (id: number) => api.post(`/bookings/${id}/cancel/`),
};

// Discounts
export const discountsAPI = {
  getAll: () => api.get('/discounts/'),
  getById: (id: number) => api.get(`/discounts/${id}/`),
  create: (data: any) => api.post('/discounts/', data),
  update: (id: number, data: any) => api.put(`/discounts/${id}/`, data),
  delete: (id: number) => api.delete(`/discounts/${id}/`),
  getActive: () => api.get('/discounts/active/'),
  apply: (id: number, price: number) => api.post(`/discounts/${id}/apply/`, { price }),
};

// Special Offers
export const specialOffersAPI = {
  getAll: () => api.get('/special-offers/'),
  getById: (id: number) => api.get(`/special-offers/${id}/`),
  create: (data: any) => api.post('/special-offers/', data),
  update: (id: number, data: any) => api.put(`/special-offers/${id}/`, data),
  delete: (id: number) => api.delete(`/special-offers/${id}/`),
  getActive: () => api.get('/special-offers/active/'),
  getToday: () => api.get('/special-offers/today/'),
};

export default api;
