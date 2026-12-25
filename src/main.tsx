import { NightSky } from './NightSky';
import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App';
import {RouterProvider} from './router';
import {MusicProvider} from './music/MusicProvider';
import './styles.css';
import './theme.css';
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <NightSky/>
    <RouterProvider>
      <MusicProvider>
        <App/>
      </MusicProvider>
    </RouterProvider>
  </StrictMode>,
);
