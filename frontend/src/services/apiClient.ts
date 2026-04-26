import axios from 'axios';

const baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

// Create a configured Axios instance
export const apiClient = axios.create({
  baseURL,
  withCredentials: true, // Crucial for instructing browser to attach standard HTTPOnly cookies universally
  headers: {
    'Content-Type': 'application/json',
  },
});

export default apiClient;
