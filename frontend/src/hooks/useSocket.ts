'use client';

import { useEffect, useState, useRef } from 'react';
import { socket } from '../lib/socket';
import { useNotificationStore } from '../store/useNotificationStore';
import { Order } from '../types';

interface UseSocketProps {
  storeId: string;
  onOrderCreated?: (order: Order) => void;
  onOrderUpdated?: (order: Order) => void;
}

export function useSocket({ storeId, onOrderCreated, onOrderUpdated }: UseSocketProps) {
  const [isConnected, setIsConnected] = useState(false);
  const addNotification = useNotificationStore((state) => state.addNotification);

  const onOrderCreatedRef = useRef(onOrderCreated);
  const onOrderUpdatedRef = useRef(onOrderUpdated);

  useEffect(() => {
    onOrderCreatedRef.current = onOrderCreated;
    onOrderUpdatedRef.current = onOrderUpdated;
  });

  useEffect(() => {
    const handleOrderCreated = (order: Order) => {
      addNotification(`New order placed: $${order.total_amount.toFixed(2)}`, 'success');
      if (onOrderCreatedRef.current) {
        onOrderCreatedRef.current(order);
      }
    };

    const handleOrderUpdated = (order: Order) => {
      addNotification(`Order status updated to ${order.status}`, 'info');
      if (onOrderUpdatedRef.current) {
        onOrderUpdatedRef.current(order);
      }
    };

    socket.on('ORDER_CREATED', handleOrderCreated);
    socket.on('ORDER_UPDATED', handleOrderUpdated);

    return () => {
      socket.off('ORDER_CREATED', handleOrderCreated);
      socket.off('ORDER_UPDATED', handleOrderUpdated);
    };
  }, [storeId, addNotification]);

  return { isConnected };
}
