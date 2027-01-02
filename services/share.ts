import * as Clipboard from 'expo-clipboard';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system/legacy';
import * as Haptics from 'expo-haptics';

class ShareService {
  /**
   * Copier du texte dans le presse-papiers
   */
  async copyToClipboard(text: string, withHaptic: boolean = true): Promise<boolean> {
    try {
      await Clipboard.setStringAsync(text);
      
      if (withHaptic) {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }

      console.log('[ShareService] Text copied to clipboard.');
      return true;
    } catch (error) {
      console.error('[ShareService] Failed to copy to clipboard:', error);
      return false;
    }
  }

  /**
   * Récupérer le contenu du presse-papiers
   */
  async getFromClipboard(): Promise<string | null> {
    try {
      const text = await Clipboard.getStringAsync();
      return text || null;
    } catch (error) {
      console.error('[ShareService] Failed to get from clipboard:', error);
      return null;
    }
  }

  /**
   * Vérifier si le presse-papiers contient du texte
   */
  async hasClipboardContent(): Promise<boolean> {
    try {
      const text = await Clipboard.getStringAsync();
      return text !== null && text.length > 0;
    } catch (error) {
      console.error('[ShareService] Failed to check clipboard:', error);
      return false;
    }
  }

  /**
   * Partager du texte via le système de partage natif
   */
  async shareText(text: string, title?: string): Promise<boolean> {
    try {
      const isAvailable = await Sharing.isAvailableAsync();
      
      if (!isAvailable) {
        console.warn('[ShareService] Sharing is not available on this device.');
        return await this.copyToClipboard(text);
      }

      // Créer un fichier temporaire avec le texte
      const fileName = title ? `${title}.txt` : 'shared-text.txt';
      const fileUri = `${FileSystem.cacheDirectory}${fileName}`;
      
      await FileSystem.writeAsStringAsync(fileUri, text, {
        encoding: FileSystem.EncodingType.UTF8,
      });

      await Sharing.shareAsync(fileUri, {
        mimeType: 'text/plain',
        dialogTitle: title || 'Partager',
        UTI: 'public.plain-text',
      });

      // Nettoyer le fichier temporaire
      await FileSystem.deleteAsync(fileUri, { idempotent: true });

      console.log('[ShareService] Text shared successfully.');
      return true;
    } catch (error) {
      console.error('[ShareService] Failed to share text:', error);
      return false;
    }
  }

  /**
   * Partager un fichier
   */
  async shareFile(fileUri: string, mimeType?: string, title?: string): Promise<boolean> {
    try {
      const isAvailable = await Sharing.isAvailableAsync();
      
      if (!isAvailable) {
        console.warn('[ShareService] Sharing is not available on this device.');
        return false;
      }

      await Sharing.shareAsync(fileUri, {
        mimeType: mimeType || 'application/octet-stream',
        dialogTitle: title || 'Partager',
      });

      console.log('[ShareService] File shared successfully.');
      return true;
    } catch (error) {
      console.error('[ShareService] Failed to share file:', error);
      return false;
    }
  }

  /**
   * Copier une réponse avec formatage
   */
  async copyAnswer(content: string, citations?: Array<{ title: string; pageNumber: number }>): Promise<boolean> {
    try {
      let text = content;

      // Ajouter les citations si présentes
      if (citations && citations.length > 0) {
        text += '\n\nRéférences:\n';
        citations.forEach((citation, index) => {
          text += `${index + 1}. ${citation.title} (page ${citation.pageNumber})\n`;
        });
      }

      return await this.copyToClipboard(text);
    } catch (error) {
      console.error('[ShareService] Failed to copy answer:', error);
      return false;
    }
  }

