import { createEnvironment } from './environment.factory';

export const environment = createEnvironment({
  production: false,
  apiUrl: 'https://api-cinematickets-homol.com.br',
});
