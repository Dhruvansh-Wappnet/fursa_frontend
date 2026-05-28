// import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { Provider } from "react-redux";
import { store } from "./store/store.ts";
import { LanguageProvider } from "./context/LanguageContext.tsx";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { NotificationProvider } from "./context/NotificationContext.tsx";

const googleClientId = import.meta.env.VITE_APP_GOOGLE_CLIENT_ID || "";

createRoot(document.getElementById("root")!).render(
  // <StrictMode>
  <Provider store={store}>
    <GoogleOAuthProvider clientId={googleClientId}>
      <LanguageProvider>
        <NotificationProvider>
          <div className="rtl:font-arabic ltr:font-english">
            <App />
          </div>
        </NotificationProvider>
      </LanguageProvider>
    </GoogleOAuthProvider>
  </Provider>
  // </StrictMode>
);
