import React from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './TableApp.tsx';
import './styles.css';
import './types.d.ts';
import '@glideapps/glide-data-grid/dist/index.css';

const container = document.getElementById('root');
if (!container) {
  throw new Error('Root element not found');
}

const root = createRoot(container);
root.render(<App />);
