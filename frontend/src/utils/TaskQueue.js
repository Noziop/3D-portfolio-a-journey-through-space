/**
 * TaskQueue.js - Système de file d'attente pour exécuter des tâches gourmandes en ressources
 * de manière non-bloquante pour l'interface utilisateur.
 */

export class TaskQueue {
  constructor() {
    // File d'attente des tâches à exécuter
    this.queue = [];

    // Indicateur pour savoir si le traitement est en cours
    this.processing = false;

    // Temps maximum par cycle de traitement (en ms)
    this.maxTimePerCycle = 5;

    // Temps de pause entre les cycles (en ms) pour laisser respirer l'UI
    this.pauseBetweenCycles = 1;

    // Compteurs pour les statistiques
    this.stats = {
      totalTasksCreated: 0,
      totalTasksCompleted: 0,
      tasksPerCycle: []
    };
  }

  /**
   * Ajoute une tâche à la file d'attente
   * @param {Function} task - La fonction à exécuter
   * @param {number} priority - Priorité de la tâche (plus élevé = plus prioritaire, défaut: 0)
   * @param {string} [label] - Étiquette optionnelle pour identifier la tâche
   * @returns {Promise} Une promesse résolue lorsque la tâche est terminée
   */
  addTask(task, priority = 0, label = '') {
    this.stats.totalTasksCreated++;

    return new Promise((resolve, reject) => {
      // Créer l'objet tâche
      const taskObj = {
        task,
        priority,
        label,
        resolve,
        reject,
        created: Date.now()
      };

      // Ajouter à la file d'attente
      this.queue.push(taskObj);

      // Trier la file par priorité (décroissante)
      this.queue.sort((a, b) => b.priority - a.priority);

      // Démarrer le traitement si ce n'est pas déjà fait
      if (!this.processing) {
        this.processQueue();
      }
    });
  }

  /**
   * Traite la file d'attente de tâches de façon à ne pas bloquer l'interface utilisateur
   * Exécute des tâches jusqu'à atteindre la limite de temps par cycle
   */
  processQueue() {
    if (this.queue.length === 0) {
      this.processing = false;
      return;
    }

    this.processing = true;

    // Utiliser requestAnimationFrame pour s'aligner sur les frames d'affichage
    requestAnimationFrame(() => {
      const startTime = performance.now();
      let tasksProcessed = 0;

      // Traiter des tâches jusqu'à atteindre la limite de temps ou vider la file
      while (
        this.queue.length > 0 &&
        performance.now() - startTime < this.maxTimePerCycle
      ) {
        const nextTask = this.queue.shift();

        try {
          // Exécuter la tâche et résoudre la promesse
          const result = nextTask.task();
          nextTask.resolve(result);

          // Mettre à jour les statistiques
          this.stats.totalTasksCompleted++;
          tasksProcessed++;
        } catch (error) {
          // En cas d'erreur, rejeter la promesse
          nextTask.reject(error);
          console.error(`Erreur dans la tâche ${nextTask.label}:`, error);
        }
      }

      // Enregistrer les statistiques du cycle
      this.stats.tasksPerCycle.push(tasksProcessed);
      if (this.stats.tasksPerCycle.length > 60) {
        this.stats.tasksPerCycle.shift(); // Garder seulement les 60 derniers cycles
      }

      // S'il reste des tâches, programmer le prochain cycle avec un court délai
      if (this.queue.length > 0) {
        setTimeout(() => this.processQueue(), this.pauseBetweenCycles);
      } else {
        this.processing = false;
      }
    });
  }

  /**
   * Vide la file d'attente et annule toutes les tâches en attente
   */
  clearQueue() {
    const canceledCount = this.queue.length;

    // Rejeter toutes les promesses avec une erreur d'annulation
    this.queue.forEach(task => {
      task.reject(new Error('Task canceled: Queue cleared'));
    });

    this.queue = [];
    this.processing = false;

    return canceledCount;
  }

  /**
   * Renvoie des statistiques sur l'état actuel de la file d'attente
   */
  getStats() {
    const avgTasksPerCycle = this.stats.tasksPerCycle.length
      ? this.stats.tasksPerCycle.reduce((sum, count) => sum + count, 0) / this.stats.tasksPerCycle.length
      : 0;

    return {
      queueLength: this.queue.length,
      processing: this.processing,
      totalCreated: this.stats.totalTasksCreated,
      totalCompleted: this.stats.totalTasksCompleted,
      averageTasksPerCycle: avgTasksPerCycle,
      estimatedTimeToCompletion: this.queue.length > 0
        ? (this.queue.length / avgTasksPerCycle) * (this.maxTimePerCycle + this.pauseBetweenCycles)
        : 0
    };
  }

  /**
   * Ajuste les paramètres de performance de la file d'attente
   */
  setPerformanceParams(maxTimePerCycle, pauseBetweenCycles) {
    if (maxTimePerCycle > 0) {
      this.maxTimePerCycle = maxTimePerCycle;
    }

    if (pauseBetweenCycles >= 0) {
      this.pauseBetweenCycles = pauseBetweenCycles;
    }
  }
}

// File d'attente partagée (singleton) pour une utilisation globale
export const sharedTaskQueue = new TaskQueue();
