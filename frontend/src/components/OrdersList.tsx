'use client';

import React, { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useStoreSelectionStore } from '../store/useStoreSelectionStore';
import { useSocket } from '../hooks/useSocket';
import { Order, OrdersResponse, OrderStatus } from '../types';
import { Layers, Clock, ArrowRight, RefreshCw, AlertCircle } from 'lucide-react';

export default function OrdersList() {
  const selectedStoreId = useStoreSelectionStore((state) => state.selectedStoreId);
  const [page, setPage] = useState(1);
  const limit = 5;

  useEffect(() => {
    setPage(1);
  }, [selectedStoreId]);

  const queryClient = useQueryClient();
  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000';

  const { data, isLoading, isError, error, refetch } = useQuery<OrdersResponse>({
    queryKey: ['orders', selectedStoreId, page],
    queryFn: async () => {
      const res = await fetch(
        `${backendUrl}/api/orders?store_id=${selectedStoreId}&page=${page}&limit=${limit}`
      );
      if (!res.ok) {
        throw new Error('Failed to load orders from backend');
      }
      return res.json();
    },
  });

  useSocket({
    storeId: selectedStoreId,
    onOrderCreated: (newOrder) => {
      if (page === 1) {
        queryClient.setQueryData<OrdersResponse>(['orders', selectedStoreId, 1], (old) => {
          if (!old) return old;
          const updatedData = [newOrder, ...old.data].slice(0, limit);
          return {
            ...old,
            data: updatedData,
            meta: {
              ...old.meta,
              totalOrders: old.meta.totalOrders + 1,
              totalPages: Math.ceil((old.meta.totalOrders + 1) / limit),
            },
          };
        });
      } else {
        queryClient.invalidateQueries({ queryKey: ['orders', selectedStoreId] });
      }
    },
    onOrderUpdated: (updatedOrder) => {
      queryClient.setQueriesData<OrdersResponse>(
        { queryKey: ['orders', selectedStoreId] },
        (old) => {
          if (!old) return old;
          return {
            ...old,
            data: old.data.map((order) => (order.id === updatedOrder.id ? updatedOrder : order)),
          };
        }
      );
    },
  });

  const statusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: OrderStatus }) => {
      const res = await fetch(`${backendUrl}/api/orders/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        throw new Error('Failed to update status');
      }
      return res.json();
    },
    onMutate: async (variables) => {
      await queryClient.cancelQueries({ queryKey: ['orders', selectedStoreId] });
      const previousOrders = queryClient.getQueryData(['orders', selectedStoreId, page]);

      queryClient.setQueryData<OrdersResponse>(['orders', selectedStoreId, page], (old) => {
        if (!old) return old;
        return {
          ...old,
          data: old.data.map((order) =>
            order.id === variables.id ? { ...order, status: variables.status } : order
          ),
        };
      });

      return { previousOrders };
    },
    onError: (err, variables, context) => {
      if (context?.previousOrders) {
        queryClient.setQueryData(['orders', selectedStoreId, page], context.previousOrders);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['orders', selectedStoreId, page] });
    },
  });

  const handleAdvanceStatus = (order: Order) => {
    if (order.status === 'PLACED') {
      statusMutation.mutate({ id: order.id, status: 'PREPARING' });
    } else if (order.status === 'PREPARING') {
      statusMutation.mutate({ id: order.id, status: 'COMPLETED' });
    }
  };

  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case 'PLACED':
        return <span className="badge badge-placed">Placed</span>;
      case 'PREPARING':
        return <span className="badge badge-preparing">Preparing</span>;
      case 'COMPLETED':
        return <span className="badge badge-completed">Completed</span>;
      default:
        return <span className="badge">{status}</span>;
    }
  };

  if (isLoading) {
    return (
      <div className="card-container">
        <h2 className="card-title">Active Orders</h2>
        <div className="shimmer-container">
          <div className="shimmer-row"></div>
          <div className="shimmer-row"></div>
          <div className="shimmer-row"></div>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="card-container">
        <h2 className="card-title">Active Orders</h2>
        <div className="alert-box alert-error">
          <AlertCircle size={16} />
          <span>Error loading orders: {(error as Error).message}</span>
        </div>
        <button onClick={() => refetch()} className="btn btn-secondary btn-block mt-4">
          <RefreshCw size={14} className="mr-2" /> Retry
        </button>
      </div>
    );
  }

  const orders = data?.data || [];
  const meta = data?.meta || { totalOrders: 0, totalPages: 1, currentPage: 1, limit: 5 };

  return (
    <div className="card-container">
      <div className="card-header-flex">
        <h2 className="card-title">
          <Layers size={20} className="title-icon" /> Active Orders
        </h2>
        <button onClick={() => refetch()} className="btn-icon-link" title="Refresh list">
          <RefreshCw size={16} />
        </button>
      </div>

      {orders.length === 0 ? (
        <div className="empty-state-box py-12">
          <p className="text-secondary text-center">No orders active for this store currently.</p>
        </div>
      ) : (
        <div className="orders-cards-list">
          {orders.map((order) => (
            <div key={order.id} className="order-item-card">
              <div className="card-order-meta">
                <span className="order-id-hash">ID: {order.id.slice(0, 8)}...</span>
                <span className="order-date-time">
                  <Clock size={12} className="mr-1" />
                  {new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>

              <div className="order-details-flex">
                <div className="order-items-summary">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="item-qty-row">
                      <span className="item-qty-bullet">{item.qty}x</span>
                      <span className="item-name-label">{item.item_id.replace('item_', 'Item ')}</span>
                    </div>
                  ))}
                </div>

                <div className="order-pricing-summary">
                  <span className="order-total-lbl">Total Amount</span>
                  <span className="order-price-val">${order.total_amount.toFixed(2)}</span>
                </div>
              </div>

              <div className="order-action-footer">
                <div className="status-badge-container">{getStatusBadge(order.status)}</div>

                {order.status !== 'COMPLETED' && (
                  <button
                    onClick={() => handleAdvanceStatus(order)}
                    disabled={statusMutation.isPending}
                    className="btn btn-secondary btn-sm btn-icon"
                  >
                    <span>
                      {order.status === 'PLACED' ? 'Start Preparing' : 'Mark Completed'}
                    </span>
                    <ArrowRight size={14} className="ml-1" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {meta.totalPages > 1 && (
        <div className="pagination-wrapper">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="btn btn-secondary btn-sm"
          >
            Prev
          </button>
          <span className="pagination-text">
            Page {page} of {meta.totalPages} ({meta.totalOrders} total orders)
          </span>
          <button
            onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
            disabled={page === meta.totalPages}
            className="btn btn-secondary btn-sm"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
