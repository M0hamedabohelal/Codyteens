import React from 'react';
import { AppProviders } from './providers/AppProviders';
import { MainRouter } from './router/routes';

export function App() {
  return (
    <AppProviders>
      <MainRouter />
    </AppProviders>
  );
}

export default App;
