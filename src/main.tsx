import React from 'react';
import {createRoot} from 'react-dom/client';
import {App} from './App';
import './style.css';
createRoot(document.getElementById('root')!).render(<App/>);
if(location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1')navigator.serviceWorker?.register('./sw.js').catch(()=>{});
