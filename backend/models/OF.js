const mongoose = require('mongoose');

// Définition des étapes possibles (dans l'ordre chronologique)
const ETAPES = [
  'Ultra Son',
  'Controle Géometrique 3D',
  'Bordurage',
  'Controle Finale'
];

// Schema pour chaque étape
const etapeSchema = new mongoose.Schema({
  nom: {
    type: String,
    enum: ETAPES,
    required: true
  },
  statut: {
    type: String,
    enum: ['non_fait', 'fait'],
    default: 'non_fait'
  },
  datePassage: {
    type: Date,
    default: null
  },
  operateur: {
    type: String,
    default: ''
  }
});

// Schema principal OF (simplifié)
const ofSchema = new mongoose.Schema({
  numeroOF: {
    type: String,
    required: true,
    unique: true,
    validate: {
      validator: function(v) {
        return /^\d{6}$/.test(v); // Exactement 6 chiffres
      },
      message: 'Le numéro OF doit contenir exactement 6 chiffres'
    }
  },
  etapes: [etapeSchema],
  dateCreation: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Méthode pour initialiser toutes les étapes
ofSchema.methods.initialiserEtapes = function() {
  this.etapes = ETAPES.map(etape => ({
    nom: etape,
    statut: 'non_fait'
  }));
};

// Méthode pour obtenir l'étape courante (prochaine à faire)
ofSchema.methods.getEtapeCourante = function() {
  return this.etapes.find(etape => etape.statut === 'non_fait') || null;
};

// Méthode pour obtenir le pourcentage de progression
ofSchema.methods.getPourcentageProgression = function() {
  const etapesFaites = this.etapes.filter(e => e.statut === 'fait').length;
  return Math.round((etapesFaites / ETAPES.length) * 100);
};

// Méthode pour marquer une étape comme faite
ofSchema.methods.marquerEtapeFaite = function(nomEtape, operateur = '') {
  const etape = this.etapes.find(e => e.nom === nomEtape);
  if (etape && etape.statut === 'non_fait') {
    etape.statut = 'fait';
    etape.datePassage = new Date();
    etape.operateur = operateur;
    return true;
  }
  return false;
};

module.exports = mongoose.model('OF', ofSchema);
module.exports.ETAPES = ETAPES;