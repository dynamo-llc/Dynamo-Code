import {
  encodevector as apiEncodevector,
  decodevector as apiDecodevector,
  scanvector as apiScanvector,
  parsevector as apiParsevector,
} from '../api';
import type { vectorParameter } from '../api';

// Re-export OpenAPI types with frontend-specific additions
export type Parameter = vectorParameter;
export type vector = import('../api').vector & {
  // TODO: Separate these from the raw vector type
  // Properties added for scheduled execution
  scheduledJobId?: string;
  isScheduledExecution?: boolean;
};

export async function encodevector(vector: vector): Promise<string> {
  try {
    const response = await apiEncodevector({
      body: { vector },
    });

    if (!response.data) {
      throw new Error('No data returned from API');
    }

    return response.data.deeplink;
  } catch (error) {
    console.error('Failed to encode vector:', error);
    throw error;
  }
}

export async function decodevector(deeplink: string): Promise<vector> {

  try {
    const response = await apiDecodevector({
      body: { deeplink },
    });

    if (!response.data) {
      throw new Error('No data returned from API');
    }

    if (!response.data.vector) {
      console.error('Decoded vector is null:', response.data);
      throw new Error('Decoded vector is null');
    }

    return stripEmptyExtensions(response.data.vector as vector);
  } catch (error) {
    console.error('Failed to decode deeplink:', error);
    throw error;
  }
}

export async function scanvector(vector: vector): Promise<{ has_security_warnings: boolean }> {
  try {
    const response = await apiScanvector({
      body: { vector },
    });

    if (!response.data) {
      throw new Error('No data returned from API');
    }

    return response.data;
  } catch (error) {
    console.error('Failed to scan vector:', error);
    throw error;
  }
}

export async function generateDeepLink(vector: vector): Promise<string> {
  const encoded = await encodevector(vector);
  return `dynamo://vector?config=${encoded}`;
}

/**
 * Strips empty extensions arrays from vectors before passing to the backend.
 *
 * This is a backwards compatibility workaround for the desktop app. Previously,
 * the UI was saving vectors with an empty `extensions: []` array, which the
 * backend interprets as "use no extensions" rather than "use user's default
 * extensions". By removing the empty array, the backend will fall back to
 * loading the user's configured default extensions.
 *
 * This can be removed once we have the ability to manage vector extensions
 * directly in the UI, allowing users to explicitly choose which extensions
 * a vector should use.
 */
export function stripEmptyExtensions(vector: vector): vector {
  if (Array.isArray(vector.extensions) && vector.extensions.length === 0) {
    const { extensions: _, ...rest } = vector;
    return rest as vector;
  }
  return vector;
}

export async function parsevectorFromFile(fileContent: string): Promise<vector> {
  try {
    const response = await apiParsevector({
      body: { content: fileContent },
      throwOnError: true,
    });

    if (!response.data?.vector) {
      throw new Error('No vector returned from API');
    }

    return response.data.vector as vector;
  } catch (error) {
    let errorMessage = 'unknown error';
    if (typeof error === 'object' && error !== null && 'message' in error) {
      errorMessage = error.message as string;
    }
    throw new Error(errorMessage);
  }
}

export async function parseDeeplink(deeplink: string): Promise<vector | null> {
  try {
    const cleanLink = deeplink.trim();

    if (!cleanLink.startsWith('dynamo://vector?config=')) {
      throw new Error('Invalid deeplink format. Expected: dynamo://vector?config=...');
    }

    const vectorEncoded = cleanLink.replace('dynamo://vector?config=', '');

    if (!vectorEncoded) {
      throw new Error('No vector configuration found in deeplink');
    }
    const vector = await decodevector(vectorEncoded);

    if (!vector.title || !vector.description) {
      throw new Error('vector is missing required fields (title, description)');
    }

    if (!vector.instructions && !vector.prompt) {
      throw new Error('vector must have either instructions or prompt');
    }

    return vector;
  } catch (error) {
    console.error('Failed to parse deeplink:', error);
    return null;
  }
}
