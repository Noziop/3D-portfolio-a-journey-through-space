export const StarsConfig = {
      // Étoiles - Ajout de chargement progressif
    count: 1000000,          // Nombre final d'étoiles (inchangé)
    initialCount: 50000,    // 10% des étoiles au démarrage initial
    batchSize: 100000,      // Nombre d'étoiles à ajouter par lot
    loadingDelay: 2000,     // Délai avant de commencer à charger plus d'étoiles
    batchDelay: 10000,       // Délai entre chaque lot d'étoiles
    size: {min: 0.5, max: 1.2}
};
