"use client";
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '@/services/apiClient';
import { useAuth } from '@/context/AuthContext';
import { Trophy, Crown, Medal, Users, Shield, LogIn, LogOut, MoreVertical } from 'lucide-react';

export default function ClanTab({ room }: { room: any }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [joinCode, setJoinCode] = useState('');
  const [createForm, setCreateForm] = useState({ name: '', req_age: '', req_duration_years: '', req_diabetes_type: '', req_medication_type: '' });
  const [activeView, setActiveView] = useState<'JOIN' | 'CREATE'>('JOIN');
  const [errorMsg, setErrorMsg] = useState('');
  const [leaveConfirm, setLeaveConfirm] = useState(false);
  const [kickConfirm, setKickConfirm] = useState<string | null>(null);

  const joinMutation = useMutation({
    mutationFn: (code: string) => apiClient.post('/rooms/join', { join_code: code }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my_rooms'] });
      setErrorMsg('');
    },
    onError: (err: any) => setErrorMsg(err.response?.data?.error || 'Failed to join clan')
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => apiClient.post('/rooms/create', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my_rooms'] });
      setErrorMsg('');
    },
    onError: (err: any) => setErrorMsg(err.response?.data?.error || 'Failed to create clan')
  });

  const leaveMutation = useMutation({
    mutationFn: () => apiClient.post(`/rooms/${room.id}/leave`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my_rooms'] });
      setLeaveConfirm(false);
    }
  });

  const kickMutation = useMutation({
    mutationFn: (targetId: string) => apiClient.post(`/rooms/${room.id}/kick/${targetId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clan_leaderboard', room.id] });
      setKickConfirm(null);
    }
  });

  const { data: clanData, isLoading } = useQuery({
    queryKey: ['clan_leaderboard', room?.id],
    queryFn: async () => {
      if (!room) return null;
      const res = await apiClient.get(`/rooms/${room.id}/live`);
      return res.data;
    },
    enabled: !!room,
  });

  if (!room) {
    return (
      <div className="card animate-entrance" style={{ border: '1px solid var(--glass-border)', padding: '24px' }}>
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <Shield size={48} style={{ color: 'var(--accent)', margin: '0 auto 16px', filter: 'drop-shadow(0 0 10px rgba(59, 130, 246, 0.5))' }} />
          <h2 style={{ fontSize: '24px', fontWeight: 700 }}>Join or Create a Clan</h2>
          <p style={{ color: 'var(--text-muted)' }}>Group up with members of similar profiles to compete in Clan Wars.</p>
        </div>

        <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', background: 'rgba(255,255,255,0.05)', padding: '4px', borderRadius: '8px' }}>
          <button 
            onClick={() => setActiveView('JOIN')}
            style={{ flex: 1, padding: '8px', borderRadius: '4px', background: activeView === 'JOIN' ? 'var(--accent)' : 'transparent', color: activeView === 'JOIN' ? '#fff' : 'var(--text-secondary)', fontWeight: 600 }}
          >Join with Code</button>
          <button 
            onClick={() => setActiveView('CREATE')}
            style={{ flex: 1, padding: '8px', borderRadius: '4px', background: activeView === 'CREATE' ? 'var(--accent)' : 'transparent', color: activeView === 'CREATE' ? '#fff' : 'var(--text-secondary)', fontWeight: 600 }}
          >Create Clan</button>
        </div>

        {errorMsg && <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', padding: '12px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px', textAlign: 'center' }}>{errorMsg}</div>}

        {activeView === 'JOIN' ? (
          <form onSubmit={e => { e.preventDefault(); joinMutation.mutate(joinCode); }} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase' }}>6-Digit Clan Code</label>
              <input 
                type="text" 
                maxLength={6}
                value={joinCode}
                onChange={e => setJoinCode(e.target.value)}
                placeholder="123456"
                style={{ width: '100%', background: 'rgba(0,0,0,0.5)', border: '1px solid var(--glass-border)', padding: '12px', borderRadius: '8px', color: '#fff', fontSize: '16px', letterSpacing: '2px', textAlign: 'center' }}
              />
            </div>
            <button type="submit" disabled={joinMutation.isPending || joinCode.length !== 6} style={{ background: 'var(--gradient-blue)', color: '#fff', border: 'none', padding: '12px', borderRadius: '8px', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', opacity: (joinMutation.isPending || joinCode.length !== 6) ? 0.5 : 1 }}>
              <LogIn size={18} /> Join Clan
            </button>
          </form>
        ) : (
          <form onSubmit={e => { e.preventDefault(); createMutation.mutate({ name: createForm.name, req_age: parseInt(createForm.req_age) || null, req_duration_years: parseInt(createForm.req_duration_years) || null, req_diabetes_type: createForm.req_diabetes_type || null, req_medication_type: createForm.req_medication_type || null }); }} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
               <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>CLAN NAME</label>
               <input required type="text" value={createForm.name} onChange={e => setCreateForm({...createForm, name: e.target.value})} placeholder="e.g. Sugar Destroyers" style={{ width: '100%', background: 'rgba(0,0,0,0.5)', border: '1px solid var(--glass-border)', padding: '10px', borderRadius: '8px', color: '#fff' }} />
            </div>
            <div style={{ display: 'flex', gap: '12px' }}>
               <div style={{ flex: 1 }}>
                 <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>REQ. AGE +/- 5 (Optional)</label>
                 <input type="number" value={createForm.req_age} onChange={e => setCreateForm({...createForm, req_age: e.target.value})} placeholder="e.g. 40" style={{ width: '100%', background: 'rgba(0,0,0,0.5)', border: '1px solid var(--glass-border)', padding: '10px', borderRadius: '8px', color: '#fff' }} />
               </div>
               <div style={{ flex: 1 }}>
                 <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>REQ. DURATION +/- 3 (Optional)</label>
                 <input type="number" value={createForm.req_duration_years} onChange={e => setCreateForm({...createForm, req_duration_years: e.target.value})} placeholder="e.g. 5" style={{ width: '100%', background: 'rgba(0,0,0,0.5)', border: '1px solid var(--glass-border)', padding: '10px', borderRadius: '8px', color: '#fff' }} />
               </div>
            </div>
            <div style={{ display: 'flex', gap: '12px' }}>
               <div style={{ flex: 1 }}>
                 <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>DIABETES TYPE</label>
                 <select value={createForm.req_diabetes_type} onChange={e => setCreateForm({...createForm, req_diabetes_type: e.target.value})} style={{ width: '100%', background: 'rgba(0,0,0,0.5)', border: '1px solid var(--glass-border)', padding: '10px', borderRadius: '8px', color: '#fff' }}>
                    <option value="">Any Type</option>
                    <option value="TYPE_1">Type 1</option>
                    <option value="TYPE_2">Type 2</option>
                    <option value="PREDIABETES">Prediabetes</option>
                 </select>
               </div>
               <div style={{ flex: 1 }}>
                 <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>MEDICATION</label>
                 <select value={createForm.req_medication_type} onChange={e => setCreateForm({...createForm, req_medication_type: e.target.value})} style={{ width: '100%', background: 'rgba(0,0,0,0.5)', border: '1px solid var(--glass-border)', padding: '10px', borderRadius: '8px', color: '#fff' }}>
                    <option value="">Any Meds</option>
                    <option value="INSULIN">Insulin</option>
                    <option value="ORAL">Oral</option>
                    <option value="NONE">None</option>
                 </select>
               </div>
            </div>
            <button type="submit" disabled={createMutation.isPending || !createForm.name} style={{ background: 'var(--gradient-blue)', color: '#fff', border: 'none', padding: '12px', borderRadius: '8px', fontWeight: 600, marginTop: '8px' }}>
              Create Clan
            </button>
          </form>
        )}
      </div>
    );
  }

  // Current Clan View
  const rankings = clanData?.rankings || [];

  return (
    <div className="card animate-entrance" style={{ padding: 0, overflow: 'hidden', border: '1px solid var(--glass-border)' }}>
      <div style={{ padding: '24px', borderBottom: '1px solid rgba(255,255,255,0.05)', background: 'rgba(59, 130, 246, 0.05)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px' }}>
             <Shield size={20} className="text-blue-500" /> {room.name}
          </h2>
          {leaveConfirm ? (
            <div className="flex bg-zinc-900 border border-red-500/30 rounded-lg p-1">
              <span className="text-xs text-zinc-300 font-medium px-2 py-1">Are you sure?</span>
              <button disabled={leaveMutation.isPending} onClick={() => leaveMutation.mutate()} className="text-xs bg-red-600 hover:bg-red-500 text-white px-3 py-1 rounded ml-2 transition-colors">Yes</button>
              <button onClick={() => setLeaveConfirm(false)} className="text-xs bg-zinc-800 hover:bg-zinc-700 text-white px-3 py-1 rounded ml-1 transition-colors">No</button>
            </div>
          ) : (
            <button onClick={() => setLeaveConfirm(true)} className="flex items-center gap-1.5 text-xs text-red-400 hover:text-red-300 transition-colors bg-red-400/10 hover:bg-red-400/20 px-3 py-1.5 rounded-lg border border-red-500/20">
              <LogOut size={14} /> Leave Clan
            </button>
          )}
        </div>
        <div style={{ display: 'flex', gap: '16px', marginTop: '12px', fontSize: '13px', color: 'var(--text-muted)' }}>
           <div><span style={{ fontWeight: 600, color: '#fff' }}>Join Code:</span> <span style={{ letterSpacing: '1px', background: 'rgba(0,0,0,0.5)', padding: '2px 6px', borderRadius: '4px' }}>{room.join_code}</span></div>
           <div><Users size={14} style={{ display: 'inline', marginRight: '4px' }}/> {rankings.length} / {room.capacity}</div>
        </div>
      </div>

      {isLoading ? (
        <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)' }}>Loading live scores...</div>
      ) : rankings.length === 0 ? (
        <div className="empty-state">
           <Trophy size={32} />
           <p>No activity yet this week.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {rankings.map((player: any, idx: number) => {
            const isMe = player.userId === user?.id;
            return (
              <div 
                key={player.userId} 
                className={`lb-row${isMe ? ' is-me' : ''}`}
                style={{ 
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px',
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
                    width: '42px', height: '42px', 
                    background: isMe ? 'var(--accent)' : 'rgba(255,255,255,0.05)',
                    color: isMe ? '#fff' : 'var(--text-secondary)',
                    border: isMe ? 'none' : '1px solid rgba(255,255,255,0.1)',
                    fontWeight: 700
                  }}>
                    {player.playerIdentifier?.substring(0, 2).toUpperCase() || 'U'}
                  </div>
                  
                  <div>
                    <p className={`lb-name${isMe ? ' me' : ''}`} style={{ fontWeight: 700 }}>
                      {isMe ? 'You' : player.playerIdentifier}
                    </p>
                    <p style={{ fontSize: '11px', color: '#fff' }}>ID: {player.userId.substring(0,8)}</p>
                  </div>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ fontSize: '18px', fontWeight: 800, color: isMe ? 'var(--accent)' : 'var(--text-primary)' }}>
                      {Math.round(player.totalScore)}
                    </p>
                    <p style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>pts</p>
                  </div>
                  
                  {room.admin_id === user?.id && !isMe && (
                     <div className="relative">
                       {kickConfirm === player.userId ? (
                          <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center bg-zinc-900 border border-red-500/30 rounded-lg p-1 shadow-xl z-10 w-[200px]">
                            <span className="text-[10px] text-zinc-300 font-medium px-2 py-1 leading-tight flex-1">Kick {player.playerIdentifier}?</span>
                            <button disabled={kickMutation.isPending} onClick={() => kickMutation.mutate(player.userId)} className="text-[10px] bg-red-600 hover:bg-red-500 text-white px-2 py-1 rounded transition-colors">Yes</button>
                            <button onClick={() => setKickConfirm(null)} className="text-[10px] bg-zinc-800 hover:bg-zinc-700 text-white px-2 py-1 rounded ml-1 transition-colors">No</button>
                          </div>
                       ) : (
                          <button onClick={() => setKickConfirm(player.userId)} className="text-zinc-500 hover:text-red-400 p-1 rounded hover:bg-white/5 transition-colors">
                            <MoreVertical size={16} />
                          </button>
                       )}
                     </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
