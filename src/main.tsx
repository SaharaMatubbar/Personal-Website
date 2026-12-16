import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App';
import {RouterProvider} from './router';
import {MusicProvider} from './music/MusicProvider';
import './styles.css';
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider>
      <MusicProvider>
        <App/>
      </MusicProvider>
    </RouterProvider>
  </StrictMode>,
);
