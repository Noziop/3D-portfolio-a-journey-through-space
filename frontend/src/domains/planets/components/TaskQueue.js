import { PlanetsConfig } from '@planets/models/planets.config';
/**
 * Gestionnaire de file d'attente pour exécuter des tâches de façon non-bloquante
 * Permet d'éviter de bloquer le thread principal lors d'opérations coûteuses
 * en les découpant en micro-tâches
 */
export default class TaskQueue {
  /**
   * Constructeur privé (utilisez getInstance())
   */
  constructor() {
    // File d'attente de tâches à exécuter progressivement
    this.tasks = [];

    // Indicateur de traitement de file en cours
    this.isProcessing = false;

    // Configuration de la durée maximum d'une tâche en ms
    this.maxTaskDuration = 5; // 5ms max par tâche pour éviter les blocages UI

    // Statistiques
    this.stats = {
      totalTasksProcessed: 0,
      totalProcessingTime: 0,
      averageTaskTime: 0
    };

    // Niveaux de priorité
    this.PRIORITY = {
      HIGH: 3,
      NORMAL: 2,
      LOW: 1,
      BACKGROUND: 0
    };
  }

  /**
   * Obtient l'instance unique (singleton)
   * @returns {TaskQueue} L'instance unique
   */
  static getInstance() {
    if (!TaskQueue.instance) {
      TaskQueue.instance = new TaskQueue();
    }
    return TaskQueue.instance;
  }

  /**
   * Ajoute une tâche à la file d'attente
   * @param {Function} task - Fonction à exécuter, doit retourner true si réussie
   * @param {Number} priority - Priorité (PRIORITY.HIGH, NORMAL, LOW, BACKGROUND)
   * @param {String} id - Identifiant unique (optionnel)
   * @returns {Promise} Promesse résolue quand la tâche est terminée
   */
  addTask(task, priority = 2, id = null) {
    return new Promise((resolve, reject) => {
      // Générer un ID si non fourni
      const taskId = id || `task-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

      // Ajouter à la file d'attente
      this.tasks.push({
        id: taskId,
        task: task,
        priority: priority,
        resolve: resolve,
        reject: reject,
        addedTime: Date.now()
      });

      // Démarrer le traitement si pas déjà en cours
      if (!this.isProcessing) {
        this.processQueue();
      }
    });
  }

  /**
   * Traite la file d'attente en respectant le budget temps pour l'UI
   * @private
   */
  processQueue() {
    if (this.tasks.length === 0) {
      this.isProcessing = false;
      return;
    }

    this.isProcessing = true;

    // Trier par priorité (plus haute priorité d'abord)
    this.tasks.sort((a, b) => b.priority - a.priority);

    // Utiliser requestAnimationFrame pour synchroniser avec le rendu
    requestAnimationFrame(() => {
      const startTime = performance.now();

      // Traiter les tâches jusqu'à atteindre la limite de temps
      let tasksProcessed = 0;

      while (this.tasks.length > 0 && performance.now() - startTime < this.maxTaskDuration) {
        const nextTask = this.tasks.shift();
        const taskStartTime = performance.now();

        try {
          // Exécuter la tâche
          const result = nextTask.task();

          // Si la tâche renvoie true, elle est considérée comme réussie
          if (result) {
            nextTask.resolve(result);
          } else {
            // Si false, remettre la tâche dans la file pour réessayer plus tard
            // en diminuant sa priorité pour éviter les blocages
            nextTask.priority = Math.max(0, nextTask.priority - 1);
            this.tasks.push(nextTask);
          }
        } catch (error) {
          console.error(`Erreur lors de l'exécution de la tâche ${nextTask.id}:`, error);
          nextTask.reject(error);
        }

        // Mesurer le temps d'exécution
        const taskTime = performance.now() - taskStartTime;

        // Mettre à jour les statistiques
        this.stats.totalTasksProcessed++;
        this.stats.totalProcessingTime += taskTime;
        this.stats.averageTaskTime = this.stats.totalProcessingTime / this.stats.totalTasksProcessed;

        tasksProcessed++;
      }

      // Diagnostics
      if (tasksProcessed > 0 && this.tasks.length > 0) {
        console.debug(`TaskQueue: ${tasksProcessed} tâches traitées, ${this.tasks.length} en attente. Temps moyen: ${this.stats.averageTaskTime.toFixed(2)}ms`);
      }

      // Continuer le traitement au prochain frame si la file n'est pas vide
      if (this.tasks.length > 0) {
        this.processQueue();
      } else {
        this.isProcessing = false;
      }
    });
  }

  /**
   * Annule une tâche par son ID
   * @param {String} taskId - ID de la tâche à annuler
   * @returns {Boolean} true si la tâche a été trouvée et annulée
   */
  cancelTask(taskId) {
    const index = this.tasks.findIndex(task => task.id === taskId);
    if (index !== -1) {
      const task = this.tasks[index];
      this.tasks.splice(index, 1);
      task.reject(new Error('Task cancelled'));
      return true;
    }
    return false;
  }

  /**
   * Vide entièrement la file d'attente
   */
  clearAll() {
    const tasksToCancel = [...this.tasks];
    this.tasks = [];

    // Rejeter toutes les promesses des tâches annulées
    tasksToCancel.forEach(task => {
      task.reject(new Error('Queue cleared'));
    });
  }

  /**
   * Obtient les statistiques d'exécution
   * @returns {Object} Statistiques d'exécution
   */
  getStats() {
    return { ...this.stats };
  }

  /**
   * Définit la durée maximum d'une série de tâches par frame
   * @param {Number} durationMs - Durée en millisecondes
   */
  setMaxTaskDuration(durationMs) {
    this.maxTaskDuration = Math.max(1, durationMs);
  }
}
