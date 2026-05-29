import { Routes, Route } from 'react-router-dom';
import HomeView from './views/HomeView';
import MudraGridView from './views/MudraGridView';
import CategoryDetailView from './views/CategoryDetailView';
import MudraDetailView from './views/MudraDetailView';
import ARPracticeView from './views/ARPracticeView';

function App() {
  return (
    <div style={{ margin: '0 auto', minHeight: '100vh', backgroundColor: 'var(--color-cream)', position: 'relative', overflow: 'hidden' }}>
      <Routes>
        <Route path="/" element={<HomeView />} />
        <Route path="/grid" element={<MudraGridView />} />
        <Route path="/category/:categoryId" element={<CategoryDetailView />} />
        <Route path="/detail/:id" element={<MudraDetailView />} />
        <Route path="/practice/:id" element={<ARPracticeView />} />
        <Route path="/practice-sequence/:categoryId/:index" element={<ARPracticeView />} />
      </Routes>
    </div>
  );
}

export default App;
