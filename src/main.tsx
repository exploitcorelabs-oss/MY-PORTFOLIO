import { domAnimation, LazyMotion, MotionConfig } from 'framer-motion';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HelmetProvider } from 'react-helmet-async';
import { BrowserRouter } from 'react-router-dom';
import { App } from './App';
import { SiteProvider } from './context/site';
import { ToastProvider } from './context/toast';
import './index.css';

// Metadata written at build time is for crawlers that do not run scripts.
// The app renders its own, so drop the static copy to avoid duplicates.
document.querySelectorAll('[data-static]').forEach((node) => node.remove());

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HelmetProvider>
      <LazyMotion features={domAnimation} strict>
        <MotionConfig reducedMotion="user">
          <BrowserRouter>
            <SiteProvider>
              <ToastProvider>
                <App />
              </ToastProvider>
            </SiteProvider>
          </BrowserRouter>
        </MotionConfig>
      </LazyMotion>
    </HelmetProvider>
  </StrictMode>,
);
