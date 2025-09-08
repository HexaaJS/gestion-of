const express = require('express');
const router = express.Router();
const OF = require('../models/OF');

// GET - Récupérer tous les OF
router.get('/', async (req, res) => {
  try {
    const ofs = await OF.find().sort({ dateCreation: -1 });
    res.json(ofs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET - Récupérer un OF par ID
router.get('/:id', async (req, res) => {
  try {
    const of = await OF.findById(req.params.id);
    if (!of) {
      return res.status(404).json({ message: 'OF non trouvé' });
    }
    res.json(of);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST - Créer un nouvel OF
router.post('/', async (req, res) => {
  try {
    const { numeroOF, nomPiece, quantite, dateLivraison, priorite } = req.body;
    
    const nouveauOF = new OF({
      numeroOF,
      nomPiece,
      quantite,
      dateLivraison,
      priorite
    });
    
    // Initialiser toutes les étapes
    nouveauOF.initialiserEtapes();
    
    const ofSauvegarde = await nouveauOF.save();
    res.status(201).json(ofSauvegarde);
  } catch (error) {
    if (error.code === 11000) {
      res.status(400).json({ message: 'Ce numéro OF existe déjà' });
    } else {
      res.status(400).json({ message: error.message });
    }
  }
});

// PUT - Mettre à jour une étape d'un OF
router.put('/:id/etape', async (req, res) => {
  try {
    const { nomEtape, statut, operateur, commentaires } = req.body;
    
    const of = await OF.findById(req.params.id);
    if (!of) {
      return res.status(404).json({ message: 'OF non trouvé' });
    }
    
    const etape = of.etapes.find(e => e.nom === nomEtape);
    if (!etape) {
      return res.status(404).json({ message: 'Étape non trouvée' });
    }
    
    // Mettre à jour l'étape
    etape.statut = statut;
    if (operateur) etape.operateur = operateur;
    if (commentaires) etape.commentaires = commentaires;
    
    // Gérer les dates
    if (statut === 'en_cours' && !etape.dateDebut) {
      etape.dateDebut = new Date();
    }
    if (statut === 'termine') {
      etape.dateFin = new Date();
    }
    
    await of.save();
    res.json(of);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// GET - Vérifier les étapes manquées pour tous les OF
router.get('/verification/etapes-manquees', async (req, res) => {
  try {
    const ofs = await OF.find();
    const ofsAvecProblemes = [];
    
    ofs.forEach(of => {
      const etapesManquees = of.verifierEtapesManquees();
      if (etapesManquees.length > 0) {
        ofsAvecProblemes.push({
          of: of,
          etapesManquees: etapesManquees
        });
      }
    });
    
    res.json(ofsAvecProblemes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE - Supprimer un OF
router.delete('/:id', async (req, res) => {
  try {
    const of = await OF.findByIdAndDelete(req.params.id);
    if (!of) {
      return res.status(404).json({ message: 'OF non trouvé' });
    }
    res.json({ message: 'OF supprimé avec succès' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;