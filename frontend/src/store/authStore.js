import { create } from 'zustand';
import { getMe } from '../api/auth';

const useAuthStore = create((set) => ({
  user: null,
  token: localStorage.getItem('token') || null,
  isLoggedIn: !!localStorage.getItem('token'),
  loading: true,

  setAuth: (user, token) => {
    localStorage.setItem('token', token);
    set({ user, token, isLoggedIn: true, loading: false });
  },

  logout: () => {
    localStorage.removeItem('token');
    set({ user: null, token: null, isLoggedIn: false, loading: false });
  },

  loadUser: async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        set({ loading: false });
        return;
      }
      const res = await getMe();
      set({ user: res.data, isLoggedIn: true, loading: false });
    } catch (err) {
      localStorage.removeItem('token');
      set({ user: null, token: null, isLoggedIn: false, loading: false });
    }
  },

  updateUser: (userData) => set((state) => ({ user: { ...state.user, ...userData } })),
}));

export default useAuthStore;
