# Type Racer

A typing speed game with a real-time cloud leaderboard powered by Firebase. Type passages as fast as you can and compete for the top 10!

![Screenshot placeholder](screenshot.png)

## Live Demo

https://data-massuia.github.io/racing-game/

## How to Play

1. Enter your name and click **Start Race**
2. A random passage appears — start typing to begin the timer
3. Characters turn green (correct) or red (wrong) as you type
4. When you finish, your WPM, accuracy, and time are saved to the cloud leaderboard
5. The leaderboard updates in real-time — no refresh needed!

## Tech Stack

- **Frontend:** React 19 + Vite + Tailwind CSS v4
- **Database:** Firebase Firestore (real-time NoSQL cloud database)
- **Deployment:** GitHub Pages

## What I Learned

- **Firebase** — Google's cloud platform for databases, auth, and hosting
- **Firestore** — NoSQL database using collections and documents instead of SQL tables
- **Real-time listeners** (`onSnapshot`) — data pushes to the client instantly (no polling!)
- **`addDoc()`** — creating documents in Firestore collections
- **`serverTimestamp()`** — using the server's clock instead of the client's
- **Firestore queries** — `orderBy`, `limit` for sorted, paginated data
- **Cloud vs local** — data persists on Google's servers, accessible from any device

## Project Structure

```
racing-game/
├── src/
│   ├── App.jsx          # Game UI + Firestore integration
│   ├── firebase.js      # Firebase config and initialization
│   ├── data/
│   │   └── passages.js  # Typing passages with difficulty levels
│   ├── index.css        # Tailwind import
│   └── main.jsx         # React entry point
├── vite.config.js       # Vite + Tailwind + base path
└── package.json
```

---

Project 9 of 12 in my game dev learning journey.
