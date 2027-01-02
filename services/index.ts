// Services d'interface utilisateur
export { ThemeProvider, useTheme, useThemedStyles } from './theme';
export type { ThemePreference, ThemeColors, ThemeMode } from './theme';

export { LanguageProvider, useLanguage, LANGUAGES } from './language';
export type { Language } from './language';

export { PreferencesProvider, usePreferences } from './offline-preferences';
export type { UserPreferences } from './offline-preferences';

export { AccessibilityProvider, useAccessibility, useScreenReaderAnnouncement, AccessibilityUtils } from './accessibility';
export type { AccessibilitySettings, FontScale, ContrastMode } from './accessibility';

// Services réseau et connectivité
export { NetworkProvider, useNetwork } from './network';
export type { NetworkStatus } from './network';

// Services de stockage et base de données
export { localDatabase } from './database';
export type { Conversation, Message, Citation, Document } from './database';

export { offlineQueue } from './offline-queue';
export type { QueuedMessage } from './offline-queue';

export { offlineDocument } from './offline-document';

export { offlineCitation } from './offline-citation';
export type { CitationWithDocument } from './offline-citation';

export { localSearch } from './local-search';
export type { SearchResult, SearchFilters } from './local-search';

// Services de sécurité et authentification
export { secureStorage } from './secure-storage';
export type { TokenType } from './secure-storage';

// Services de fichiers et partage
export { filePicker } from './file-picker';
export type { PickedFile } from './file-picker';

export { shareService } from './share';

// Services de synchronisation
export { syncService } from './sync';
export type { SyncStatus, SyncResult } from './sync';

// Couleurs du thème
export { THEME_COLORS } from './theme-colors';
