# Imposter

A multiplayer word game PWA. Players get a secret word—except the imposter. Take turns giving clues without revealing it, then vote to find the imposter.

## Tech Stack

- **Frontend:** Next.js 14, React, Tailwind CSS, PWA
- **Backend:** FastAPI, WebSockets

## Development

### Prerequisites

- Node.js 20+, pnpm
- Python 3.12+

### Run

1. **Backend** (port 8000):

   ```bash
   cd backend
   python3 -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
   ```

2. **Frontend** (port 3000):

   ```bash
   cd frontend
   pnpm dev
   ```

3. Open in browser:
   - On the laptop: http://localhost:3000
   - On your phone (same Wi‑Fi): http://YOUR_LAPTOP_IP:3000  

   To find your laptop IP: `ip addr` (Linux) or `ipconfig` (Windows) or run `hostname -I | awk '{print $1}'`.

### Build

```bash
cd frontend
pnpm build
pnpm start
```

## How to Play

1. **Create** or **Join** a game with a 6-character code
2. Host starts when 3+ players are in the lobby
3. Everyone gets the same word—except the **imposter**
4. Take turns giving one-word clues that hint at the word without revealing it
5. Vote for who you think is the imposter
6. Correct vote = players win. Wrong vote = imposter wins

## Devcontainer

The devcontainer runs **both frontend + backend in containers** via Docker Compose.
Open the repo in the devcontainer and it will forward ports **3000** (Next.js) and **8000** (FastAPI).
