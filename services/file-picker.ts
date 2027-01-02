import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system/legacy';

export type PickedFile = {
  uri: string;
  name: string;
  size: number;
  mimeType: string;
  type: 'image' | 'document';
};

class FilePickerService {

  async pickDocument(): Promise<PickedFile | null> {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*'],
        copyToCacheDirectory: true,
      });

      if (result.canceled) {
        return null;
      }

      const asset = result.assets[0];
      const fileInfo = await FileSystem.getInfoAsync(asset.uri);
      const size = fileInfo.exists && 'size' in fileInfo ? fileInfo.size : 0;

      return {
        uri: asset.uri,
        name: asset.name,
        size,
        mimeType: asset.mimeType || 'application/octet-stream',
        type: this.getFileType(asset.mimeType || ''),
      };
    } catch (error) {
      console.error('[FilePickerService] Failed to pick document:', error);
      return null;
    }
  }


  async pickImage(): Promise<PickedFile | null> {
    try {

      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        console.warn('[FilePickerService] Media library permission denied.');
        return null;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 0.8,
      });

      if (result.canceled) {
        return null;
      }

      const asset = result.assets[0];
      const fileInfo = await FileSystem.getInfoAsync(asset.uri);
      const size = fileInfo.exists && 'size' in fileInfo ? fileInfo.size : 0;

  const name = asset.uri.split('/').pop() || 'image.jpg';

      return {
        uri: asset.uri,
        name,
        size,
        mimeType: 'image/jpeg',
        type: 'image',
      };
    } catch (error) {
      console.error('[FilePickerService] Failed to pick image:', error);
      return null;
    }
  }

  /**
   * Prendre une photo avec la caméra
   */
  async takePhoto(): Promise<PickedFile | null> {
    try {
      // Demander les permissions
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        console.warn('[FilePickerService] Camera permission denied.');
        return null;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 0.8,
      });

      if (result.canceled) {
        return null;
      }

      const asset = result.assets[0];
      const fileInfo = await FileSystem.getInfoAsync(asset.uri);
      const size = fileInfo.exists && 'size' in fileInfo ? fileInfo.size : 0;

      const timestamp = Date.now();
      const name = `photo_${timestamp}.jpg`;

      return {
        uri: asset.uri,
        name,
        size,
        mimeType: 'image/jpeg',
        type: 'image',
      };
    } catch (error) {
      console.error('[FilePickerService] Failed to take photo:', error);
      return null;
    }
  }

  /**
   * Choisir plusieurs documents
   */
  async pickMultipleDocuments(): Promise<PickedFile[]> {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*'],
        copyToCacheDirectory: true,
        multiple: true,
      });

      if (result.canceled) {
        return [];
      }

      const files: PickedFile[] = [];

      for (const asset of result.assets) {
        const fileInfo = await FileSystem.getInfoAsync(asset.uri);
        const size = fileInfo.exists && 'size' in fileInfo ? fileInfo.size : 0;

        files.push({
          uri: asset.uri,
          name: asset.name,
          size,
          mimeType: asset.mimeType || 'application/octet-stream',
          type: this.getFileType(asset.mimeType || ''),
        });
      }

      return files;
    } catch (error) {
      console.error('[FilePickerService] Failed to pick multiple documents:', error);
      return [];
    }
  }

  /**
   * Déterminer le type de fichier
   */
  private getFileType(mimeType: string): 'image' | 'document' {
    if (mimeType.startsWith('image/')) {
      return 'image';
    }
    return 'document';
  }

  /**
   * Valider la taille du fichier
   */
  validateFileSize(file: PickedFile, maxSizeMB: number): boolean {
    const maxSizeBytes = maxSizeMB * 1024 * 1024;
    return file.size <= maxSizeBytes;
  }

  /**
   * Valider le type de fichier
   */
  validateFileType(file: PickedFile, allowedTypes: string[]): boolean {
    return allowedTypes.some((type) => file.mimeType.includes(type));
  }

  /**
   * Formater la taille du fichier
   */
  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 B';

    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
  }

  /**
   * Copier un fichier dans le cache de l'app
   */
  async copyToCache(file: PickedFile): Promise<string> {
    try {
      const cacheDir = `${FileSystem.cacheDirectory}uploads/`;
      const dirInfo = await FileSystem.getInfoAsync(cacheDir);

      if (!dirInfo.exists) {
        await FileSystem.makeDirectoryAsync(cacheDir, { intermediates: true });
      }

      const timestamp = Date.now();
      const extension = file.name.split('.').pop() || 'bin';
      const newPath = `${cacheDir}${timestamp}.${extension}`;

      await FileSystem.copyAsync({
        from: file.uri,
        to: newPath,
      });

      return newPath;
    } catch (error) {
      console.error('[FilePickerService] Failed to copy file to cache:', error);
      throw error;
    }
  }

  /**
   * Nettoyer le cache des fichiers uploadés
   */
  async clearUploadCache(): Promise<void> {
    try {
      const cacheDir = `${FileSystem.cacheDirectory}uploads/`;
      const dirInfo = await FileSystem.getInfoAsync(cacheDir);

      if (dirInfo.exists) {
        await FileSystem.deleteAsync(cacheDir, { idempotent: true });
        await FileSystem.makeDirectoryAsync(cacheDir, { intermediates: true });
      }

      console.log('[FilePickerService] Upload cache cleared.');
    } catch (error) {
      console.error('[FilePickerService] Failed to clear upload cache:', error);
      throw error;
    }
  }

  /**
   * Vérifier les permissions de la caméra
   */
  async checkCameraPermission(): Promise<boolean> {
    try {
      const permission = await ImagePicker.getCameraPermissionsAsync();
      return permission.granted;
    } catch (error) {
      console.error('[FilePickerService] Failed to check camera permission:', error);
      return false;
    }
  }

  /**
   * Vérifier les permissions de la galerie
   */
  async checkMediaLibraryPermission(): Promise<boolean> {
    try {
      const permission = await ImagePicker.getMediaLibraryPermissionsAsync();
      return permission.granted;
    } catch (error) {
      console.error('[FilePickerService] Failed to check media library permission:', error);
      return false;
    }
  }
}

export const filePicker = new FilePickerService();
