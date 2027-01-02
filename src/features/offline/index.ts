// API publique de la feature offline. Rien n'est encore branché aux écrans :
// le chat passera par ces services quand le mode hors ligne sera activé.
export { syncService } from './application/sync';
export type { SyncResult, SyncStatus } from './application/sync';
export type { Citation, Conversation, Document, Message } from './domain/offline.models';
