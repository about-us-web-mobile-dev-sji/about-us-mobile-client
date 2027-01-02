export type Slide = {
  id: string;
  image: number;
  title: string;
  description: string;
};

// Données mockées. Seul le slide 1 vient de la maquette ;
// les slides 2 et 3 sont des textes provisoires à remplacer.
export const SLIDES: Slide[] = [
  {
    id: '1',
    image: require('@/assets/images/walkthrough-1.png'),
    title: 'Posez vos questions\nà vos documents',
    description: 'Les documents de votre école,\nsimplement dans une conversation.',
  },
  {
    id: '2',
    image: require('@/assets/images/walkthrough-1.png'),
    title: 'Des réponses\nclaires et fiables',
    description: 'Chaque réponse s’appuie sur\nvos documents.',
  },
  {
    id: '3',
    image: require('@/assets/images/walkthrough-1.png'),
    title: 'Commencez\ndès maintenant',
    description: 'Connectez-vous pour retrouver\nvos documents.',
  },
];
