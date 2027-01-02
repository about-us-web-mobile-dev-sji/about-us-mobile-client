export class DocumentNotFoundError extends Error {
  constructor() {
    super('Ce document est introuvable dans la médiathèque.');
    this.name = 'DocumentNotFoundError';
  }
}
