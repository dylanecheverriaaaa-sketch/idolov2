import React from "react";
import { createRoot } from "react-dom/client";
import Idolo from "./Ídolo.jsx";
import "./estilo.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Idolo />
  </React.StrictMode>
);
