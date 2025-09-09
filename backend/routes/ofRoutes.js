const express = require('express');
const router = express.Router();
const OF = require('../models/OF');

// GET - Récupérer tous les OF
router.get('/', async (req, res) => {
  try {
    console.log('GET / - Récupération de tous les OF');
    const ofs = await OF.find().sort({ numeroOF: 1 });
    console.log(`Trouvé ${ofs.length} OF`);
    res.json(ofs);
  } catch (error) {
    console.error('Erreur GET /:', error);
    res.status(500).json({ message: error.message });
  }
});

// GET - Rechercher un OF par numéro (DOIT ÊTRE AVANT /:numeroOF)
router.get('/search/:numeroOF', async (req, res) => {
  try {
    const { numeroOF } = req.params;
    console.log('GET /search/:numeroOF - Recherche OF:', numeroOF);
    
    const of = await OF.findOne({ numeroOF });
    if (!of) {
      console.log('OF non trouvé:', numeroOF);
      return res.status(404).json({ 
        message: 'OF non trouvé',
        numeroOF 
      });
    }
    
    // Ajouter des informations utiles
    const response = {
      ...of.toObject(),
      etapeCourante: of.getEtapeCourante(),
      pourcentage: of.getPourcentageProgression()
    };
    
    console.log('OF trouvé:', numeroOF, 'Pourcentage:', response.pourcentage);
    res.json(response);
  } catch (error) {
    console.error('Erreur GET /search/:numeroOF:', error);
    res.status(500).json({ message: error.message });
  }
});

// POST - Créer un nouvel OF (avec juste le numéro)
router.post('/', async (req, res) => {
  try {
    const { numeroOF } = req.body;
    
    console.log('POST / - Création OF demandée:', { numeroOF });
    
    // Vérifier le format du numéro OF
    if (!numeroOF || !/^\d{6}$/.test(numeroOF)) {
      console.log('Format invalide:', numeroOF);
      return res.status(400).json({ 
        message: 'Le numéro OF doit contenir exactement 6 chiffres' 
      });
    }
    
    const nouveauOF = new OF({ numeroOF });
    
    // Initialiser toutes les étapes
    nouveauOF.initialiserEtapes();
    
    const ofSauvegarde = await nouveauOF.save();
    console.log('OF créé avec succès:', ofSauvegarde.numeroOF);
    res.status(201).json(ofSauvegarde);
  } catch (error) {
    console.error('Erreur création OF:', error);
    if (error.code === 11000) {
      res.status(400).json({ message: 'Ce numéro OF existe déjà' });
    } else {
      res.status(400).json({ message: error.message });
    }
  }
});

// PUT - Marquer une étape comme faite
router.put('/:numeroOF/etape/:nomEtape', async (req, res) => {
  try {
    const { numeroOF, nomEtape } = req.params;
    const { operateur } = req.body;
    
    console.log('PUT /:numeroOF/etape/:nomEtape - Marquage étape:', { numeroOF, nomEtape, operateur });
    
    const of = await OF.findOne({ numeroOF });
    if (!of) {
      console.log('OF non trouvé pour marquage:', numeroOF);
      return res.status(404).json({ message: 'OF non trouvé' });
    }
    
    const success = of.marquerEtapeFaite(nomEtape, operateur || '');
    if (!success) {
      console.log('Échec marquage étape:', { numeroOF, nomEtape });
      return res.status(400).json({ 
        message: 'Étape non trouvée ou déjà effectuée' 
      });
    }
    
    await of.save();
    console.log('Étape marquée avec succès:', { numeroOF, nomEtape });
    res.json(of);
  } catch (error) {
    console.error('Erreur marquage étape:', error);
    res.status(400).json({ message: error.message });
  }
});

// PUT - Annuler une étape (remettre à non_fait)
router.put('/:numeroOF/etape/:nomEtape/annuler', async (req, res) => {
  try {
    const { numeroOF, nomEtape } = req.params;
    
    console.log('PUT /:numeroOF/etape/:nomEtape/annuler - Annulation étape:', { numeroOF, nomEtape });
    
    const of = await OF.findOne({ numeroOF });
    if (!of) {
      return res.status(404).json({ message: 'OF non trouvé' });
    }
    
    const etape = of.etapes.find(e => e.nom === nomEtape);
    if (!etape) {
      return res.status(404).json({ message: 'Étape non trouvée' });
    }
    
    etape.statut = 'non_fait';
    etape.datePassage = null;
    etape.operateur = '';
    
    await of.save();
    console.log('Étape annulée avec succès:', { numeroOF, nomEtape });
    res.json(of);
  } catch (error) {
    console.error('Erreur annulation étape:', error);
    res.status(400).json({ message: error.message });
  }
});

// GET - Récupérer un OF par numéro (DOIT ÊTRE APRÈS /search/:numeroOF)
router.get('/:numeroOF', async (req, res) => {
  try {
    const numeroOF = req.params.numeroOF;
    console.log('GET /:numeroOF - Récupération OF:', numeroOF);
    
    const of = await OF.findOne({ numeroOF });
    if (!of) {
      console.log('OF non trouvé:', numeroOF);
      return res.status(404).json({ message: 'OF non trouvé' });
    }
    
    console.log('OF trouvé:', numeroOF);
    res.json(of);
  } catch (error) {
    console.error('Erreur GET /:numeroOF:', error);
    res.status(500).json({ message: error.message });
  }
});

// DELETE - Supprimer un OF
router.delete('/:numeroOF', async (req, res) => {
  try {
    const numeroOF = req.params.numeroOF;
    console.log('DELETE /:numeroOF - Suppression OF:', numeroOF);
    
    const of = await OF.findOneAndDelete({ numeroOF });
    if (!of) {
      return res.status(404).json({ message: 'OF non trouvé' });
    }
    
    console.log('OF supprimé avec succès:', numeroOF);
    res.json({ message: 'OF supprimé avec succès' });
  } catch (error) {
    console.error('Erreur suppression OF:', error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;