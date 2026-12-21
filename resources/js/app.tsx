import './bootstrap';
import { createRoot } from 'react-dom/client';
import { createInertiaApp } from '@inertiajs/react';

const pages = import.meta.glob('./Pages/**/*.tsx', { eager: true });

createInertiaApp({
  title: (title) => (title ? `${title} — GNOTA` : 'GNOTA'),
  resolve: (name) => {
    const page = pages[`./Pages/${name}.tsx`] as { default: React.ComponentType };
    if (!page) {
      throw new Error(`Inertia page not found: ${name}`);
    }
    return page;
  },
  setup({ el, App, props }) {
    createRoot(el).render(<App {...props} />);
  },
});
