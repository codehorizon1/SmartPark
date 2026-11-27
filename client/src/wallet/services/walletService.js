
import api from "../../services/api";

const walletService = {
  async getWallet() {
    const response = await api.get("/wallet");
    return response.data;
  },

  async getTransactions() {
    const response = await api.get("/wallet/transactions");
    return response.data;
  },

  async addDemoCredit(amount) {
    const response = await api.post("/wallet/demo-credit", {
      amount,
    });
    return response.data;
  },
};

export default walletService;
