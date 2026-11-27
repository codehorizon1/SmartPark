
import api from "./api";
import { auth, googleProvider } from "../firebase";
import { signInWithPopup, signOut } from "firebase/auth";

const TOKEN_KEY = "smartpark_token";
const USER_KEY = "smartpark_user";

const saveSession = (data) => {
  if (!data?.token || !data?.user) {
    throw new Error("Invalid authentication response.");
  }

  sessionStorage.setItem(TOKEN_KEY, data.token);
  sessionStorage.setItem(USER_KEY, JSON.stringify(data.user));

  return data;
};

const authService = {
  async register(userData) {
    const response = await api.post("/auth/register", userData);
    return saveSession(response.data);
  },

  async login(credentials) {
    const response = await api.post("/auth/login", credentials);
    return saveSession(response.data);
  },

  async loginWithGoogle() {
    const result = await signInWithPopup(auth, googleProvider);
    const idToken = await result.user.getIdToken();

    try {
      const response = await api.post("/auth/google", { idToken });
      return saveSession(response.data);
    } catch (error) {
      await signOut(auth);
      throw error;
    }
  },

  async getProfile() {
    const response = await api.get("/auth/me");
    sessionStorage.setItem(USER_KEY, JSON.stringify(response.data.user));
    return response.data;
  },

  async updateProfile(profileData) {
    const response = await api.patch("/auth/me", profileData);
    sessionStorage.setItem(USER_KEY, JSON.stringify(response.data.user));
    return response.data;
  },

  async logout() {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
    await signOut(auth);
  },

  getToken() {
    return sessionStorage.getItem(TOKEN_KEY);
  },

  getUser() {
    const user = sessionStorage.getItem(USER_KEY);
    return user ? JSON.parse(user) : null;
  },

  isLoggedIn() {
    return Boolean(sessionStorage.getItem(TOKEN_KEY));
  },
};

export { authService };
export default authService;
