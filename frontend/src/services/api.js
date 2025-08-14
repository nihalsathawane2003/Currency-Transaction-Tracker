import axios from 'axios';

const API_URL = 'http://localhost:4000';

export const api = {
  getTransactions: () => axios.get(`${API_URL}/transactions`),
  getSummary: () => axios.get(`${API_URL}/summary`),
  addTransaction: (data) => axios.post(`${API_URL}/transactions`, data),
};
