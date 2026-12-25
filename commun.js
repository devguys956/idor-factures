// Partie commune aux deux versions : connexion et page d'accueil
const { randomBytes } = require('node:crypto');
const { factures } = require('./donnees');

// Démonstration : dans une vraie application, on les stocke hachés
const motsDePasse = new Map([['awa', 'awa123'], ['moussa', 'moussa123']]);
const sessions = new Map();

function quiEstConnecte(demande) {
  const cookie = (demande.headers.cookie || '').match(/(?:^|; )session=([a-f0-9]{64})/);
  return cookie ? sessions.get(cookie[1]) : undefined;
}

function accueil(demande, reponse) {
  const client = quiEstConnecte(demande);
  const liens = factures
    .filter((f) => f.client === client)
    .map((f) => `<li><a href="/factures/${f.numero}">Facture ${f.numero}</a></li>`)
    .join('');

  reponse.setHeader('Content-Type', 'text/html; charset=utf-8');
  reponse.end(`<!doctype html><html lang="fr"><title>Factures</title>
    <h1>${client ? 'Connecté : ' + client : 'Connexion'}</h1>
    <ul>${liens}</ul>
    <form method="post" action="/connexion">
      <input name="nom" placeholder="Nom" required>
      <input name="motdepasse" type="password" placeholder="Mot de passe" required>
      <button>Se connecter</button>
    </form></html>`);
}

function connexion(demande, reponse) {
  let texte = '';
  demande.on('data', (morceau) => {
    texte += morceau;
    if (texte.length > 1000) demande.destroy();
  });
  demande.on('end', () => {
    const champs = new URLSearchParams(texte);
    const nom = champs.get('nom');

    if (!motsDePasse.has(nom) || motsDePasse.get(nom) !== champs.get('motdepasse')) {
      reponse.statusCode = 401;
      return reponse.end('Nom ou mot de passe incorrect');
    }

    const jeton = randomBytes(32).toString('hex');
    sessions.set(jeton, nom);
    reponse.statusCode = 303;
    reponse.setHeader('Set-Cookie', `session=${jeton}; HttpOnly; SameSite=Strict; Path=/`);
    reponse.setHeader('Location', '/');
    reponse.end();
  });
}

module.exports = { quiEstConnecte, accueil, connexion };