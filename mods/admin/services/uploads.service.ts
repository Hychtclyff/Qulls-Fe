import { API_ENDPOINT, apiClient } from '@/lib/api';

export interface UploadImageResponse {
  url: string;
  provider: 'uploadthing' | 'local';
}

export const uploadsApi = {
  uploadImage: async (file: File): Promise<UploadImageResponse> => {
    const dataBase64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          resolve(reader.result);
        } else {
          reject(new Error('Failed to read file'));
        }
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });

    const mimeType = (
      [
        'image/png',
        'image/jpeg',
        'image/webp',
        'image/gif',
        'image/svg+xml',
        'application/pdf',
      ].includes(file.type)
        ? file.type
        : 'image/png'
    ) as
      | 'image/png'
      | 'image/jpeg'
      | 'image/webp'
      | 'image/gif'
      | 'image/svg+xml'
      | 'application/pdf';

    const response = await apiClient.post<{ data: UploadImageResponse }>(
      API_ENDPOINT.UPLOAD_IMAGE,
      {
        fileName: file.name,
        mimeType,
        dataBase64,
      },
    );
    return response.data.data;
  },
};
