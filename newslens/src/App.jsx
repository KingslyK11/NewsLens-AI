import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Home } from "./pages/Home";
import {Login} from "./pages/Login"
import {Signup} from "./pages/Signup"
import {Analyze} from "./pages/Analyze"

export const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/analyze" element={<Analyze />} />
      </Routes>
    </BrowserRouter>
  );
};
