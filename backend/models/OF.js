const mongoose = require('mongoose');

// Définition des étapes possibles
const ETAPES = {
  USINAGE: 'Usinage',
  ULTRA_SON_PISCINE: 'US Piscine',
  ULTRA_SON_CARTO: 'US Carto', 
  CONTROLE_GEOMETRIQUE_3D: 'Controle Géo 3D',
  BORDURAGE: 'Bordurage',
  CONTROLE_FINALE: 'Controle Finale'
};

// Schema pour chaque étape
const etapeSchema = new mongoose.Schema({
  nom: {
    type: String,
    enum: Object.values(ETAPES),
    required: true
  },
  statut: {
    type: String,
    enum: ['en_attente', 'en_cours', 'termine', 'non_fait'],
    default: 'en_attente'
  },
  dateDebut: Date,
  dateFin: Date,
  operateur: String,
  commentaires: String
});

// Schema principal OF
const ofSchema = new mongoose.Schema({
  numeroOF: {
    type: String,
    required: true,
    unique: true
  },
  nomPiece: {
    type: String,
    required: true
  },
  quantite: {
    type: Number,
    required: true,
    default: 1
  },
  etapes: [etapeSchema],
  statutGlobal: {
    type: String,
    enum: ['cree', 'en_cours', 'termine', 'suspendu'],
    default: 'cree'
  },
  dateCreation: {
    type: Date,
    default: Date.now
  },
  dateLivraison: Date,
  priorite: {
    type: String,
    enum: ['basse', 'normale', 'haute', 'urgente'],
    default: 'normale'
  }
}, {
  timestamps: true
});

// Méthode pour initialiser toutes les étapes
ofSchema.methods.initialiserEtapes = function() {
  this.etapes = Object.values(ETAPES).map(etape => ({
    nom: etape,
    statut: 'en_attente'
  }));
};

// Méthode pour vérifier les étapes manquées
ofSchema.methods.verifierEtapesManquees = function() {
  const etapesManquees = [];
  const etapesTerminees = this.etapes.filter(e => e.statut === 'termine').map(e => e.nom);
  
  Object.values(ETAPES).forEach((etape, index) => {
    if (index > 0) { // Pas la première étape
      const etapePrecedente = Object.values(ETAPES)[index - 1];
      if (!etapesTerminees.includes(etapePrecedente) && etapesTerminees.includes(etape)) {
        etapesManquees.push(etapePrecedente);
      }
    }
  });
  
  return etapesManquees;
};

module.exports = mongoose.model('OF', ofSchema);
module.exports.ETAPES = ETAPES;