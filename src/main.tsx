import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/patrick-hand/latin-400.css';
import App from './App';
import { applyTheme, resolveTheme } from './utils/theme';
import './styles/classic.css';

import { device } from './device.mjs';
import { STORAGE_KEY, decodeNotes } from './utils/notes';

device({
  kind:'notes', empty:{version:2,notes:[]},
  validate(d:unknown) {
    const raw=JSON.stringify(d);
    if(raw.length>4500000) throw Error('size');
    return {version:2,notes:decodeNotes(raw)};
  },
  read() {
    const raw=localStorage.getItem(STORAGE_KEY);
    return {raw,doc:raw===null?{version:2,notes:[]}:JSON.parse(raw)};
  },
  write(s:{raw:string|null},d:unknown) {
    if(localStorage.getItem(STORAGE_KEY)!==s.raw || document.querySelector('textarea:focus'))throw Error('retry');
    localStorage.setItem(STORAGE_KEY,JSON.stringify(d));
    window.dispatchEvent(new StorageEvent('storage',{key:STORAGE_KEY}));
  }
});

applyTheme(resolveTheme(window.matchMedia('(prefers-color-scheme: dark)').matches, null));

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    // A failed offline install never prevents normal use or local note saving.
    const scope = new URL(import.meta.env.BASE_URL, document.baseURI);
    navigator.serviceWorker.register(new URL('sw.js', scope), { scope: scope.pathname }).catch(() => {});
  }, { once: true });
}
