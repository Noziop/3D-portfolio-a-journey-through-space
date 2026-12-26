/** Profil de l'appareil, évalué au chargement */
const coarse = window.matchMedia('(pointer: coarse)').matches;
const small = Math.min(window.innerWidth, window.innerHeight) < 600;

export const Device = {
  touch: coarse,
  small,
  lowPower: coarse || small
};

/**
 * Champ de vision vertical : élargi en portrait pour garder assez de champ
 * horizontal.
 */
export const fieldOfView = (base, aspect) => {
  const wanted = 2 * Math.atan(Math.tan((65 / 2) * Math.PI / 180) / aspect) * 180 / Math.PI;
  return Math.min(95, Math.max(base, wanted));
};
