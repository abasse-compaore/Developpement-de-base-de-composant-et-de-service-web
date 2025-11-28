require('dotenv').config();
const cron = require('node-cron');
const { syncDatabases } = require('./sync');

// Planifier la synchronisation toutes les 5 minutes
cron.schedule('*/5 * * * *', async () => {
  console.log('Démarrage de la synchronisation planifiée...');
  try {
    await syncDatabases();
    console.log('Synchronisation terminée avec succès');
  } catch (error) {
    console.error('Erreur lors de la synchronisation:', error.message);
  }
});

console.log('Service de synchronisation démarré. Synchronisation toutes les 5 minutes...');

// Exécuter une synchronisation immédiate au démarrage
syncDatabases()
  .then(() => console.log('Synchronisation initiale terminée avec succès'))
  .catch(err => console.error('Erreur lors de la synchronisation initiale:', err));
