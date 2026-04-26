"use client";
import React, { createContext, useContext, useEffect } from 'react';
import { socket } from '@/services/socketClient';
import { useAuth } from './AuthContext';

const SocketContext = createContext<{ connected: boolean }>({ connected: false });

export const SocketProvider = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, user } = useAuth();

  useEffect(() => {
    if (isAuthenticated && user?.id) {
      if (!socket.connected) {
         socket.connect(); // Note: withCredentials is true, cookies are intrinsically attached
      }

      socket.on('connect', () => {
        console.log("Socket connected naturally with session.");
      });

      // Cleanup
      return () => {
        socket.disconnect();
      };
    } else {
      socket.disconnect();
    }
  }, [isAuthenticated, user?.id]);

  return (
    <SocketContext.Provider value={{ connected: socket.connected }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocketContext = () => useContext(SocketContext);
