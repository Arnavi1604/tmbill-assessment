'use client';

import React, { useState, useEffect } from 'react';
import { useStoreSelectionStore } from '../store/useStoreSelectionStore';
import { socket } from '../lib/socket';
import CreateOrderForm from '../components/CreateOrderForm';
import OrdersList from '../components/OrdersList';
import AnalyticsDashboard from '../components/AnalyticsDashboard';
import { ShieldCheck, ShieldAlert } from 'lucide-react';

const STORES = [
  { id: 'store_A', name: 'Downtown Kitchen (Store A)' },
  { id: 'store_B', name: 'Uptown Bistro (Store B)' },
  { id: 'store_C', name: 'Express Cafe (Store C)' },
];

export default function Home() {
  const { selectedStoreId, setSelectedStoreId } = useStoreSelectionStore();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'analytics'>('dashboard');
  const [socketConnected, setSocketConnected] = useState(socket.connected);

  useEffect(() => {
    socket.connect();

    const onConnect = () => {
      setSocketConnected(true);
      socket.emit('join_store', selectedStoreId);
    };

    const onDisconnect = () => {
      setSocketConnected(false);
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);

    if (socket.connected) {
      socket.emit('join_store', selectedStoreId);
    }

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
    };
  }, [selectedStoreId]);



  return (
    <main className="app-container">
      <header className="app-header">
        <div className="app-title-group">
          <h1>Multi-Store Order Management System</h1>
          <p>Store Management Dashboard</p>
        </div>

        <div className="store-selector-group">
          {socketConnected ? (
            <span className="badge badge-completed flex items-center gap-1">
              <ShieldCheck size={12} className="mr-1" /> WebSocket Connected
            </span>
          ) : (
            <span className="badge badge-placed flex items-center gap-1">
              <ShieldAlert size={12} className="mr-1" /> Reconnecting...
            </span>
          )}
        </div>

      </header>

      <div className="control-bar">
        <div className="store-selector-group">
          <label className="selector-label">Filtering Store:</label>
          <select
            value={selectedStoreId}
            onChange={(e) => setSelectedStoreId(e.target.value)}
            className="store-select-large"
          >
            {STORES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div className="tab-navigation">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`tab-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
          >
            Orders Dashboard
          </button>
          <button
            onClick={() => setActiveTab('analytics')}
            className={`tab-btn ${activeTab === 'analytics' ? 'active' : ''}`}
          >
            Analytics & Archival
          </button>
        </div>
      </div>

      {activeTab === 'dashboard' ? (
        <div className="dashboard-grid">
          <CreateOrderForm />
          <OrdersList />
        </div>
      ) : (
        <AnalyticsDashboard />
      )}
    </main>
  );
}
