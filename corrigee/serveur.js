const http = require('node:http');
const { factures } = require('../donnees');
const { quiEstConnecte, accueil, connexion } = require('../commun');

function envoyer(reponse, code, contenu) {
  reponse.statusCode = code;
  reponse.setHeader('Content-Type', 'application/json; charset=utf-8');
  reponse.end(JSON.stringify(contenu, null, 2));
}

const serveur = http.createServer((demande, reponse) => {
  if (demande.method === 'GET' && demande.url === '/') return accueil(demande, reponse);
  if (demande.method === 'POST' && demande.url === '/connexion') return connexion(demande, reponse);

  const client = quiEstConnecte(demande);
  if (!client) {
    return envoyer(reponse, 401, { erreur: 'Connectez-vous' });
  }

  // Reconnaît une adresse comme /factures/101 et garde le numéro
  const adresse = demande.url.match(/^\/factures\/(\d+)$/);

  if (!adresse) {
    return envoyer(reponse, 404, { erreur: 'Page introuvable' });
  }

  const numero = Number(adresse[1]);
  const facture = factures.find((f) => f.numero === numero);

  if (!facture || facture.client !== client) {
    return envoyer(reponse, 404, { erreur: 'Facture introuvable' });
  }

  envoyer(reponse, 200, facture);
});

serveur.listen(3000, '127.0.0.1', () => {
  console.log('Serveur ouvert sur http://127.0.0.1:3000');
});