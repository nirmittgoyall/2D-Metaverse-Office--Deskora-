import { useEffect, useRef } from "react";
import createGame from "../game/Game"; 

export default function GameCanvas() {
  const containerRef = useRef(null);
  const gameInstance = useRef(null);

  useEffect(() => {
    if (!gameInstance.current) {
      gameInstance.current = createGame("game-container");
    }
    return () => {
      if (gameInstance.current) {
        gameInstance.current.destroy(true);
        gameInstance.current = null;
      }
    };
  }, []);

  // Inside GameCanvas.jsx
return (
  <div
    id="game-container"
    style={{
      position: "fixed",
      inset: 0,
      zIndex: 1, // Set to 1
      backgroundColor: "#f0f2f5" // Match a light office color so it doesn't flash black
    }}
  />
);
}