import { LoadScript } from "@react-google-maps/api";
import { ReactNode } from "react";

const libraries: ("places")[] = ["places"];

interface GoogleMapsProviderProps {
  children: ReactNode;
}

/**
 * Lazy-loaded Google Maps provider.
 * Only use this wrapper on pages that actually need Google Maps.
 */
export const GoogleMapsProvider = ({ children }: GoogleMapsProviderProps) => {
  return (
    <LoadScript
      googleMapsApiKey={import.meta.env.VITE_APP_GOOGLE_API_KEY}
      libraries={libraries}
    >
      {children}
    </LoadScript>
  );
};
