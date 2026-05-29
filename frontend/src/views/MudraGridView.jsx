import { useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';

export default function MudraGridView() {
  const navigate = useNavigate();

  return (
    <div style={{ padding: '20px', paddingBottom: '40px', minHeight: '100vh', backgroundImage: 'url(/assets/temple_template.png)', backgroundSize: 'cover', backgroundAttachment: 'fixed', backgroundPosition: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '20px' }}>
        <button onClick={() => navigate('/')} style={{ background: 'rgba(255,255,255,0.8)', border: 'none', borderRadius: '50%', width: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', marginRight: '12px' }}>
          <ChevronLeft size={20} />
        </button>
        <h2 style={{ fontSize: '1.4rem', margin: 0 }}>Daily Mudra Sadhana</h2>
      </div>
      
      <div 
        className="card" 
        style={{ marginBottom: '16px', overflow: 'hidden', cursor: 'pointer', transition: 'transform 0.1s' }}
        onClick={() => navigate('/category/Asamyukta')}
      >
        <img src="/assets/asamyukta.png" alt="Asamyukta" style={{ width: '100%', height: '160px', objectFit: 'cover' }} />
        <div style={{ padding: '16px' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '8px' }}>Asamyukta Hasta</h3>
          <p style={{ fontSize: '0.85rem', color: '#555', margin: 0, lineHeight: 1.4 }}>Single-hand gestures that convey emotions, actions and meaning in Bharatanatyam. The Abhinaya Darpana describes 28 Asamyukta mudras.</p>
        </div>
      </div>

      <div 
        className="card" 
        style={{ marginBottom: '24px', overflow: 'hidden', cursor: 'pointer', transition: 'transform 0.1s' }}
        onClick={() => navigate('/category/Samyukta')}
      >
        <img src="/assets/samyukta.png" alt="Samyukta" style={{ width: '100%', height: '160px', objectFit: 'cover' }} />
        <div style={{ padding: '16px' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '8px' }}>Samyukta Hasta</h3>
          <p style={{ fontSize: '0.85rem', color: '#555', margin: 0, lineHeight: 1.4 }}>Combined two-hand gestures used to depict deities, animals and nature in Bharatanatyam. The Abhinaya Darpana describes 23 Samyukta mudras.</p>
        </div>
      </div>
    </div>
  );
}
