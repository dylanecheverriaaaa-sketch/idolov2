import React from "react";
import { createRoot } from "react-dom/client";
import Idolo from "./Idolo.jsx";
import "./style.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Idolo />
  </React.StrictMode>
);
