import { useState } from "react";

export default function Auth({ onLoginSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ name: "", email: "", password: "" });

  const handleEnter = (e) => {
    e.preventDefault();
    if (formData.email && formData.password) {
      onLoginSuccess({ 
        name: formData.name || formData.email.split('@')[0],
        room: "main-office"
      });
    }
  };

  const s = {
    wrapper: {
      height: '100vh', width: '100vw', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(135deg, #f5f7ff 0%, #e4e9ff 100%)', // Vibrant light blue
      position: 'fixed', top: 0, left: 0, overflow: 'hidden', zIndex: 99999,
      fontFamily: 'sans-serif'
    },
    card: {
      width: '400px', padding: '40px', background: 'white',
      borderRadius: '30px', boxShadow: '0 20px 60px rgba(108, 92, 231, 0.15)',
      textAlign: 'center', border: '1px solid rgba(255,255,255,1)'
    },
    title: {
      fontSize: '42px', fontWeight: '900', margin: '0 0 10px 0',
      background: 'linear-gradient(to right, #6c5ce7, #ff7675)',
      WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'
    },
    input: {
      width: '100%', padding: '15px', margin: '10px 0', borderRadius: '12px',
      border: '2px solid #eee', outline: 'none', fontSize: '16px', boxSizing: 'border-box'
    },
    button: {
      width: '100%', padding: '16px', borderRadius: '12px', border: 'none',
      background: '#6c5ce7', color: 'white', fontSize: '18px', fontWeight: 'bold',
      cursor: 'pointer', marginTop: '20px', boxShadow: '0 10px 20px rgba(108, 92, 231, 0.3)'
    },
    toggle: {
      background: 'none', border: 'none', color: '#6c5ce7', marginTop: '20px',
      cursor: 'pointer', fontWeight: '600'
    }
  };

  return (
    <div style={s.wrapper}>
      <div style={s.card}>
        <h1 style={s.title}>Deskora</h1>
        <p style={{color: '#666', marginBottom: '30px'}}>Welcome to the future of work.</p>
        
        <form onSubmit={handleEnter}>
          {!isLogin && (
            <input style={s.input} placeholder="Full Name" onChange={(e) => setFormData({...formData, name: e.target.value})} />
          )}
          <input style={s.input} type="email" placeholder="Email" onChange={(e) => setFormData({...formData, email: e.target.value})} />
          <input style={s.input} type="password" placeholder="Password" onChange={(e) => setFormData({...formData, password: e.target.value})} />
          
          <button type="submit" style={s.button}>
            {isLogin ? "Join Workspace" : "Create Account"}
          </button>
        </form>

        <button onClick={() => setIsLogin(!isLogin)} style={s.toggle}>
          {isLogin ? "Need a desk? Sign up" : "Have a desk? Log in"}
        </button>
      </div>
    </div>
  );
}