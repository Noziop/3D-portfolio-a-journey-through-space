/**
 * Textes du portfolio : un fichier JSON par rubrique, sans rien de propre à la 3D
 * pour pouvoir les réutiliser sur les autres sites.
 * Format : { title, intro, sections: [{ heading, text?, items?, link? }] }
 */
import terre from './terre.json';
import mercure from './mercure.json';
import venus from './venus.json';
import mars from './mars.json';
import jupiter from './jupiter.json';
import saturne from './saturne.json';
import lune from './lune.json';

export const PAGES = { terre, mercure, venus, mars, jupiter, saturne, lune };
