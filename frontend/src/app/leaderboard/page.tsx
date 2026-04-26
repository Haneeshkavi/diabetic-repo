"use client";
import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useSocketContext } from '@/context/SocketContext';
import { socket } from '@/services/socketClient';
import apiClient from '@/services/apiClient';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Trophy, Medal, Crown, Activity, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { LeaderboardSkeleton } from '@/components/ui/skeletons/LeaderboardSkeleton';
import ClanTab from './ClanTab';
import ClanWarsTab from './ClanWarsTab';

export default function Leaderboard() {
  const { user, logout } = useAuth();
  const { connected } = useSocketContext();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'GLOBAL' | 'CLAN' | 'WARS'>('GLOBAL');

  const { data: globalRankings = [], isLoading } = useQuery({
    queryKey: ['leaderboard', 'global'],
    queryFn: async () => {
      const res = await apiClient.get('/rooms/leaderboard/global');
      return res.data?.rankings || [];
    },
    staleTime: 60 * 1000 * 15,
  });

  useEffect(() => {
    if (connected) {
      socket.on('room_leaderboard_update', () => {
        queryClient.invalidateQueries({ queryKey: ['leaderboard', 'global'] });
      });
      return () => { socket.off('room_leaderboard_update'); };
    }
  }, [connected, queryClient]);

  const { data: roomsData } = useQuery({
    queryKey: ['my_rooms'],
    queryFn: async () => {
      const res = await apiClient.get('/rooms/mine');
      return res.data;
    }
  });

  const activeClan = roomsData?.active_rooms?.[0];

  return (
    <div className="page" style={{ position: 'relative', overflow: 'hidden' }}>
      {/* Decorative Background Glows */}
      <div style={{ position: 'absolute', top: '10%', right: '-5%', width: '60%', height: '60%', background: 'radial-gradient(circle at center, rgba(59, 130, 246, 0.04) 0%, transparent 70%)', zIndex: 0, pointerEvents: 'none' }} />
      
      <nav className="nav" style={{ zIndex: 10 }}>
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

      <main className="page-inner-narrow" style={{ position: 'relative', zIndex: 1 }}>
        <div className="page-header animate-entrance" style={{ animationDelay: '0.1s' }}>
          <Trophy size={48} style={{ color: '#fbbf24', margin: '0 auto 20px', display: 'block', filter: 'drop-shadow(0 0 10px rgba(251, 191, 36, 0.3))' }} />
          <h1 style={{ fontSize: '32px', fontWeight: 800 }}>Global <span style={{ color: 'var(--accent)' }}>Leaderboard</span></h1>
          <p style={{ fontSize: '15px', color: 'var(--text-muted)' }}>Compete strictly by metrics, or join a Clan for group supremacy.</p>
        </div>

        {/* Tab Navigation */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', background: 'rgba(255,255,255,0.05)', padding: '6px', borderRadius: '12px' }} className="animate-entrance">
          {(['GLOBAL', 'CLAN', 'WARS'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                 flex: 1, padding: '10px', borderRadius: '8px',
                 background: activeTab === tab ? 'var(--accent)' : 'transparent',
                 color: activeTab === tab ? '#fff' : 'var(--text-secondary)',
                 fontWeight: 700, fontSize: '14px', letterSpacing: '0.5px'
              }}
            >
              {tab === 'GLOBAL' ? 'Global' : tab === 'CLAN' ? 'My Clan' : 'Clan Wars'}
            </button>
          ))}
        </div>

        {activeTab === 'CLAN' && <ClanTab room={activeClan} />}
        {activeTab === 'WARS' && <ClanWarsTab room={activeClan} />}

        {activeTab === 'GLOBAL' && (
          isLoading ? (
            <div className="animate-entrance" style={{ animationDelay: '0.2s' }}>
              <LeaderboardSkeleton />
            </div>
          ) : (
          <div className="card animate-entrance" style={{ padding: 0, overflow: 'hidden', animationDelay: '0.2s', border: '1px solid var(--glass-border)' }}>
            {globalRankings.length === 0 ? (
              <div className="empty-state">
                <Trophy size={32} />
                <h3>The podium is empty</h3>
                <p>Accumulate scores to see where you rank!</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {globalRankings.map((player: any, idx: number) => {
                  const isMe = player.user_id === user?.id;
                  const delay = 0.3 + idx * 0.05;
                  
                  return (
                    <div 
                      key={idx} 
                      className={`lb-row animate-entrance${isMe ? ' is-me' : ''}`}
                      style={{ 
                        animationDelay: `${delay}s`,
                        background: isMe ? 'rgba(59, 130, 246, 0.05)' : 'transparent',
                        borderBottom: '1px solid rgba(255, 255, 255, 0.05)'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <div className="lb-rank" style={{ width: '40px' }}>
                          {idx === 0 && <Crown size={20} style={{ color: '#fbbf24', filter: 'drop-shadow(0 0 5px rgba(251, 191, 36, 0.5))' }} />}
                          {idx === 1 && <Medal size={20} style={{ color: '#94a3b8' }} />}
                          {idx === 2 && <Medal size={20} style={{ color: '#b45309' }} />}
                          {idx > 2 && <span style={{ fontSize: '14px', opacity: 0.5 }}>{idx + 1}</span>}
                        </div>
                        
                        <div className="lb-avatar" style={{ 
                          width: '42px', 
                          height: '42px', 
                          background: isMe ? 'var(--accent)' : 'rgba(255,255,255,0.05)',
                          color: isMe ? '#fff' : 'var(--text-secondary)',
                          border: isMe ? 'none' : '1px solid rgba(255,255,255,0.1)',
                          fontWeight: 700
                        }}>
                          {player.email?.substring(0, 2).toUpperCase() || 'U'}
                        </div>
                        
                        <div>
                          <p className={`lb-name${isMe ? ' me' : ''}`} style={{ fontWeight: 700 }}>
                            {isMe ? 'You' : player.email?.split('@')[0]}
                          </p>
                          <p style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                            TIR {Math.round(player.tir)}%
                          </p>
                        </div>
                      </div>
                      
                      <div style={{ textAlign: 'right' }}>
                        <p style={{ fontSize: '18px', fontWeight: 800, color: isMe ? 'var(--accent)' : 'var(--text-primary)' }}>
                          {Math.round(player.total_score)}
                        </p>
                        <p style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>pts</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          )
        )}
      </main>
    </div>
  );
}
