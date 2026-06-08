import { Environment } from './environment.type';

type CreateEnvironmentParams = {
  production: boolean;
  apiUrl: string;
};

export function createEnvironment(params: CreateEnvironmentParams): Environment {
  const apiUrl = removeTrailingSlash(params.apiUrl);

  return {
    production: params.production,
    apiUrl,
  };
}

function removeTrailingSlash(value: string): string {
  return value.replace(/\/$/, '');
}
