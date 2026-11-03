import axios from 'axios';
import { tokenStorage } from './tokenStorage';

const API_BASE_URL =
process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8080/api/v1';

const api = axios.create({
baseURL: API_BASE_URL,
timeout: 10000,
headers: {
'Content-Type': 'application/json',
},
});

// Attach the saved access token to every outgoing request.
api.interceptors.request.use(async (config) => {
const accessToken = await tokenStorage.getAccessToken();

if (accessToken) {
config.headers.Authorization = `Bearer ${accessToken}`;
}

return config;
});

export default api;
