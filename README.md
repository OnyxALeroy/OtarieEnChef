# ChevreuilComm 🦌

Bot Discord de hub à citations pour un serveur privé.

## Commandes

| Commande | Effet |
|---|---|
| `/chevreuil ajouter citation:"…" [auteur:"…"]` | Enregistre la citation et la publie immédiatement dans le salon sous forme d'embed formaté |
| `/chevreuil list` | Envoie la liste de toutes les citations en **message privé** (pas de flood) |
| `/chevreuil random` | Tire une citation au hasard et l'affiche dans le salon |

Les citations sont stockées dans une base SQLite (`data/chevreuil.db`).

## Développement (local)

```bash
npm install
cp .env.example .env   # puis remplir DISCORD_TOKEN et GUILD_ID
npm run deploy        # enregistre les commandes sur le serveur (une seule fois)
npm start
```

> **Important :** ne committez jamais `.env`. Il contient le token du bot.

## Déploiement sur le second PC (Fedora)

### 1. Prérequis

```bash
sudo dnf install docker docker-compose-plugin git
sudo systemctl enable --now docker
sudo usermod -aG docker $USER   # puis déconnexion/reconnexion
```

### 2. Récupérer le projet et configurer

```bash
git clone git@github.com:OnyxALeroy/ChevreuilComm-re.git
cd ChevreuilComm-re
cp .env.example .env   # remplir DISCORD_TOKEN et GUILD_ID
```

- `DISCORD_TOKEN` : portail développeur Discord > Applications > ChevreuilComm > Bot > Reset Token
- `GUILD_ID` : Discord > Paramètres > Avancé > **Mode développeur**, puis clic droit sur le serveur > « Copier l'identifiant du serveur »

### 3. Enregistrer les commandes (une seule fois)

```bash
docker compose run --rm bot node deploy-commands.js
```

### 4. Lancer le bot en continu

```bash
docker compose up -d --build
```

Le conteneur redémarre automatiquement en cas de crash **et au boot de la machine**
(`restart: unless-stopped`). La base SQLite est persistée via le volume `./data`.

### 5. Utilisation courante

```bash
docker compose logs -f          # suivre les logs
docker compose restart          # redémarrer
docker compose down             # arrêter
docker compose up -d --build    # redéployer après une mise à jour (git pull)
```

## Sauvegarde / migration

Toutes les citations vivent dans `data/chevreuil.db` : copier ce dossier suffit
pour migrer ou sauvegarder l'état du bot.
