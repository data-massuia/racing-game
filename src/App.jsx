import { useState, useEffect, useRef } from "react";
import { db } from "./firebase";
import {
  collection,
  addDoc,
  query,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import passages from "./data/passages";

function App() {
  // ---- STATE ----
  const [screen, setScreen] = useState("menu"); // menu, playing, results
  const [playerName, setPlayerName] = useState("");
  const [passage, setPassage] = useState(null);
  const [userInput, setUserInput] = useState("");
  const [startTime, setStartTime] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const [wpm, setWpm] = useState(0);
  const [finalWpm, setFinalWpm] = useState(0);
  const [finalAccuracy, setFinalAccuracy] = useState(0);
  const [finalTime, setFinalTime] = useState(0);
  const [leaderboard, setLeaderboard] = useState([]);
  const [scoreSaved, setScoreSaved] = useState(false);

  const timerRef = useRef(null);
  const inputRef = useRef(null);

  // ---- REAL-TIME LEADERBOARD LISTENER ----
  // onSnapshot creates a PERSISTENT connection to Firestore
  // Whenever the "scores" collection changes, this callback fires automatically
  // No polling needed — Firebase PUSHES updates to us
  useEffect(() => {
    const q = query(
      collection(db, "scores"),
      orderBy("wpm", "desc"),
      limit(10)
    );

    // onSnapshot returns an "unsubscribe" function — we call it on cleanup
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const scores = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setLeaderboard(scores);
    });

    return () => unsubscribe();
  }, []);

  // ---- TIMER — updates every 100ms while playing ----
  useEffect(() => {
    if (screen === "playing" && startTime) {
      timerRef.current = setInterval(() => {
        const now = Date.now();
        const secs = (now - startTime) / 1000;
        setElapsed(secs);

        // Calculate live WPM (words per minute)
        // A "word" in typing tests = 5 characters
        const wordsTyped = userInput.length / 5;
        const minutes = secs / 60;
        setWpm(minutes > 0 ? Math.round(wordsTyped / minutes) : 0);
      }, 100);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [screen, startTime, userInput.length]);

  // ---- START GAME ----
  function handleStart() {
    if (!playerName.trim()) return;

    // Pick a random passage
    const randomPassage = passages[Math.floor(Math.random() * passages.length)];
    setPassage(randomPassage);
    setUserInput("");
    setStartTime(null);
    setElapsed(0);
    setWpm(0);
    setScoreSaved(false);
    setScreen("playing");

    // Focus the hidden input after render
    setTimeout(() => inputRef.current?.focus(), 100);
  }

  // ---- HANDLE TYPING ----
  function handleInput(e) {
    const value = e.target.value;

    // Start timer on first keypress
    if (!startTime) {
      setStartTime(Date.now());
    }

    // Don't allow typing past the passage length
    if (value.length > passage.text.length) return;

    setUserInput(value);

    // Check if finished
    if (value.length === passage.text.length) {
      const endTime = Date.now();
      const totalSecs = (endTime - (startTime || endTime)) / 1000;
      const wordsTyped = passage.text.length / 5;
      const minutes = totalSecs / 60;
      const calculatedWpm = Math.round(wordsTyped / minutes);

      // Calculate accuracy
      const correctChars = value
        .split("")
        .filter((char, i) => char === passage.text[i]).length;
      const accuracy = Math.round((correctChars / value.length) * 100);

      setFinalWpm(calculatedWpm);
      setFinalAccuracy(accuracy);
      setFinalTime(totalSecs);
      setScreen("results");

      // Save to Firestore
      saveScore(calculatedWpm, accuracy, totalSecs);
    }
  }

  // ---- SAVE SCORE TO FIRESTORE ----
  async function saveScore(wpmScore, accuracy, time) {
    try {
      // addDoc() creates a NEW document in the "scores" collection
      // serverTimestamp() uses the server's clock, not the user's
      await addDoc(collection(db, "scores"), {
        name: playerName.trim(),
        wpm: wpmScore,
        accuracy,
        time: Math.round(time * 10) / 10,
        passage: passage.text.substring(0, 50) + "...",
        difficulty: passage.difficulty,
        createdAt: serverTimestamp(),
      });
      setScoreSaved(true);
    } catch (error) {
      console.error("Error saving score:", error);
    }
  }

  // ---- HELPERS ----
  const progress = passage ? (userInput.length / passage.text.length) * 100 : 0;

  function getPerformanceEmoji(wpm) {
    if (wpm >= 80) return { emoji: "🏆", label: "Legendary!" };
    if (wpm >= 60) return { emoji: "🔥", label: "On Fire!" };
    if (wpm >= 40) return { emoji: "⚡", label: "Great Speed!" };
    if (wpm >= 25) return { emoji: "👍", label: "Solid!" };
    return { emoji: "🐢", label: "Keep Practicing!" };
  }

  // ===========================
  // RENDER
  // ===========================
  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <h1 className="text-3xl font-bold text-center mb-2 bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
          Type Racer
        </h1>
        <p className="text-center text-slate-500 text-sm mb-8">
          Race to the top of the leaderboard!
        </p>

        {/* ---- MENU SCREEN ---- */}
        {screen === "menu" && (
          <div className="space-y-6">
            <input
              type="text"
              placeholder="Enter your name"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleStart()}
              className="w-full p-4 bg-slate-800 border-2 border-slate-700 rounded-xl text-center text-lg
                         focus:border-emerald-400 focus:outline-none"
            />
            <button
              onClick={handleStart}
              disabled={!playerName.trim()}
              className="w-full py-4 bg-emerald-500 text-white font-bold rounded-xl text-lg
                         hover:bg-emerald-600 transition-colors cursor-pointer
                         disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Start Race
            </button>

            {/* Leaderboard */}
            <Leaderboard scores={leaderboard} />
          </div>
        )}

        {/* ---- PLAYING SCREEN ---- */}
        {screen === "playing" && passage && (
          <div className="space-y-6">
            {/* Stats bar */}
            <div className="flex justify-between items-center bg-slate-800/50 rounded-xl p-4 border border-slate-700">
              <div className="text-center">
                <p className="text-xs text-slate-500 uppercase">WPM</p>
                <p className="text-2xl font-bold text-emerald-400">{wpm}</p>
              </div>
              <div className="text-center">
                <p className="text-xs text-slate-500 uppercase">Time</p>
                <p className="text-2xl font-bold text-cyan-400">
                  {elapsed.toFixed(1)}s
                </p>
              </div>
              <div className="text-center">
                <p className="text-xs text-slate-500 uppercase">Progress</p>
                <p className="text-2xl font-bold text-orange-400">
                  {Math.round(progress)}%
                </p>
              </div>
            </div>

            {/* Progress bar */}
            <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-all duration-100"
                style={{ width: `${progress}%` }}
              />
            </div>

            {/* Passage display — character by character coloring */}
            <div
              className="bg-slate-800 rounded-xl p-6 border border-slate-700 text-lg leading-relaxed font-mono cursor-text"
              onClick={() => inputRef.current?.focus()}
            >
              {passage.text.split("").map((char, i) => {
                let color = "text-slate-500"; // not typed yet
                if (i < userInput.length) {
                  color =
                    userInput[i] === char
                      ? "text-emerald-400" // correct
                      : "text-red-400 bg-red-400/20"; // wrong
                }
                const isCursor = i === userInput.length;
                return (
                  <span
                    key={i}
                    className={`${color} ${isCursor ? "border-l-2 border-emerald-400 animate-pulse" : ""}`}
                  >
                    {char}
                  </span>
                );
              })}
            </div>

            {/* Difficulty badge */}
            <p className="text-center text-sm text-slate-600">
              Difficulty:{" "}
              <span
                className={
                  passage.difficulty === "Easy"
                    ? "text-emerald-400"
                    : passage.difficulty === "Medium"
                      ? "text-yellow-400"
                      : "text-red-400"
                }
              >
                {passage.difficulty}
              </span>
            </p>

            {/* Hidden input — captures keyboard input */}
            <input
              ref={inputRef}
              type="text"
              value={userInput}
              onChange={handleInput}
              className="opacity-0 absolute -z-10"
              autoFocus
            />

            {/* Hint */}
            <p className="text-center text-slate-600 text-sm">
              {!startTime
                ? "Start typing to begin the race!"
                : "Keep going..."}
            </p>
          </div>
        )}

        {/* ---- RESULTS SCREEN ---- */}
        {screen === "results" && (
          <div className="space-y-6 text-center">
            <div className="text-6xl mb-2">
              {getPerformanceEmoji(finalWpm).emoji}
            </div>
            <p className="text-2xl font-bold text-slate-300">
              {getPerformanceEmoji(finalWpm).label}
            </p>

            {/* Score cards */}
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
                <p className="text-xs text-slate-500 uppercase">WPM</p>
                <p className="text-3xl font-bold text-emerald-400">
                  {finalWpm}
                </p>
              </div>
              <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
                <p className="text-xs text-slate-500 uppercase">Accuracy</p>
                <p className="text-3xl font-bold text-cyan-400">
                  {finalAccuracy}%
                </p>
              </div>
              <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
                <p className="text-xs text-slate-500 uppercase">Time</p>
                <p className="text-3xl font-bold text-orange-400">
                  {finalTime.toFixed(1)}s
                </p>
              </div>
            </div>

            {/* Save status */}
            <p className="text-sm text-slate-500">
              {scoreSaved
                ? "✅ Score saved to leaderboard!"
                : "⏳ Saving score..."}
            </p>

            {/* Buttons */}
            <div className="flex gap-4">
              <button
                onClick={handleStart}
                className="flex-1 py-3 bg-emerald-500 text-white font-bold rounded-xl
                           hover:bg-emerald-600 transition-colors cursor-pointer"
              >
                Race Again
              </button>
              <button
                onClick={() => setScreen("menu")}
                className="flex-1 py-3 border-2 border-slate-700 text-slate-400 font-bold rounded-xl
                           hover:border-slate-500 transition-colors cursor-pointer"
              >
                Leaderboard
              </button>
            </div>

            {/* Leaderboard on results too */}
            <Leaderboard scores={leaderboard} highlight={playerName.trim()} />
          </div>
        )}
      </div>
    </div>
  );
}

// ---- LEADERBOARD COMPONENT ----
function Leaderboard({ scores, highlight }) {
  if (scores.length === 0) {
    return (
      <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700 text-center">
        <p className="text-slate-500">No scores yet. Be the first to race!</p>
      </div>
    );
  }

  const medals = ["🥇", "🥈", "🥉"];

  return (
    <div className="bg-slate-800/50 rounded-xl border border-slate-700 overflow-hidden">
      <h2 className="text-center font-bold text-sm uppercase text-slate-500 py-3 border-b border-slate-700">
        Top 10 Leaderboard
      </h2>
      <div className="divide-y divide-slate-700/50">
        {scores.map((score, i) => (
          <div
            key={score.id}
            className={`flex items-center gap-3 px-4 py-3 ${
              highlight && score.name === highlight
                ? "bg-emerald-500/10"
                : ""
            }`}
          >
            <span className="w-8 text-center text-lg">
              {medals[i] || (
                <span className="text-slate-600 text-sm">{i + 1}</span>
              )}
            </span>
            <span className="flex-1 font-semibold truncate">{score.name}</span>
            <span className="text-emerald-400 font-bold">{score.wpm} WPM</span>
            <span className="text-slate-500 text-sm w-16 text-right">
              {score.accuracy}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
