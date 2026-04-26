"use client";
import { useQuery } from '@tanstack/react-query';
import apiClient from '@/services/apiClient';
import { Swords, Shield, Search } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function ClanWarsTab({ room }: { room: any }) {
  const { user } = useAuth();

  const { data: matchData, isLoading } = useQuery({
    queryKey: ['clan_wars', room?.id],
    queryFn: async () => {
      if (!room) return null;
      const res = await apiClient.get(`/rooms/${room.id}/wars`);
      return res.data;
    },
    enabled: !!room,
  });

  if (!room) {
    return (
      <div className="card" style={{ border: '1px solid var(--glass-border)', padding: '32px', textAlign: 'center' }}>
        <Swords size={48} style={{ color: 'var(--text-muted)', margin: '0 auto 16px', opacity: 0.5 }} />
        <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '8px' }}>No Active Clan</h2>
        <p style={{ color: 'var(--text-muted)' }}>You must join a Clan before participating in Clan Wars.</p>
      </div>
    );
  }

  if (isLoading) {
    return <div className="card" style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)' }}>Scouting opponent...</div>;
  }

  if (!matchData?.matchId) {
    return (
      <div className="card" style={{ border: '1px solid var(--glass-border)', padding: '32px', textAlign: 'center' }}>
        <Search size={48} style={{ color: 'var(--accent)', margin: '0 auto 16px', filter: 'drop-shadow(0 0 10px rgba(59,130,246,0.3))' }} />
        <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '8px' }}>Searching for Opponents</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '14px', maxWidth: '300px', margin: '0 auto' }}>Matchmaking checks for clans with similar requirements. Check back soon for your weekly matchup.</p>
      </div>
    );
  }

  const { myClan, opponentClan } = matchData;

  const myWin = opponentClan && myClan.totalScore > opponentClan.totalScore;
  const oppWin = opponentClan && opponentClan.totalScore > myClan.totalScore;

  return (
    <div className="flex flex-col gap-6 animate-entrance">
      
      {/* VS Head to Head Header */}
      <div className="card flex items-center justify-between" style={{ padding: '24px', background: 'radial-gradient(circle at center, rgba(59, 130, 246, 0.1) 0%, transparent 100%)', border: '1px solid var(--glass-border)' }}>
        <div style={{ flex: 1, textAlign: 'center' }}>
          <Shield size={32} style={{ margin: '0 auto 8px', color: myWin ? 'var(--accent)' : 'var(--text-secondary)' }} />
          <h3 style={{ fontWeight: 800, fontSize: '18px' }}>Your Clan</h3>
          <div style={{ fontSize: '28px', fontWeight: 900, color: 'var(--accent)', marginTop: '8px' }}>{Math.round(myClan.totalScore)}</div>
        </div>

        <div style={{ padding: '0 24px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <Swords size={28} className="text-blue-400" style={{ filter: 'drop-shadow(0 0 10px rgba(96,165,250,0.5))' }} />
          <span style={{ fontSize: '12px', fontWeight: 800, marginTop: '8px', opacity: 0.5, letterSpacing: '1px' }}>VS</span>
        </div>

        <div style={{ flex: 1, textAlign: 'center' }}>
          <Shield size={32} style={{ margin: '0 auto 8px', color: oppWin ? '#ef4444' : 'var(--text-secondary)' }} />
          <h3 style={{ fontWeight: 800, fontSize: '18px', color: 'var(--text-primary)' }}>Opponent</h3>
          <div style={{ fontSize: '28px', fontWeight: 900, color: oppWin ? '#ef4444' : 'var(--text-primary)', marginTop: '8px' }}>
            {opponentClan ? Math.round(opponentClan.totalScore) : '???'}
          </div>
        </div>
      </div>

      {/* Opponent Roster Exploration */}
      {opponentClan && opponentClan.players.length > 0 && (
        <div className="card" style={{ padding: 0, overflow: 'hidden', border: '1px solid var(--glass-border)' }}>
          <div style={{ padding: '16px 24px', borderBottom: '1px solid rgba(255,255,255,0.05)', background: 'rgba(239, 68, 68, 0.05)' }}>
            <h4 style={{ fontSize: '15px', fontWeight: 700, color: '#fca5a5' }}>Opponent Roster Activity</h4>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {opponentClan.players.sort((a: any, b: any) => b.score - a.score).map((player: any, idx: number) => (
              <div key={player.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '16px 24px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                 <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)' }}>
                      {player.identifier.substring(0,2).toUpperCase()}
                    </div>
                    <div>
                      <p style={{ fontWeight: 600, fontSize: '14px' }}>{player.identifier}</p>
                      <p style={{ fontSize: '10px', color: 'var(--text-muted)' }}>ID: {player.id.substring(0,8)}</p>
                    </div>
                 </div>
                 <div style={{ fontWeight: 800, color: 'var(--text-primary)' }}>
                    {Math.round(player.score)} <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 600 }}>pts</span>
                 </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
