import { useNavigate } from 'react-router-dom';

export default function HomeView() {
  const navigate = useNavigate();

  return (
    <div 
      style={{ 
        height: '100vh', 
        display: 'flex', 
        flexDirection: 'column', 
        alignItems: 'center',
        justifyContent: 'space-between',
        cursor: 'pointer',
        padding: '40px 20px',
        backgroundImage: 'url(/assets/temple_template.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
      onClick={() => navigate('/grid')}
    >
      <div style={{ textAlign: 'center', marginTop: '60px' }}>
        <h1 style={{ color: 'var(--color-crimson)', fontSize: '2.5rem', marginBottom: '8px' }}>HastaAkshar</h1>
        <p style={{ color: 'var(--color-gold)', fontSize: '1.1rem', fontWeight: 500 }}>Learning the language of mudras</p>
      </div>

      <div style={{ textAlign: 'center', marginBottom: '40px', width: '100%' }}>
        <p style={{ color: '#888', fontSize: '0.9rem', marginBottom: '40px' }}>Tap anywhere to begin</p>
        <img 
          src="/assets/dancers.png" 
          alt="Dancers" 
          style={{ width: '100%', maxWidth: '300px', objectFit: 'contain' }}
        />
      </div>
    </div>
  );
}
