import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { useDispatch, useSelector } from 'react-redux';
import { liveUpdateCoins } from '../store/cryptoSlice';
import toast from 'react-hot-toast';

export function useSocket() {
  const dispatch  = useDispatch();
  const socketRef = useRef(null);
  const { user }  = useSelector((s) => s.auth);

  useEffect(() => {
    const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';
    socketRef.current = io(SOCKET_URL, { transports: ['websocket', 'polling'] });

    socketRef.current.on('connect', () => {
      console.log('[Socket] Connected:', socketRef.current.id);
    });

    socketRef.current.on('priceUpdate', (data) => {
      dispatch(liveUpdateCoins(data));
    });

    socketRef.current.on('disconnect', () => {
      console.log('[Socket] Disconnected');
    });

    return () => {
      socketRef.current?.disconnect();
    };
  }, [dispatch]);

  // Price alert listener
  useEffect(() => {
    if (!socketRef.current || !user?._id) return;
    const eventName = `alert_${user._id}`;

    socketRef.current.on(eventName, (data) => {
      // Browser notification
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(`Price Alert: ${data.name}`, {
          body: `${data.name} price ${data.type === 'above' ? 'rose above' : 'dropped below'} $${data.targetPrice.toLocaleString()}. Now: $${data.livePrice.toLocaleString()}`,
        });
      }

      // In-app toast — plain string, no JSX
      toast.success(
        `${data.name} alert! Price ${data.type === 'above' ? '↑ above' : '↓ below'} $${data.targetPrice.toLocaleString()} — now $${data.livePrice.toLocaleString()}`,
        { duration: 8000, icon: '🔔' }
      );
    });

    // Request browser notification permission
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }

    return () => {
      socketRef.current?.off(eventName);
    };
  }, [user]);

  return socketRef;
}
