import { useParams, useNavigate } from 'react-router-dom';
import { allMudras } from '../data/MudraLibrary';
import { ChevronLeft, Hand, Sparkles, Bookmark } from 'lucide-react';

export default function MudraDetailView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const mudra = allMudras.find(m => m.id === id);

  if (!mudra) return <div>Mudra not found</div>;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', paddingBottom: '100px' }}>
      
      <div style={{ padding: '20px' }}>
        <button onClick={() => navigate(-1)} style={{ background: 'rgba(255,255,255,0.8)', border: 'none', borderRadius: '50%', width: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
          <ChevronLeft size={20} />
        </button>
      </div>

      <div style={{ padding: '0 20px', flex: 1 }}>
        <div style={{ background: 'white', borderRadius: '16px', padding: '20px', display: 'flex', justifyContent: 'center', marginBottom: '24px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
          <img src={`/assets/${mudra.illustrationAssetName}`} alt={mudra.name} style={{ width: '100%', maxWidth: '200px', height: '220px', objectFit: 'contain' }} />
        </div>

        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <h2 style={{ fontSize: '1.6rem', marginBottom: '4px' }}>{mudra.name} Mudra</h2>
          <p style={{ color: 'var(--color-gold)', margin: 0, fontFamily: 'var(--font-sanskrit)', fontSize: '1.1rem' }}>{mudra.sanskritName}</p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          <div className="card" style={{ display: 'flex', padding: '16px', gap: '16px' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'rgba(178, 34, 34, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-alta)', flexShrink: 0 }}>
              <Hand size={18} />
            </div>
            <div>
              <h4 style={{ color: 'var(--color-alta)', fontSize: '0.85rem', margin: '0 0 4px 0', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Formation</h4>
              <p style={{ margin: 0, fontSize: '0.95rem', lineHeight: 1.5, color: '#444' }}>{mudra.shortDescription}</p>
            </div>
          </div>

          <div className="card" style={{ display: 'flex', padding: '16px', gap: '16px' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'rgba(193, 162, 91, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-gold)', flexShrink: 0 }}>
              <Sparkles size={18} />
            </div>
            <div>
              <h4 style={{ color: 'var(--color-gold)', fontSize: '0.85rem', margin: '0 0 4px 0', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Significance</h4>
              <p style={{ margin: 0, fontSize: '0.95rem', lineHeight: 1.5, color: '#444' }}>{mudra.significance}</p>
            </div>
          </div>

          {mudra.meanings && mudra.meanings.length > 0 && (
            <div style={{ marginTop: '8px' }}>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '12px' }}>Meanings</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {mudra.meanings.map((m, idx) => (
                  <div key={idx} className="card" style={{ display: 'flex', padding: '16px', gap: '16px' }}>
                    <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'rgba(85, 139, 100, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#558b64', flexShrink: 0 }}>
                      <Bookmark size={16} />
                    </div>
                    <div>
                      <h4 style={{ color: '#558b64', fontSize: '0.85rem', margin: '0 0 4px 0', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{m.context}</h4>
                      <p style={{ margin: 0, fontSize: '0.95rem', lineHeight: 1.5, color: '#444' }}>{m.meaning}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, padding: '16px 20px 32px 20px', background: 'linear-gradient(to top, var(--color-cream) 80%, rgba(244,233,216,0))', maxWidth: '430px', margin: '0 auto' }}>
        <button className="button-primary" onClick={() => navigate(`/practice/${mudra.id}`)}>Practice</button>
      </div>

    </div>
  );
}
