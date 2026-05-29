import { useParams, useNavigate } from 'react-router-dom';
import { asamyuktaMudras, samyuktaMudras } from '../data/MudraLibrary';
import { ChevronLeft } from 'lucide-react';

export default function CategoryDetailView() {
  const { categoryId } = useParams();
  const navigate = useNavigate();

  const isAsamyukta = categoryId === 'Asamyukta';
  const mudras = isAsamyukta ? asamyuktaMudras : samyuktaMudras;
  const title = isAsamyukta ? 'Asamyukta Hasta' : 'Samyukta Hasta';

  return (
    <div style={{ padding: '20px', paddingBottom: '100px', minHeight: '100vh', backgroundImage: 'url(/assets/temple_template.png)', backgroundSize: 'cover', backgroundAttachment: 'fixed', backgroundPosition: 'center' }}>
      
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '24px', justifyContent: 'center', position: 'relative' }}>
        <button onClick={() => navigate(-1)} style={{ position: 'absolute', left: 0, background: 'rgba(0,0,0,0.5)', border: 'none', borderRadius: '50%', width: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'white' }}>
          <ChevronLeft size={20} />
        </button>
        <h2 style={{ fontSize: '1.2rem', margin: 0, color: 'white', fontWeight: 600 }}>{title}</h2>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '16px' }}>
        {mudras.map(m => (
          <div 
            key={m.id} 
            className="card" 
            style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', cursor: 'pointer', background: '#f5f5f5' }}
            onClick={() => navigate(`/detail/${m.id}`)}
          >
            <div style={{ padding: '20px', display: 'flex', justifyContent: 'center', alignItems: 'center', height: '140px' }}>
              <img src={`/assets/${m.illustrationAssetName}`} alt={m.name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
            </div>
            <div style={{ background: 'white', padding: '12px', textAlign: 'center' }}>
              <h4 style={{ fontSize: '0.95rem', margin: 0, color: 'var(--color-offblack)' }}>{m.name}</h4>
            </div>
          </div>
        ))}
      </div>

      <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, padding: '16px 20px 32px 20px', background: 'linear-gradient(to top, var(--color-cream) 80%, rgba(244,233,216,0))', display: 'flex', justifyContent: 'center' }}>
        <button className="button-primary" style={{ maxWidth: '400px' }} onClick={() => navigate(`/practice-sequence/${categoryId}/0`)}>Practice Sequence</button>
      </div>
    </div>
  );
}
