import { useState } from "react";

// Use the actual office image you uploaded as the background
const OFFICE_PREVIEW_URL = "/Office.png"; 

const INITIAL_OFFICES = [
  { id: "hq", name: "Deskora Innovation Labs", users: 12, color: "#a29bfe" },
  { id: "cafe", name: "Zen Garden Cafe", users: 5, color: "#fab1a0" },
];

export default function RoomSelection({ onJoin }) {
  const [offices, setOffices] = useState(INITIAL_OFFICES);
  const [newOfficeName, setNewOfficeName] = useState("");

  const handleCreateOffice = (e) => {
    e.preventDefault();
    if (!newOfficeName.trim()) return;
    const newOffice = {
      id: `office_${Date.now()}`,
      name: newOfficeName.trim(),
      users: 0,
      color: `#${Math.floor(Math.random()*16777215).toString(16)}` // Random vibrant color
    };
    setOffices([...offices, newOffice]);
    setNewOfficeName("");
  };

  const handleDeleteOffice = (id, e) => {
    e.stopPropagation(); // Prevents joining when clicking delete
    setOffices(offices.filter(office => office.id !== id));
  };

  const s = {
    // 📺 The overall blurred background container
    wrapper: {
      height: '100vh', width: '100vw', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      backgroundImage: `url(${OFFICE_PREVIEW_URL})`, backgroundSize: 'cover', backgroundPosition: 'center',
      position: 'fixed', top: 0, left: 0, overflow: 'hidden', zIndex: 10000,
      fontFamily: 'system-ui, -apple-system, sans-serif'
    },
    // 🌫️ The blur overlay that provides contrast
    blurOverlay: {
      position: 'absolute', inset: 0, backgroundColor: 'rgba(255,255,255,0.4)', // White transparent shift
      backdropFilter: 'blur(30px) saturate(180%)', WebkitBackdropFilter: 'blur(30px) saturate(180%)', zIndex: 1
    },
    // 📦 Content container on top of the blur
    content: { position: 'relative', zIndex: 10, width: '100%', maxWidth: '900px', textAlign: 'center', padding: '0 20px' },
    title: { fontSize: '48px', fontWeight: '900', color: '#1a1a1a', marginBottom: '10px', letterSpacing: '-1.5px' },
    subtitle: { fontSize: '18px', color: '#666', marginBottom: '50px', fontWeight: '500' },
    
    // 🏗️ The Grid of Office Boxes (translucent)
    grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '25px', marginBottom: '60px' },
    officeBox: {
      background: 'rgba(255,255,255,0.6)', border: '1px solid rgba(255,255,255,0.7)',
      backdropFilter: 'blur(10px)', borderRadius: '28px', padding: '30px',
      textAlign: 'left', cursor: 'pointer', transition: 'all 0.3s ease',
      display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
      boxShadow: '0 10px 30px rgba(0,0,0,0.03)', position: 'relative'
    },
    officeInfo: { flexGrow: 1 },
    officeName: { fontSize: '20px', fontWeight: '700', color: '#1a1a1a', margin: '0 0 8px 0' },
    userCount: { fontSize: '13px', color: '#777', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '6px' },
    activeDot: { width: '7px', height: '7px', borderRadius: '50%', backgroundColor: '#2ecc71' },
    
    // ❌ Delete Button
    deleteBtn: {
      position: 'absolute', top: '15px', right: '15px', background: 'none', border: 'none',
      color: '#e74c3c', fontSize: '18px', cursor: 'pointer', opacity: 0.6, transition: '0.2s'
    },

    // ➕ The Create Office Form
    createForm: {
      background: 'rgba(255,255,255,0.8)', border: '1px solid rgba(255,255,255,1)',
      padding: '25px', borderRadius: '24px', backdropFilter: 'blur(15px)',
      display: 'flex', gap: '15px', alignItems: 'center', boxShadow: '0 15px 40px rgba(0,0,0,0.05)'
    },
    createInput: {
      flexGrow: 1, padding: '16px 20px', borderRadius: '14px', border: '1px solid #ddd',
      fontSize: '15px', outline: 'none', background: 'white'
    },
    createButton: {
      padding: '16px 30px', borderRadius: '14px', border: 'none', background: '#6c5ce7',
      color: 'white', fontWeight: '700', fontSize: '15px', cursor: 'pointer', whiteSpace: 'nowrap'
    }
  };

  return (
    <div style={s.wrapper}>
      <div style={s.blurOverlay} />
      
      <div style={s.content}>
        <h1 style={s.title}>Select Workspace</h1>
        <p style={s.subtitle}>Choose an office or create a new one to begin collaborating.</p>

        {/* 🏢 GRID OF OFFICES */}
        <div style={s.grid}>
          {offices.map((office) => (
            <div 
              key={office.id} 
              style={s.officeBox}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-5px)';
                e.currentTarget.style.boxShadow = '0 20px 50px rgba(108, 92, 231, 0.1)';
                e.currentTarget.style.borderColor = '#a29bfe';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 10px 30px rgba(0,0,0,0.03)';
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.7)';
              }}
              onClick={() => onJoin({ name: "Kelvin Julio", office: office.id })} // Joins the room
            >
              {/* Delete Icon (Image 2 style) */}
              <button 
                style={s.deleteBtn} 
                onClick={(e) => handleDeleteOffice(office.id, e)}
                onMouseEnter={(e) => e.currentTarget.style.opacity = 1}
                onMouseLeave={(e) => e.currentTarget.style.opacity = 0.6}
              >
                ✕
              </button>
              
              <div style={s.officeInfo}>
                <div style={{width: '40px', height: '40px', borderRadius: '12px', backgroundColor: office.color, marginBottom: '20px', boxShadow: '0 5px 15px rgba(0,0,0,0.1)'}} />
                <h3 style={s.officeName}>{office.name}</h3>
                <div style={s.userCount}>
                  <span style={s.activeDot}></span>
                  {office.users} teammates online
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* ➕ CREATE OFFICE FORM */}
        <form onSubmit={handleCreateOffice} style={s.createForm}>
          <input 
            type="text" 
            value={newOfficeName} 
            onChange={(e) => setNewOfficeName(e.target.value)} 
            placeholder="E.g. Engineering Standup Room" 
            style={s.createInput} 
          />
          <button type="submit" style={s.createButton}>
            + Create Office
          </button>
        </form>
      </div>
    </div>
  );
}