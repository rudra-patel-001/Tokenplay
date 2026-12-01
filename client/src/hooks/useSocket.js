import { useCallback, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { getAuthToken, isMockMode } from '../api/http';
import { mockSocket } from '../api/mock/mockSocket';

let sharedRealSocket = null;

export function useSocket() {
  const [connected, setConnected] = useState(false);
  const [reconnecting, setReconnecting] = useState(false);
  const mockMode = isMockMode();
  const socketRef = useRef(null);

  useEffect(() => {
    if (mockMode) {
      mockSocket.connect();
      setConnected(true);
      setReconnecting(false);
      socketRef.current = mockSocket;
      return;
    }

    if (!sharedRealSocket) {
      sharedRealSocket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:4000', {
        auth: { token: getAuthToken() },
        reconnection: true,
        reconnectionDelay: 1000,
      });
    }

    socketRef.current = sharedRealSocket;
    setConnected(sharedRealSocket.connected);

    const onConnect = () => {
      setConnected(true);
      setReconnecting(false);
    };
    const onDisconnect = () => {
      setConnected(false);
      setReconnecting(true);
    };

    sharedRealSocket.on('connect', onConnect);
    sharedRealSocket.on('disconnect', onDisconnect);

    return () => {
      sharedRealSocket?.off('connect', onConnect);
      sharedRealSocket?.off('disconnect', onDisconnect);
    };
  }, [mockMode]);

  const subscribe = useCallback((event, handler) => {
    const target = socketRef.current || (isMockMode() ? mockSocket : sharedRealSocket);
    if (!target) return () => {};
    target.on(event, handler);
    return () => target.off(event, handler);
  }, []);

  return { connected, reconnecting, subscribe };
}