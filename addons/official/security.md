# Sécurité (BloumeID) <span class="badge-free">✓ Gratuit</span>

> **Free Addon by [Bloume SAS](https://bloume.fr)**
> Protège la **connexion**, l'**inscription** et le **mot de passe oublié** par empreinte d'appareil, grâce à **[BloumeID](https://github.com/BloumeSAS/BloumeID)** — le SDK open source d'anti-fraude de Bloume SAS.

::: warning Instance BloumeID obligatoire
L'addon n'embarque aucun moteur : il utilise **votre** instance [BloumeID](https://github.com/BloumeSAS/BloumeID) (open source, auto-hébergée). Sans son URL et ses deux clés, **rien n'est protégé**. Requiert **UHQ Panel OS 2.16** ou plus récent.
:::

## 🎬 Vidéo

<div style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;border-radius:12px;margin:16px 0">
  <iframe src="https://www.youtube-nocookie.com/embed/kQJuCGh7cV8" title="Addon Sécurité (BloumeID) — installation, test et aperçu" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>
</div>

Vidéo : installation, test et aperçu — [la regarder sur YouTube](https://youtu.be/kQJuCGh7cV8).

## Configurer BloumeID

1. Déployez BloumeID (Docker Compose ou Coolify) depuis son dépôt open source : **[github.com/BloumeSAS/BloumeID](https://github.com/BloumeSAS/BloumeID)**.
2. Dans sa console, créez un **site** et ajoutez le domaine de votre panel aux domaines autorisés.
3. Dans le panel, **Paramètres → Extensions → Sécurité (BloumeID)** : URL de l'instance, clé publique `bid_pub_…`, clé secrète `bid_sec_…`.
4. Menu **Sécurité (BloumeID)** → **Tester mon navigateur** : le test doit indiquer « Vérifié par : bloumeid ».

Tant qu'aucune vérification n'a réussi avec les clés saisies, l'addon **observe seulement** : une mauvaise clé ou un domaine oublié ne peut pas enfermer tout le monde dehors.

## Fonctionnement

1. Les pages **Connexion**, **Inscription** et **Mot de passe oublié** chargent `sdk.js` depuis l'addon, qui charge le script de votre instance BloumeID.
2. BloumeID identifie le navigateur ; l'addon **vérifie le résultat côté serveur** avec la clé secrète, calcule un **score de risque** (0 à 100) et rend un **jeton à usage unique** (10 minutes).
3. Le panel joint le jeton à la requête et demande la décision : **autorisé**, **signalé** ou **bloqué**.

La connexion est vérifiée **après** le mot de passe : un mauvais mot de passe ne révèle rien, et les administrateurs peuvent être exemptés.

::: warning Mise à jour depuis la 1.x
ThumbmarkJS, FingerprintJS, Fingerprint.com Pro et le mode sans serveur sont supprimés. Après la mise à jour, la protection reste coupée tant que BloumeID n'est pas configuré.
:::

## Ce qui augmente le score

| Signal | Effet par défaut |
|---|---|
| Robot / outil d'automatisation | +80 (bloquant) |
| Navigateur falsifié (anti-détection, fonctions modifiées) | +45 |
| Sans jeton (page contournée, appel direct de l'API) | 100 si « jeton obligatoire » |
| Jeton d'une autre action / expiré | +50 / 100 |
| Trop de comptes sur l'appareil (inscription) | +80 |
| Trop d'inscriptions en 24 h sur l'appareil | +60 |
| Appareil banni | 100 |
| VPN / Tor / proxy / datacenter  | +40 si pénalisés, sinon +10 |

Au-delà du **seuil de blocage** (70 par défaut) la requête est refusée ; au-delà du **seuil de signalement** (40) elle passe mais est marquée.

## Réglages

Comme pour tous les addons officiels, la configuration se trouve dans le panel : **Paramètres → Extensions → Sécurité (BloumeID)**.

| Réglage | Défaut | Rôle |
|---|---|---|
| Mode | Protection active | **Observation** : rien n'est bloqué, tout est journalisé (idéal pour régler les seuils) |
| Protéger connexion / inscription / mot de passe oublié | Oui | Actions vérifiées |
| Jeton obligatoire | Oui | Une requête sans jeton est suspecte |
| Ne jamais bloquer les administrateurs | Oui | Leurs connexions sont signalées, jamais refusées |
| Laisser passer si l'addon ne répond pas | Oui | Sinon les connexions sont refusées tant que l'addon est indisponible |
| Seuils de blocage / signalement | 70 / 40 | Score de risque |
| Comptes max par appareil / inscriptions max sur 24 h | 3 / 2 | 0 = illimité |
| Bloquer robots / navigateurs falsifiés | Oui / Oui | |
| Pénaliser VPN, Tor, proxys | Non | Vos clients utilisent souvent des proxys : à activer avec prudence |
| Instance BloumeID | — | URL, clé publique `bid_pub_…`, clé secrète `bid_sec_…` (**obligatoire**) |
| Badge « Protégé par BloumeID » | Oui | Sous les formulaires |

Les clés secrètes sont masquées et ne se révèlent qu'après votre mot de passe. Le panel autorise automatiquement le domaine de votre instance BloumeID dans sa politique de sécurité du contenu (CSP).

## Suivi

Menu **Sécurité (BloumeID)** (administrateurs) :

- **Aperçu** : vérifications des dernières 24 h, bloquées, signalées, graphique sur 14 jours, signaux les plus fréquents, état de la connexion BloumeID ;
- **Événements** : chaque connexion / inscription analysée, avec score, signaux et décision (et ce qu'aurait décidé la protection active en mode observation) ;
- **Appareils** : comptes vus sur chaque appareil, **bannissement** d'un appareil ;
- **Tester** : identifie votre navigateur et affiche l'analyse.

Chaque utilisateur dispose de la page **Sécurité du compte** (menu du haut) : ses appareils, ses dernières connexions et le test de son navigateur.

## Pour les autres addons

API interne (clé API du panel, en-tête `X-Panel-Key`) :

- `POST /api/internal/check` `{ action, token, ip, email, user_id, role }` → `{ decision, score, reasons, event_id }` ;
- `POST /api/internal/link` `{ event_id, user_id, email }` rattache un compte créé à l'appareil ;
- `GET /api/internal/panel-config` : actions protégées et origines CSP.

## Activation

**Extensions → Security → Activer**. Repo : [UHQ-Addon-Security](https://github.com/BloumeSAS/UHQ-Addon-Security).

| Variable | Défaut | Rôle |
|---|---|---|
| `PORT` | `3110` | Port d'écoute |
| `PANEL_URL` / `PANEL_API_KEY` | — | Vérification des jetons, appels panel ↔ addon, sauvegarde |
| `DB_PATH` | `./security-data.json` | Fichier de données |
