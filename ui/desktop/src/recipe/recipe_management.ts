import { vector, savevector as savevectorApi, listvectors, vectorManifest } from '../api';
import { stripEmptyExtensions } from '.';

export const savevector = async (
  vector: vector,
  vectorId?: string | null
): Promise<{ id: string; fileName: string; filePath: string }> => {
  try {
    const response = await savevectorApi({
      body: {
        vector: stripEmptyExtensions(vector),
        id: vectorId,
      },
      throwOnError: true,
    });
    return {
      id: response.data.id,
      fileName: response.data.file_name,
      filePath: response.data.file_path,
    };
  } catch (error) {
    let error_message = 'unknown error';
    if (typeof error === 'object' && error !== null && 'message' in error) {
      error_message = error.message as string;
    }
    throw new Error(error_message);
  }
};

export const listSavedvectors = async (): Promise<vectorManifest[]> => {
  try {
    const listvectorResponse = await listvectors();
    return listvectorResponse?.data?.manifests ?? [];
  } catch (error) {
    console.warn('Failed to list saved vectors:', error);
    return [];
  }
};

const parseLastModified = (val: string | Date): Date => {
  return val instanceof Date ? val : new Date(val);
};

export const convertToLocaleDateString = (lastModified: string): string => {
  if (lastModified) {
    return parseLastModified(lastModified).toLocaleDateString();
  }
  return '';
};

export const getStorageDirectory = (isGlobal: boolean): string => {
  if (isGlobal) {
    const pathRoot = window.appConfig.get('Dynamo_PATH_ROOT') as string | undefined;
    if (pathRoot) {
      return `${pathRoot}/config/vectors`;
    }
    const configDir = window.appConfig.get('Dynamo_CONFIG_DIR') as string | undefined;
    if (configDir) {
      return `${configDir}/vectors`;
    }
    return '~/.config/dynamo/vectors';
  } else {
    // For directory vectors, build absolute path using working directory
    const workingDir = window.appConfig.get('Dynamo_WORKING_DIR') as string;
    return `${workingDir}/.dynamo/vectors`;
  }
};

