import { useState, useEffect } from "react";
import GameCanvas from "./components/GameCanvas";
import VideoOverlay from "./components/VideoOverlay";
import Auth from "./components/Auth"; // Updated to your new Vibrant Auth
import RoomSelection from "./components/RoomSelection"; // The playful grid space
import './App.css'; 

function App() {
  // 🚪 Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  // 🏢 Room/User Configuration State
  const [userConfig, setUserConfig] = useState(null); 
  
  const [nearbyUser, setNearbyUser] = useState(null);
  const [activeCallDetails, setActiveCallDetails] = useState(null);

  // --- YOUR PROTECTED LOGIC: DO NOT TOUCH ---
  useEffect(() => {
    const handleProximity = (e) => setNearbyUser(e.detail);
    const handleProximityLost = () => setNearbyUser(null);
    window.addEventListener("playerNearby", handleProximity);
    window.addEventListener("playerLeft", handleProximityLost);
    return () => {
      window.removeEventListener("playerNearby", handleProximity);
      window.removeEventListener("playerLeft", handleProximityLost);
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key.toLowerCase() === "e" && nearbyUser && !activeCallDetails) {
        setActiveCallDetails({
          targetId: nearbyUser.id,
          isInitiator: true 
        });
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [nearbyUser, activeCallDetails]);
  // --- END OF PROTECTED LOGIC ---

  // 🟢 STEP 1: Show the Vibrant Auth Page
  if (!isAuthenticated) {
    return <Auth onLoginSuccess={(data) => setIsAuthenticated(true)} />;
  }

  // 🟢 STEP 2: Show the Playful Room Selection (Image 3 vibe)
  if (!userConfig) {
    return <RoomSelection onJoin={(data) => setUserConfig(data)} />;
  }

  // 🟢 STEP 3: The Actual Deskora App (No more black bars!)
  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#f0f2f5] text-white">
      <GameCanvas userConfig={userConfig} />

      {/* Interaction Popup */}
      {nearbyUser && !activeCallDetails && (
        <div className="absolute top-10 left-1/2 -translate-x-1/2 rounded-full bg-[#1e1f22]/90 backdrop-blur-md px-6 py-3 border border-purple-500/50 shadow-[0_0_15px_rgba(168,85,247,0.4)] z-50 animate-bounce">
          <p className="font-medium text-gray-100">
            Connect with <span className="text-purple-400 font-bold">{nearbyUser.name}</span> 
            <kbd className="ml-3 bg-gray-700 px-2 py-1 rounded text-xs">E</kbd>
          </p>
        </div>
      )}

      <VideoOverlay 
        activeCallDetails={activeCallDetails} 
        setActiveCallDetails={setActiveCallDetails} 
      />
    </div>
  );
}

export default App;