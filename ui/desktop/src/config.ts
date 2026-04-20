export const getApiUrl = (endpoint: string): string => {
  const DynamoApiHost = String(window.appConfig.get('Dynamo_API_HOST') || '');
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return `${DynamoApiHost}${cleanEndpoint}`;
};

