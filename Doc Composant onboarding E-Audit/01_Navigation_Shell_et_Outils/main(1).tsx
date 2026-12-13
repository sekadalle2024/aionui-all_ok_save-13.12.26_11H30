import {createRoot} from 'react-dom/client';
import * as XLSX from 'xlsx';
import App from './App.tsx';
import {AtelierProvider} from './contexts/AtelierContext.tsx';
import {CiaToolboxProvider} from './contexts/CiaToolboxContext.tsx';
import {GeminiLiveProvider} from './contexts/GeminiLiveContext.tsx';
import {ProductDemoProvider} from './contexts/ProductDemoContext.tsx';
import {ScreenRecorderProvider} from './contexts/ScreenRecorderContext.tsx';
import {ThemeProvider} from './contexts/ThemeContext.tsx';
import './index.css';

(window as unknown as { XLSX?: typeof XLSX }).XLSX = XLSX;

createRoot(document.getElementById('root')!).render(
  <ThemeProvider>
    <ScreenRecorderProvider>
      <CiaToolboxProvider>
        <AtelierProvider>
          <GeminiLiveProvider>
            <ProductDemoProvider>
              <App />
            </ProductDemoProvider>
          </GeminiLiveProvider>
        </AtelierProvider>
      </CiaToolboxProvider>
    </ScreenRecorderProvider>
  </ThemeProvider>,
);
