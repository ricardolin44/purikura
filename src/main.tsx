import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "@fontsource-variable/fraunces/index.css";
import "@fontsource-variable/inter/index.css";
import "@fontsource/space-mono/400.css";
import "@fontsource/space-mono/700.css";
import "./styles/index.css";
import { registerSW } from "virtual:pwa-register";
import App from "./App";
import { FUTARI_MODE, ROUTER_BASENAME } from "./lib/base";

// Inside Futari the origin belongs to Futari's service worker; purikura's stays out.
if (!FUTARI_MODE) registerSW({ immediate: true });

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter basename={ROUTER_BASENAME}>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
);
