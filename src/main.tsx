import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Suppress Pointer Lock errors that crash the AI Studio preview
const originalRequestPointerLock = Element.prototype.requestPointerLock;
Element.prototype.requestPointerLock = function(options) {
  try {
    const promise = originalRequestPointerLock.call(this, options);
    if (promise && typeof promise.catch === 'function') {
      promise.catch((e: any) => console.warn('Pointer lock suppressed:', e.message));
    }
    return promise;
  } catch (e: any) {
    console.warn('Pointer lock suppressed:', e.message);
  }
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
