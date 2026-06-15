# ♟ Chessman Discord Bot

for the wintrcat's house server

has:
- `/puzzle [difficulty]` command to post a puzzle from lichess
- Chess Elo roles (link your Discord to your Chess.com / Lichess)

technically designed to run in several servers but right now the main instance is a private bot.

## Running

### Prerequisites
- Node.js (reasonably new version / LTS)
- typescript
- pnpm

### Environment Variables
then create a file `.env` in the project directory:

```toml
APPLICATION_ID=.... # discord client ID
TOKEN=.... # bot token
MONGO_URI=.... # URI to mongo database
```

database is used to store persistent information like per-server elo roles.

### Building and starting
then just run the following:

- `pnpm install` to get dependencies
- `pnpm dev` to build and run

## Copying

This bot is licensed under AGPL. If you redistribute the code, you **must** make your entire version open-source under the same license.