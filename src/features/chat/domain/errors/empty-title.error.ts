export class EmptyTitleError extends Error {
  constructor() {
    super('Le titre ne peut pas être vide.');
    this.name = 'EmptyTitleError';
  }
}
