# IDOR : lire la facture d'un autre client

Une petite application de factures en deux versions : une vulnérable, une corrigée. Elle montre une faille IDOR (Insecure Direct Object Reference), sa preuve et sa correction.

> Les clients et les factures sont inventés. L'application est vulnérable exprès : elle n'écoute que sur `127.0.0.1` et ne doit pas être mise en ligne.

## La faille

Awa est connectée. Son accueil affiche seulement ses factures, la 101 et la 103. En changeant le numéro dans l'adresse, elle ouvre la 102, celle de Moussa.

![Awa lit la facture 102 de Moussa](images/avant.png)

Le serveur vérifie qu'Awa est connectée (authentification), mais pas que la facture est à elle (autorisation). Cacher le lien dans la page ne protège rien.

**Impact :** n'importe quel client connecté peut lire toutes les factures en essayant les numéros un par un.

## La correction

Une seule ligne change dans `serveur.js` :

```diff
- if (!facture) {
+ if (!facture || facture.client !== client) {
```

![La facture 102 est refusée à Awa](images/apres.png)

Le serveur répond `404` et non `403` : un attaquant ne peut pas savoir si la facture existe.

## Vérification

| Client connecté | Facture | Version vulnérable | Version corrigée |
| --- | --- | --- | --- |
| Awa | 101 (la sienne) | 200 | 200 |
| Awa | 102 (celle de Moussa) | **200** | 404 |
| Awa | 999 (n'existe pas) | 404 | 404 |
| Personne | 102 | 401 | 401 |

## Essayer

Il faut [Node.js](https://nodejs.org). Aucune autre installation.

```bash
node vulnerable/serveur.js
```

1. Ouvrir `http://127.0.0.1:3000` et se connecter avec `awa` / `awa123`.
2. Ouvrir `http://127.0.0.1:3000/factures/102`.
3. Arrêter avec `Ctrl + C`, lancer `node corrigee/serveur.js` et recommencer.

L'autre compte est `moussa` / `moussa123`.

## Limites

Pour rester courte, la démonstration garde les mots de passe en clair et les sessions en mémoire. Une vraie application hache les mots de passe, fait expirer les sessions et limite les essais de connexion.

## Auteur

Ibrahim Sadjo, développeur et testeur de sécurité à Douala. [GitHub](https://github.com/devguys956) · [LinkedIn](https://www.linkedin.com/in/ibrahim-sadjo-4a2229366)
