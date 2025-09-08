const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Connexion MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ Connecté à MongoDB'))
  .catch((err) => console.error('❌ Erreur MongoDB:', err));

// Route de test (AVANT les routes API)
app.get('/', (req, res) => {
  console.log('Route / appelée');
  res.status(200).json({ message: 'API Gestion OF - Serveur actif ✅' });
});

// Routes API
try {
  const ofRoutes = require('./routes/ofRoutes');
  app.use('/api/of', ofRoutes);
} catch (error) {
  console.log('⚠️ Routes OF non chargées:', error.message);
}

// Gestionnaire d'erreurs pour Express 5
app.use((err, req, res, next) => {
  console.error('Erreur:', err);
  res.status(500).json({ message: 'Erreur serveur interne' });
});

// Route 404 (doit être en dernier)
app.use((req, res) => {
  console.log(`Route non trouvée: ${req.method} ${req.originalUrl}`);
  res.status(404).json({ message: 'Route non trouvée' });
});

// Démarrage du serveur
app.listen(PORT, () => {
  console.log(`🚀 Serveur démarré sur le port ${PORT}`);
  console.log(`📡 Test: http://localhost:${PORT}`);
});