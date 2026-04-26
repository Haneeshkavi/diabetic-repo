"use client";
import { useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useSocketContext } from '@/context/SocketContext';
import { socket } from '@/services/socketClient';
import apiClient from '@/services/apiClient';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useGlucoseStore } from '@/stores/glucoseStore';

import { GlucoseChart } from '@/components/GlucoseChart';
import { GlucoseChartSkeleton } from '@/components/ui/skeletons/GlucoseChartSkeleton';
import { ScoreCardSkeleton } from '@/components/ui/skeletons/ScoreCardSkeleton';
import ScoreCard from '@/components/ScoreCard';
import { Trophy, Activity, Target, AlertTriangle, Bell } from 'lucide-react';
import { useNotificationStore } from '@/stores/notificationStore';
import Link from 'next/link';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const { connected } = useSocketContext();
  const queryClient = useQueryClient();

  const { readings, setInitialReadings, addReading } = useGlucoseStore();
  const { unreadCount, incrementUnread } = useNotificationStore();

  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ['dashboard', user?.id],
    queryFn: async () => {
      const res = await apiClient.get('/user/dashboard');
      return res.data;
    },
    enabled: !!user?.id,
  });

  useEffect(() => {
    if (dashboardData?.readings) {
      setInitialReadings(dashboardData.readings);
    }
  }, [dashboardData, setInitialReadings]);

  useEffect(() => {
    if (connected && user?.id) {
      socket.on('GLUCOSE_UPDATE', (payload) => {
        addReading({ value: payload.reading, recorded_at: payload.timestamp });
        if (payload.score) {
          queryClient.setQueryData(['dashboard', user.id], (old: any) => {
            if (!old) return old;
            return {
              ...old,
              scores: [{ ...old.scores[0], total_score: payload.score.newTotal, time_in_range_pct: payload.score.tir }]
            };
          });
        }
      });
      socket.on('HYPO_ALERT', () => { incrementUnread(); });
      socket.on('room_leaderboard_update', () => { incrementUnread(); });

      return () => {
        socket.off('GLUCOSE_UPDATE');
        socket.off('HYPO_ALERT');
        socket.off('room_leaderboard_update');
      };
    }
  }, [connected, user?.id, addReading, queryClient, incrementUnread]);

  if (!user && isLoading) {
    return (
      <div className="page">
        <div className="page-inner" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
            <ScoreCardSkeleton /><ScoreCardSkeleton /><ScoreCardSkeleton /><ScoreCardSkeleton />
          </div>
          <GlucoseChartSkeleton />
        </div>
      </div>
    );
  }

  const currentReading = readings.length > 0 ? readings[readings.length - 1].value : '--';
  const dailyScore = dashboardData?.scores?.[0] || null;
  const activityDb = dashboardData?.activity || [];

  return (
    <div className="page" style={{ position: 'relative', overflow: 'hidden' }}>
      {/* Decorative Background Glows */}
      <div style={{ position: 'absolute', top: '-10%', left: '50%', transform: 'translateX(-50%)', width: '80%', height: '40%', background: 'radial-gradient(ellipse at center, rgba(59, 130, 246, 0.05) 0%, transparent 70%)', zIndex: 0, pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '0', right: '-10%', width: '40%', height: '40%', background: 'radial-gradient(circle at center, rgba(59, 130, 246, 0.03) 0%, transparent 70%)', zIndex: 0, pointerEvents: 'none' }} />

      <nav className="nav" style={{ zIndex: 10 }}>
        <div className="nav-inner">
          <Link href="/dashboard" className="nav-logo">
            <Activity size={18} />
            <span style={{ letterSpacing: '1px' }}>GLUCOSE</span>
          </Link>
          <div className="nav-links">
            <Link href="/community" className="nav-link">Community</Link>
            <Link href="/leaderboard" className="nav-link">Leaderboard</Link>
            <Link href="/notifications" className="nav-link nav-badge">
              <Bell size={18} />
              {unreadCount > 0 && <span className="nav-badge-dot" />}
            </Link>
            <button onClick={logout} className="nav-link danger" style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}>
              Logout
            </button>
          </div>
        </div>
      </nav>

      <main className="page-inner" style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', gap: '32px' }}>
        {/* Greeting Section with Entrance Animation */}
        <div className="animate-entrance" style={{ animationDelay: '0.1s' }}>
          <h1 style={{ fontSize: '28px', fontWeight: 800, letterSpacing: '-0.5px', color: 'var(--text-primary)' }}>
            Good {getTimeOfDay()}, <span style={{ color: 'var(--accent)' }}>{user?.email?.split('@')[0]}</span>
          </h1>
          <p style={{ fontSize: '15px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Your glucose health at a glance.
          </p>
        </div>

        {/* Metric Cards Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' }}>
          <div className="metric-card" style={{ animationDelay: '0.2s' }}>
            <div>
              <p className="metric-label">Current Glucose</p>
              <p className="metric-value">{currentReading}</p>
              <p className="metric-sub">mg/dL</p>
            </div>
            <div className="metric-icon metric-icon-indigo">
              <Activity size={24} />
            </div>
          </div>
          
          <div className="metric-card" style={{ animationDelay: '0.3s' }}>
            <div>
              <p className="metric-label">Daily Score</p>
              <p className="metric-value">{Math.round(dailyScore?.total_score || 0)}</p>
              <p className="metric-sub">pts today</p>
            </div>
            <div className="metric-icon metric-icon-amber">
              <Trophy size={24} />
            </div>
          </div>

          <div className="metric-card" style={{ animationDelay: '0.4s' }}>
            <div>
              <p className="metric-label">Time in Range</p>
              <p className="metric-value">{Math.round(dailyScore?.time_in_range_pct || 0)}%</p>
              <p className="metric-sub">target reached</p>
            </div>
            <div className="metric-icon metric-icon-green">
              <Target size={24} />
            </div>
          </div>

          <div className="metric-card" style={{ animationDelay: '0.5s' }}>
            <div>
              <p className="metric-label">Safety Alerts</p>
              <p className="metric-value">{dailyScore?.hypo_events_count || 0}</p>
              <p className="metric-sub">incidents</p>
            </div>
            <div className="metric-icon metric-icon-red">
              <AlertTriangle size={24} />
            </div>
          </div>
        </div>

        {/* Chart Section */}
        <div className="card animate-entrance" style={{ animationDelay: '0.6s', padding: '32px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <h2 className="section-title" style={{ fontSize: '18px' }}>Glucose Trends</h2>
            <div className="badge badge-indigo">Last 24 Hours</div>
          </div>
          <GlucoseChart readings={readings} />
        </div>

        {/* Recent Activity */}
        <div className="card animate-entrance" style={{ animationDelay: '0.7s' }}>
          <p className="section-title" style={{ marginBottom: '20px', fontSize: '18px' }}>Recent Activity</p>
          {activityDb.length === 0 ? (
            <div className="empty-state">
              <Activity size={32} />
              <p>No recent activity detected.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {activityDb.map((act: any, i: number) => (
                <div key={i} className="activity-item" style={{ padding: '16px 0' }}>
                  <div className="activity-dot" style={{ boxShadow: '0 0 10px var(--accent-glow)' }} />
                  <div>
                    <p style={{ fontSize: '14px', color: 'var(--text-primary)', fontWeight: 600 }}>{act.event_type}</p>
                    <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
                      {new Date(act.created_at).toLocaleString(undefined, { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function getTimeOfDay() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}
