'use client';

import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { apiRequest } from '@/lib/client-api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState({ name: 'Roshini & Shaveen', email: 'Homecoming Studio' });
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
    setTimeout(() => {
      setToast(null);
    }, 3600);
  }, []);

  useEffect(() => {
    apiRequest('/api/auth/me')
      .then((res) => {
        if (res.user) setUser(res.user);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <AuthContext.Provider value={{ user, setUser, loading, showToast }}>
      {children}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm">
          <div
            className={`px-4 py-3 rounded-2xl shadow-lg border text-sm font-medium flex items-center gap-2.5 ${
              toast.type === 'error'
                ? 'bg-[#762D46] text-white border-[#5B1F34]'
                : 'bg-white text-[#3B1E28] border-[#D6B77A]'
            }`}
          >
            <span
              className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                toast.type === 'error' ? 'bg-[#F8E8EC]' : 'bg-[#D6B77A]'
              }`}
            />
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
