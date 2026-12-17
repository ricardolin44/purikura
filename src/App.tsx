import { Navigate, Route, Routes } from "react-router-dom";
import { FUTARI_MODE } from "./lib/base";
import Landing from "./routes/Landing";
import Booth from "./routes/Booth";
import Room from "./routes/Room";
import RoomLobby from "./routes/RoomLobby";
import Result from "./routes/Result";

export default function App() {
  return (
    <Routes>
      {/* Futari links straight to the booth or a room, so its copy has no landing page */}
      <Route path="/" element={FUTARI_MODE ? <Navigate to="/booth" replace /> : <Landing />} />
      <Route path="/booth" element={<Booth />} />
      <Route path="/room" element={<RoomLobby />} />
      <Route path="/room/:code" element={<Room />} />
      <Route path="/result" element={<Result />} />
    </Routes>
  );
}
