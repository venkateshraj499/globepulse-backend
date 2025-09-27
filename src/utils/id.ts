export const createStoryId = (url: string): string => {
  return Buffer.from(url, 'utf8').toString('base64url');
};

export const extractUrlFromId = (id: string): string | null => {
  try {
    return Buffer.from(id, 'base64url').toString('utf8');
  } catch (error) {
    return null;
  }
};
