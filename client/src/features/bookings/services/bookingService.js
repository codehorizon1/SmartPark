
import api from "../../../services/api";

const bookingService = {
  async createBooking(bookingData) {
    const response = await api.post("/bookings", bookingData);
    return response.data;
  },

  async getBookingHistory() {
    const response = await api.get("/bookings");
    return response.data;
  },

  async getBookingById(bookingId) {
    const response = await api.get(`/bookings/${bookingId}`);
    return response.data;
  },

  async cancelBooking(bookingId) {
    const response = await api.patch(`/bookings/${bookingId}/cancel`);
    return response.data;
  },
};

export default bookingService;
