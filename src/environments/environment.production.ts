import { createEnvironment } from './environment.factory';

export const environment = createEnvironment({
  production: true,
  apiUrl: 'https://api-cinematickets.com.br',
});
