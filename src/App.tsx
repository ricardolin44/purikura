import { Route, Routes } from "react-router-dom";
import Landing from "./routes/Landing";
import Booth from "./routes/Booth";
import Room from "./routes/Room";
import RoomLobby from "./routes/RoomLobby";
import Result from "./routes/Result";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/booth" element={<Booth />} />
      <Route path="/room" element={<RoomLobby />} />
      <Route path="/room/:code" element={<Room />} />
      <Route path="/result" element={<Result />} />
    </Routes>
  );
}
