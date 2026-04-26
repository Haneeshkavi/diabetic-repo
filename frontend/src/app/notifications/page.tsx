"use client";
import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/context/AuthContext';
import apiClient from '@/services/apiClient';
import { useNotificationStore } from '@/stores/notificationStore';
import { Bell, CheckCircle2, AlertTriangle, Info, Activity, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function Notifications() {
  const { user } = useAuth();
  const { resetUnread } = useNotificationStore();

  const { data: notifications = [], isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      const res = await apiClient.get('/user/dashboard');
      return res.data?.activity || [];
    },
    enabled: !!user?.id
  });

  useEffect(() => { resetUnread(); }, [resetUnread]);

  return (
    <div className="page">
      <nav className="nav">
        <div className="nav-inner">
          <Link href="/dashboard" className="nav-logo" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ArrowLeft size={20} />
            <span>Back</span>
          </Link>
          <div className="nav-links">
            <span style={{ fontWeight: 700, fontSize: '15px', color: '#fff' }}>GLUCOSE</span>
          </div>
        </div>
      </nav>

      <main className="page-inner-narrow">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '24px' }}>
          <Bell size={18} style={{ color: 'var(--accent-light)' }} />
          <h1 style={{ fontSize: '18px', fontWeight: 700, letterSpacing: '-0.3px', color: 'var(--text-primary)' }}>
            Notifications
          </h1>
        </div>

        {isLoading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {[1, 2, 3].map(i => (
              <div key={i} style={{ height: '64px', borderRadius: 'var(--radius-md)' }} className="skeleton" />
            ))}
          </div>
        ) : notifications.length === 0 ? (
          <div className="card empty-state">
            <CheckCircle2 size={32} style={{ color: 'var(--green)' }} />
            <h3>All caught up!</h3>
            <p>No alerts or recent activity to show.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {notifications.map((notif: any, i: number) => {
              const isAlert = notif.event_type.includes('HYPO') || notif.event_type.includes('CRITICAL');
              return (
                <div key={i} className={`notif-item${isAlert ? ' alert' : ''}`}>
                  <div className={`notif-icon ${isAlert ? 'warn' : 'info'}`}>
                    {isAlert ? <AlertTriangle size={16} /> : <Info size={16} />}
                  </div>
                  <div>
                    <p style={{ fontSize: '13px', fontWeight: 500, color: isAlert ? '#fca5a5' : 'var(--text-primary)' }}>
                      {notif.event_type}
                    </p>
                    <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
                      {new Date(notif.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
