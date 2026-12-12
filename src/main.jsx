import React from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import App from './App';
import { setupStore } from './app/store';
import { loadState, persist } from './app/persistence';
import { fetchStudents } from './features/students/studentsSlice';
import './styles.css';

const store = setupStore(loadState(), { log: import.meta.env.DEV });
persist(store);
store.dispatch(fetchStudents());

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </React.StrictMode>,
);
