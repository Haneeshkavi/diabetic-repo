"use client";
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { User, Lock } from 'lucide-react';

export default function Home() {
  const { login } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [age, setAge] = useState(30);
  const [duration, setDuration] = useState(5);
  const [diabetesType, setDiabetesType] = useState('TYPE_1');
  const [meds, setMeds] = useState('INSULIN');
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
    setLoading(true);

    try {
      const res = await fetch(`http://localhost:4000${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(isLogin ? { email, password } : {
          email, password, age, duration_years: duration, diabetes_type: diabetesType, medication_type: meds
        })
      });

      const data = await res.json();
      if (res.ok) {
        login(data.user);
      } else {
        alert(data.error || 'Authentication failed');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-box animate-fade-up" style={{ padding: '40px 32px' }}>
        <h1 style={{ textAlign: 'center', fontSize: '32px', fontWeight: 700, marginBottom: '32px', color: '#fff' }}>
          {isLogin ? 'Login' : 'Register'}
        </h1>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ position: 'relative' }}>
            <input 
              type="email" 
              placeholder="Email address"
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              required 
              style={{
                width: '100%',
                background: 'transparent',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                borderRadius: '24px',
                padding: '14px 48px 14px 20px',
                color: '#fff',
                fontSize: '15px',
                outline: 'none',
                transition: 'border-color 0.2s ease'
              }}
              onFocus={(e) => e.target.style.borderColor = 'rgba(255, 255, 255, 0.8)'}
              onBlur={(e) => e.target.style.borderColor = 'rgba(255, 255, 255, 0.3)'}
            />
            <User size={18} style={{ position: 'absolute', right: '20px', top: '50%', transform: 'translateY(-50%)', color: '#fff' }} />
          </div>

          <div style={{ position: 'relative' }}>
            <input 
              type="password" 
              placeholder="Password"
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              required 
              style={{
                width: '100%',
                background: 'transparent',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                borderRadius: '24px',
                padding: '14px 48px 14px 20px',
                color: '#fff',
                fontSize: '15px',
                outline: 'none',
                transition: 'border-color 0.2s ease'
              }}
              onFocus={(e) => e.target.style.borderColor = 'rgba(255, 255, 255, 0.8)'}
              onBlur={(e) => e.target.style.borderColor = 'rgba(255, 255, 255, 0.3)'}
            />
            <Lock size={18} style={{ position: 'absolute', right: '20px', top: '50%', transform: 'translateY(-50%)', color: '#fff' }} />
          </div>

          {!isLogin && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '4px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <input type="number" placeholder="Age" value={age} onChange={e => setAge(Number(e.target.value))} required 
                  style={{ width: '100%', background: 'transparent', border: '1px solid rgba(255, 255, 255, 0.3)', borderRadius: '24px', padding: '14px 20px', color: '#fff', fontSize: '14px' }} />
                <input type="number" placeholder="Years Diagnosed" value={duration} onChange={e => setDuration(Number(e.target.value))} required 
                  style={{ width: '100%', background: 'transparent', border: '1px solid rgba(255, 255, 255, 0.3)', borderRadius: '24px', padding: '14px 20px', color: '#fff', fontSize: '14px' }} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <select value={diabetesType} onChange={e => setDiabetesType(e.target.value)} style={{ width: '100%', background: 'transparent', border: '1px solid rgba(255, 255, 255, 0.3)', borderRadius: '24px', padding: '14px 20px', color: '#fff', fontSize: '14px', appearance: 'none' }}>
                  <option value="TYPE_1" style={{ color: '#000' }}>Type 1</option>
                  <option value="TYPE_2" style={{ color: '#000' }}>Type 2</option>
                </select>
                <select value={meds} onChange={e => setMeds(e.target.value)} style={{ width: '100%', background: 'transparent', border: '1px solid rgba(255, 255, 255, 0.3)', borderRadius: '24px', padding: '14px 20px', color: '#fff', fontSize: '14px', appearance: 'none' }}>
                  <option value="INSULIN" style={{ color: '#000' }}>Insulin</option>
                  <option value="PILLS" style={{ color: '#000' }}>Oral Pills</option>
                  <option value="NONE" style={{ color: '#000' }}>None</option>
                </select>
              </div>
            </div>
          )}

          {isLogin && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px', color: '#fff', marginTop: '-4px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                <input type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} style={{ accentColor: '#fff', width: '14px', height: '14px' }} />
                Remember me
              </label>
              <a href="#" style={{ color: '#fff', textDecoration: 'none' }} onClick={(e) => e.preventDefault()}>Forgot password?</a>
            </div>
          )}

          <button type="submit" disabled={loading} style={{ 
            width: '100%', 
            padding: '14px', 
            borderRadius: '24px', 
            background: '#fff', 
            color: '#000', 
            fontSize: '16px', 
            fontWeight: 600, 
            border: 'none', 
            cursor: loading ? 'not-allowed' : 'pointer',
            marginTop: '8px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
          }}>
            {loading ? 'Please wait…' : isLogin ? 'Login' : 'Register'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '14px', color: '#fff' }}>
          {isLogin ? (
            <>
              Don't have an account? <button onClick={() => setIsLogin(false)} style={{ background: 'none', border: 'none', color: '#fff', fontWeight: 700, cursor: 'pointer', fontSize: '14px' }}>Register</button>
            </>
          ) : (
            <>
              Already have an account? <button onClick={() => setIsLogin(true)} style={{ background: 'none', border: 'none', color: '#fff', fontWeight: 700, cursor: 'pointer', fontSize: '14px' }}>Login</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
