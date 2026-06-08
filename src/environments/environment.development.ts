import { createEnvironment } from './environment.factory';

export const environment = createEnvironment({
  production: false,
  apiUrl: 'http://localhost:5149',
});
