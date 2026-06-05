'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { BarChart3, TrendingUp, Award, Archive, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import { DailyOrdersAnalytic, StoreRevenueAnalytic, TopItemAnalytic } from '../types';

export default function AnalyticsDashboard() {
  const queryClient = useQueryClient();
  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000';
  const [archiveSuccess, setArchiveSuccess] = useState('');
  const [archiveError, setArchiveError] = useState('');

  // Fetch Daily Orders
  const dailyQuery = useQuery<DailyOrdersAnalytic[]>({
    queryKey: ['analytics', 'daily'],
    queryFn: async () => {
      const res = await fetch(`${backendUrl}/api/analytics/orders-per-day`);
      if (!res.ok) throw new Error('Failed to fetch daily orders');
      const data = await res.json();
      return data.data;
    },
  });

  // Fetch Revenue Per Store
  const revenueQuery = useQuery<StoreRevenueAnalytic[]>({
    queryKey: ['analytics', 'revenue'],
    queryFn: async () => {
      const res = await fetch(`${backendUrl}/api/analytics/revenue-per-store`);
      if (!res.ok) throw new Error('Failed to fetch store revenues');
      const data = await res.json();
      return data.data;
    },
  });

  // Fetch Top Items
  const itemsQuery = useQuery<TopItemAnalytic[]>({
    queryKey: ['analytics', 'top-items'],
    queryFn: async () => {
      const res = await fetch(`${backendUrl}/api/analytics/top-items`);
      if (!res.ok) throw new Error('Failed to fetch top selling items');
      const data = await res.json();
      return data.data;
    },
  });

  // Mutate Archival Job
  const archiveMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch(`${backendUrl}/api/archive-old-orders`, {
        method: 'POST',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Archival process failed');
      return data;
    },
    onSuccess: (data) => {
      setArchiveSuccess(data.message || 'Archival process finished successfully.');
      setArchiveError('');
      // Invalidate analytics queries to re-compile charts
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
      // Invalidate active orders lists as well
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
    onError: (err: Error) => {
      setArchiveError(err.message || 'Error occurred during archiving.');
      setArchiveSuccess('');
    },
  });

  const handleArchive = () => {
    setArchiveSuccess('');
    setArchiveError('');
    archiveMutation.mutate();
  };

  const handleRefresh = () => {
    dailyQuery.refetch();
    revenueQuery.refetch();
    itemsQuery.refetch();
  };

  // Find max values to scale CSS bar graphs
  const maxRevenue = Math.max(...(revenueQuery.data?.map((r) => r.revenue) || [100]), 100);
  const maxItemQty = Math.max(...(itemsQuery.data?.map((i) => i.qty) || [10]), 10);
  const maxDailyOrders = Math.max(...(dailyQuery.data?.map((d) => d.count) || [5]), 5);

  const isDataLoading = dailyQuery.isLoading || revenueQuery.isLoading || itemsQuery.isLoading;
  const isDataError = dailyQuery.isError || revenueQuery.isError || itemsQuery.isError;

  if (isDataLoading) {
    return (
      <div className="card-container">
        <h2 className="card-title">Analytics Dashboard</h2>
        <div className="shimmer-container">
          <div className="shimmer-row" style={{ height: '150px' }}></div>
          <div className="shimmer-row"></div>
        </div>
      </div>
    );
  }

  if (isDataError) {
    return (
      <div className="card-container">
        <h2 className="card-title">Analytics Dashboard</h2>
        <div className="alert-box alert-error">
          <AlertCircle size={16} />
          <span>Error compiling store metrics. Please check server connection.</span>
        </div>
        <button onClick={handleRefresh} className="btn btn-secondary btn-block mt-4">
          <RefreshCw size={14} className="mr-2" /> Retry Fetch
        </button>
      </div>
    );
  }

  return (
    <div className="analytics-layout-grid">
      {/* 1. Daily Orders Chart */}
      <div className="card-container span-cols-2">
        <div className="card-header-flex">
          <h2 className="card-title">
            <TrendingUp size={20} className="title-icon" /> Orders Per Day
          </h2>
          <button onClick={handleRefresh} className="btn-icon-link" title="Reload charts">
            <RefreshCw size={16} />
          </button>
        </div>
        {dailyQuery.data?.length === 0 ? (
          <div className="empty-state-box">
            <p>No historical orders recorded yet.</p>
          </div>
        ) : (
          <div className="analytics-bar-chart">
            {dailyQuery.data?.map((d) => {
              const heightPct = (d.count / maxDailyOrders) * 100;
              return (
                <div key={d.date} className="bar-column-wrapper">
                  <div className="bar-value-lbl">{d.count}</div>
                  <div className="bar-column">
                    <div
                      className="bar-column-fill color-blue"
                      style={{ height: `${heightPct}%` }}
                    ></div>
                  </div>
                  <div className="bar-label">{d.date.slice(5)}</div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 2. Archival Trigger Panel */}
      <div className="card-container">
        <h2 className="card-title">
          <Archive size={20} className="title-icon" /> Data Archival
        </h2>
        <p className="text-secondary text-sm mb-4">
          Move database records older than 30 days to the archived database storage. This runs as an atomic transaction.
        </p>

        {archiveSuccess && (
          <div className="alert-box alert-success mb-4">
            <CheckCircle2 size={16} />
            <span>{archiveSuccess}</span>
          </div>
        )}

        {archiveError && (
          <div className="alert-box alert-error mb-4">
            <AlertCircle size={16} />
            <span>{archiveError}</span>
          </div>
        )}

        <button
          onClick={handleArchive}
          disabled={archiveMutation.isPending}
          className="btn btn-primary btn-block"
        >
          {archiveMutation.isPending ? 'Running Archival Job...' : 'Archive Old Orders (>30 Days)'}
        </button>
      </div>

      {/* 3. Revenue per Store */}
      <div className="card-container">
        <h2 className="card-title">
          <BarChart3 size={20} className="title-icon" /> Revenue Per Store
        </h2>
        <div className="analytics-progress-list">
          {revenueQuery.data?.length === 0 ? (
            <div className="empty-state-box">
              <p>No revenue records accumulated.</p>
            </div>
          ) : (
            revenueQuery.data?.map((r) => {
              const pct = (r.revenue / maxRevenue) * 100;
              const storeName =
                r.store_id === 'store_A'
                  ? 'Store A'
                  : r.store_id === 'store_B'
                  ? 'Store B'
                  : r.store_id === 'store_C'
                  ? 'Store C'
                  : r.store_id;

              return (
                <div key={r.store_id} className="progress-item-wrapper">
                  <div className="progress-item-labels">
                    <span className="progress-lbl-name">{storeName}</span>
                    <span className="progress-lbl-val">${r.revenue.toFixed(2)}</span>
                  </div>
                  <div className="progress-bar-track">
                    <div
                      className="progress-bar-fill color-purple"
                      style={{ width: `${pct}%` }}
                    ></div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* 4. Top 5 Items */}
      <div className="card-container">
        <h2 className="card-title">
          <Award size={20} className="title-icon" /> Top 5 Selling Items
        </h2>
        <div className="analytics-progress-list">
          {itemsQuery.data?.length === 0 ? (
            <div className="empty-state-box">
              <p>No item sales counts.</p>
            </div>
          ) : (
            itemsQuery.data?.map((item) => {
              const pct = (item.qty / maxItemQty) * 100;
              const itemName =
                item.item_id === 'item_1'
                  ? 'Classic Burger'
                  : item.item_id === 'item_2'
                  ? 'Pepperoni Pizza'
                  : item.item_id === 'item_3'
                  ? 'French Fries'
                  : item.item_id === 'item_4'
                  ? 'Coca Cola'
                  : item.item_id === 'item_5'
                  ? 'Caesar Salad'
                  : item.item_id.replace('item_', 'Item ');

              return (
                <div key={item.item_id} className="progress-item-wrapper">
                  <div className="progress-item-labels">
                    <span className="progress-lbl-name">{itemName}</span>
                    <span className="progress-lbl-val">{item.qty} units</span>
                  </div>
                  <div className="progress-bar-track">
                    <div
                      className="progress-bar-fill color-green"
                      style={{ width: `${pct}%` }}
                    ></div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
