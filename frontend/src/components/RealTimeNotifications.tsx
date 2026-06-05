'use client';

import React from 'react';
import { useNotificationStore } from '../store/useNotificationStore';
import { X, CheckCircle, Info, AlertTriangle } from 'lucide-react';

export default function RealTimeNotifications() {
  const { notifications, removeNotification } = useNotificationStore();

  if (notifications.length === 0) return null;

  return (
    <div className="toast-container">
      {notifications.map((n) => {
        let Icon = Info;
        let colorClass = 'toast-info';
        if (n.type === 'success') {
          Icon = CheckCircle;
          colorClass = 'toast-success';
        } else if (n.type === 'warning') {
          Icon = AlertTriangle;
          colorClass = 'toast-warning';
        }

        return (
          <div key={n.id} className={`toast-card ${colorClass}`}>
            <div className="toast-icon">
              <Icon size={18} />
            </div>
            <div className="toast-body">
              <p className="toast-message">{n.message}</p>
              <span className="toast-time">
                {n.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </span>
            </div>
            <button className="toast-close" onClick={() => removeNotification(n.id)}>
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
