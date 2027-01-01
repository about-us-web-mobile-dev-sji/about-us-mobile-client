export type SchoolDocument = {
  id: string;
  name: string;
  version: string;
  size: string;
  pages: number;
  excerpt: string;
};

export type HistoryItem = {
  id: string;
  title: string;
  question: string;
  time: string;
};

export const SCHOOL_DOCUMENTS: SchoolDocument[] = [
  {
    id: '1',
    name: 'Règlement intérieur 2026',
    version: 'v3',
    size: '1,2 Mo',
    pages: 32,
    excerpt:
      'Le passage est soumis à la validation des 60 crédits ECTS de l’année et des UE requises.',
  },
  {
    id: '2',
    name: 'Procédure d’inscription',
    version: 'v2',
    size: '860 Ko',
    pages: 12,
    excerpt:
      'Les inscriptions administratives et pédagogiques doivent être finalisées avant la rentrée.',
  },
  {
    id: '3',
    name: 'Calendrier des examens S1',
    version: 'v1',
    size: '340 Ko',
    pages: 4,
    excerpt: 'Les résultats sont examinés lors du jury de fin d’année de la promotion.',
  },
  {
    id: '4',
    name: 'Consignes de sécurité du labo',
    version: 'v1',
    size: '680 Ko',
    pages: 6,
    excerpt: 'Le port de la blouse et des lunettes de protection est obligatoire en laboratoire.',
  },
  {
    id: '5',
    name: 'Charte informatique',
    version: 'v2',
    size: '540 Ko',
    pages: 8,
    excerpt: 'Les ressources numériques de l’école sont réservées à un usage pédagogique.',
  },
];

export const HISTORY_ITEMS: HistoryItem[] = [
  { id: '1', title: 'Passage en ING5', question: 'Quelles sont les conditions de passage en ING5 ?', time: 'Aujourd’hui' },
  { id: '2', title: 'Tarifs de la cantine', question: 'Quels sont les tarifs de la cantine ?', time: 'Aujourd’hui' },
  { id: '3', title: 'Inscription semestre 2', question: 'Comment s’inscrire au second semestre ?', time: 'Hier' },
  { id: '4', title: 'Règlement et absences', question: 'Quelles sont les règles en cas d’absence ?', time: 'Hier' },
  { id: '5', title: 'Sécurité au laboratoire', question: 'Quelles sont les consignes de sécurité du labo ?', time: 'Cette semaine' },
];
