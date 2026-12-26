# UHQ.Monster Reseller <span class="badge-free">✓ Gratuit</span>

> **Free Addon by [Bloume SAS](https://bloume.fr)**
> Achetez et gérez vos proxies [UHQ.Monster](https://uhq.monster) **sans quitter le panel** : solde, création, ajout/retrait de Go, et **import automatique** dans vos catégories — plus de copier-coller d'identifiants.

## 🎬 Vidéo

<div style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;border-radius:12px;margin:16px 0">
  <iframe src="https://www.youtube-nocookie.com/embed/MPDvjlLr3l4" title="Addon UHQ.Monster Reseller — installation, test et aperçu" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>
</div>

Vidéo : installation, test et aperçu — [la regarder sur YouTube](https://youtu.be/MPDvjlLr3l4).

---

## Fonctionnalités

- 💶 **Solde** du portefeuille revendeur, remise revendeur et synthèse (proxies, Go achetés/utilisés)
- 🛒 **Acheter un proxy** : produit, quantité (limites du produit contrôlées), pays — avec le **prix exact** donné par UHQ.Monster et une **confirmation obligatoire** avant tout débit
- 📥 **Import automatique** du proxy acheté dans une **catégorie du panel** (ou le pool global), au format `http://user:pass@hôte:port`
- 📋 **Mes proxies** : usage en direct, identifiants, **+ Go**, **− Go avec remboursement**, import / changement de catégorie, suppression
- 🧾 **Historique** des opérations faites depuis le panel
- ⚡ **Widget « Pool »** : achat rapide directement sur la page **Pool de proxies**

---

## Prérequis

| | |
|---|---|
| UHQ Panel OS | **2.4.95 ou plus** |
| Compte | **contrat revendeur en vigueur** sur uhq.monster, avec une **clé API v3** (droits *Lecture*, *Achats et retraits*, *Gestion*) |

---

## Activation en 1 clic (recommandé)

L'addon est **déjà build dans l'image Docker du panel** : **Extensions → UHQ.Monster Reseller → Activer**.

Puis, dans le panel : **Paramètres → Extensions → UHQ.Monster Reseller** : collez votre **clé API v3**, créée dans votre espace revendeur UHQ.Monster. Elle est vérifiée auprès d'UHQ.Monster avant d'être enregistrée, puis jamais ré-affichée.

---

::: warning Ancienne API v2
UHQ.Monster a fermé son API v2. Il faut **l'addon 1.4.0 ou plus** et une **clé API v3** : si votre ancienne clé est refusée, créez-en une nouvelle et enregistrez-la au même endroit. Si vous limitez la clé à certaines adresses IP, ajoutez celle du serveur du panel.
:::

---

## Utilisation

### Acheter un proxy et l'ajouter à une catégorie
1. **Acheter un proxy** (ou le widget en bas de la page **Pool de proxies**).
2. Choisissez le produit, la quantité, éventuellement le pays, et la **catégorie du panel** où importer le proxy.
3. Cliquez sur **Acheter…**, vérifiez le prix, puis **Confirmer et payer**.
4. Le proxy est créé chez UHQ.Monster **et** ajouté au pool du panel (fournisseur « Manual ») : le checker le teste comme les autres.

::: tip Passerelle résidentielle
Une passerelle résidentielle (un seul hôte:port qui change d'IP) doit être importée dans une catégorie **« Toujours en ligne »**, pour que le checker ne la marque pas morte.
:::

### Ajouter ou reprendre des Go
Dans **Mes proxies** : **+ Go** affiche le prix puis débite votre portefeuille ; **− Go** reprend **tous les Go non utilisés** (Go entiers) et rembourse la part prévue par votre contrat. Le montant est affiché avant de confirmer. Les Go déjà utilisés ne sont jamais remboursés.

### Depuis la page Pool
Sur la page **Pool de proxies**, chaque proxy importé à la main (fournisseur « Manual ») a un bouton **UHQ.Monster** (icône sac) qui ouvre une petite fenêtre : **ajouter des Go**, **reprendre les Go** (avec remboursement) et **réinitialiser le mot de passe**. Le proxy est retrouvé chez UHQ.Monster par hôte + port + identifiant ; s'il n'a pas été acheté avec votre compte revendeur, la fenêtre l'indique et rien n'est modifié.

La réinitialisation du mot de passe est faite par UHQ.Monster (vous ne choisissez pas la valeur) : l'ancien cesse de fonctionner tout de suite, et la ligne du pool est **remplacée** par la nouvelle, dans la même catégorie. Le nouveau mot de passe s'affiche une seule fois dans la fenêtre.

### Supprimer un proxy
La suppression est **définitive et sans remboursement** : il faut retaper le libellé du proxy. Reprenez d'abord la bande passante pour récupérer votre crédit. Le proxy est aussi retiré du panel s'il a été importé dans une catégorie.

---

## Sécurité

Cet addon **dépense de l'argent** : il est durci en conséquence.

- **Administrateurs uniquement** — chaque appel est vérifié **par le panel** (signature et expiration du jeton) ; un SUPPORT, un USER ou un jeton falsifié est refusé.
- La **clé API reste côté serveur** : fichier en mode `0600`, jamais renvoyée au navigateur (seuls 4 caractères de début et de fin), **jamais incluse dans la sauvegarde**, jamais journalisée.
- **Pas de double débit** : chaque achat, ajout ou retrait de Go porte un identifiant unique. Si la réponse d'UHQ.Monster se perd, relancez la même opération : elle reprend la première demande au lieu de payer deux fois. Une seule opération d'argent à la fois.
- **Prix vérifié** : si le prix a augmenté depuis l'affichage, rien n'est débité.
- Les mots de passe des proxies ne sont pas stockés par l'addon ; l'historique ne contient aucun secret.

---

## Limites

- Les IP autorisées, les sites bloqués, la pause et le changement de pays d'un proxy existant se règlent chez UHQ.Monster.
- « Mes proxies » montre les proxies **créés par l'API** ; ceux achetés sur le site n'y apparaissent pas.
- Pour retirer automatiquement du panel un proxy supprimé, il doit avoir été importé dans une **catégorie** (sinon retirez-le dans **Pool**).
- Après une restauration du panel, **ressaisissez la clé API** (elle n'est pas sauvegardée).

---

## Installation manuelle (auto-hébergement séparé)

```bash
git clone https://github.com/BloumeSAS/UHQ-Addon-Reseller
cd UHQ-Addon-Reseller
npm run install:all
cp .env.example .env     # PANEL_URL, PANEL_API_KEY
npm run build && npm start
```

Variables : `PORT`, `PANEL_URL`, `PANEL_API_KEY` (sauvegarde), `DB_PATH` (fichier de données). Code source : [UHQ-Addon-Reseller](https://github.com/BloumeSAS/UHQ-Addon-Reseller).
