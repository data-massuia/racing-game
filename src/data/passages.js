// Typing passages — short paragraphs for the racing game
// Each has a difficulty level so we can show it to the player

const passages = [
  {
    id: 1,
    text: "The quick brown fox jumps over the lazy dog. This classic sentence contains every letter of the alphabet at least once.",
    difficulty: "Easy",
  },
  {
    id: 2,
    text: "Programming is not about typing fast. It is about thinking clearly and solving problems one step at a time.",
    difficulty: "Easy",
  },
  {
    id: 3,
    text: "A function is a reusable block of code that performs a specific task. Functions help us organize our programs and avoid repeating ourselves.",
    difficulty: "Medium",
  },
  {
    id: 4,
    text: "React components are like building blocks. Each component manages its own state and renders a piece of the user interface. You compose them together to build complex applications.",
    difficulty: "Medium",
  },
  {
    id: 5,
    text: "The internet works by sending small packets of data between computers. When you visit a website, your browser sends a request to a server, which responds with the HTML, CSS, and JavaScript needed to display the page.",
    difficulty: "Hard",
  },
  {
    id: 6,
    text: "Firebase is a cloud platform by Google that provides databases, authentication, and hosting. With Firestore, your data is stored in collections of documents, and changes sync to all connected clients in real time.",
    difficulty: "Hard",
  },
];

export default passages;
