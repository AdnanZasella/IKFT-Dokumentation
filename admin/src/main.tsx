import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router";

import "./styles.css";

import { routes } from "./app/routes";
import { ServicesProvider } from "./app/ServicesProvider";
import { createServices } from "./app/services";
import { LanguageProvider } from "./i18n/LanguageProvider";

const services = createServices();
const router = createBrowserRouter(routes);

const root = document.getElementById("root");
if (!root) {
  throw new Error("Elementet #root saknas i index.html");
}

createRoot(root).render(
  <StrictMode>
    <LanguageProvider>
      <ServicesProvider services={services}>
        <RouterProvider router={router} />
      </ServicesProvider>
    </LanguageProvider>
  </StrictMode>,
);