  /**
   * Partager une réponse
   */
  async shareAnswer(
    content: string,
    citations?: Array<{ title: string; pageNumber: number }>,
    title?: string,
  ): Promise<boolean> {
    try {
      let text = content;

      // Ajouter les citations si présentes
      if (citations && citations.length > 0) {
        text += '\n\nRéférences:\n';
        citations.forEach((citation, index) => {
          text += `${index + 1}. ${citation.title} (page ${citation.pageNumber})\n`;
        });
      }

      return await this.shareText(text, title || 'Réponse');
    } catch (error) {
      console.error('[ShareService] Failed to share answer:', error);
      return false;
    }
  }

  /**
   * Copier une conversation entière
   */
  async copyConversation(messages: Array<{ role: 'user' | 'assistant'; content: string }>): Promise<boolean> {
    try {
      let text = 'Conversation\n\n';

      messages.forEach((message) => {
        const role = message.role === 'user' ? 'Vous' : 'Assistant';
        text += `${role}:\n${message.content}\n\n`;
      });

      return await this.copyToClipboard(text);
    } catch (error) {
      console.error('[ShareService] Failed to copy conversation:', error);
      return false;
    }
  }

  /**
   * Partager une conversation
   */
  async shareConversation(
    messages: Array<{ role: 'user' | 'assistant'; content: string }>,
    title?: string,
  ): Promise<boolean> {
    try {
      let text = 'Conversation\n\n';

      messages.forEach((message) => {
        const role = message.role === 'user' ? 'Vous' : 'Assistant';
        text += `${role}:\n${message.content}\n\n`;
      });

      return await this.shareText(text, title || 'Conversation');
    } catch (error) {
      console.error('[ShareService] Failed to share conversation:', error);
      return false;
    }
  }

  /**
   * Exporter une conversation au format JSON
   */
  async exportConversationJSON(
    messages: Array<{ role: 'user' | 'assistant'; content: string; createdAt: number }>,
    title: string,
  ): Promise<boolean> {
    try {
      const data = {
        title,
        exportedAt: new Date().toISOString(),
        messages,
      };

      const json = JSON.stringify(data, null, 2);
      const fileName = `${title.replace(/[^a-z0-9]/gi, '_')}.json`;
      const fileUri = `${FileSystem.cacheDirectory}${fileName}`;

      await FileSystem.writeAsStringAsync(fileUri, json, {
        encoding: FileSystem.EncodingType.UTF8,
      });

      const success = await this.shareFile(fileUri, 'application/json', title);

      // Nettoyer le fichier temporaire
      await FileSystem.deleteAsync(fileUri, { idempotent: true });

      return success;
    } catch (error) {
      console.error('[ShareService] Failed to export conversation:', error);
      return false;
    }
  }

  /**
   * Copier un lien
   */
  async copyLink(url: string): Promise<boolean> {
    try {
      return await this.copyToClipboard(url);
    } catch (error) {
      console.error('[ShareService] Failed to copy link:', error);
      return false;
    }
  }

  /**
   * Partager un lien
   */
  async shareLink(url: string, title?: string): Promise<boolean> {
    try {
      return await this.shareText(url, title || 'Lien');
    } catch (error) {
      console.error('[ShareService] Failed to share link:', error);
      return false;
    }
  }

  /**
   * Créer un fichier Markdown et le partager
   */
  async shareAsMarkdown(content: string, title: string): Promise<boolean> {
    try {
      const fileName = `${title.replace(/[^a-z0-9]/gi, '_')}.md`;
      const fileUri = `${FileSystem.cacheDirectory}${fileName}`;

      await FileSystem.writeAsStringAsync(fileUri, content, {
        encoding: FileSystem.EncodingType.UTF8,
      });

      const success = await this.shareFile(fileUri, 'text/markdown', title);

      // Nettoyer le fichier temporaire
      await FileSystem.deleteAsync(fileUri, { idempotent: true });

      return success;
    } catch (error) {
      console.error('[ShareService] Failed to share as markdown:', error);
      return false;
    }
  }
}

export const shareService = new ShareService();
