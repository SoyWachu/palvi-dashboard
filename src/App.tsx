import { useState } from 'react';
import type { DatasetKey } from './types';
import { useMetrics } from './utils/useMetrics';
import { Header, Dashboard } from './components';
import './styles/index.css';

export default function App() {
  const [active, setActive] = useState<DatasetKey>('A');
  const { data, loading, error } = useMetrics();

  if (loading) {
    return (
      <div className="app-loading">
        <div className="app-loading-bar" />
        <p>Cargando métricas…</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="app-loading">
        <p>Error cargando métricas: {error}</p>
      </div>
    );
  }

  return (
    <div className="app">
      <Header active={active} onSwitch={setActive} />
      <Dashboard dataset={data[active]} datasetKey={active} />
    </div>
  );
}
