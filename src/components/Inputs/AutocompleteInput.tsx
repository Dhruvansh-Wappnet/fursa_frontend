import { useField } from "formik";
import { useState, useCallback } from "react";
import { Autocomplete, useJsApiLoader } from "@react-google-maps/api";
import Input from "./Input"; // Your custom Input component
import { t } from "i18next";

interface AutocompleteInputProps {
  name: string;
  label?: string;
  value: string | undefined;
  onChange: (value: string) => void;
  onLatChange?: (lat: string) => void;
  onLngChange?: (lng: string) => void;
  hideError?: boolean;
  customClass?: string;
  className?: string;
}

const libraries: ("places")[] = ["places"]; // Define libraries for Google Maps API

const AutocompleteInput: React.FC<AutocompleteInputProps> = ({
  name,
  label,
  onChange,
  onLatChange,
  onLngChange,
  hideError = false,
  customClass,
  className,
}) => {
  const [autocomplete, setAutocomplete] = useState<google.maps.places.Autocomplete | null>(null);
  const [field, , helpers] = useField(name); // Use Formik's useField for the address field

  // Load Google Maps API
  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: import.meta.env.VITE_APP_GOOGLE_API_KEY || "", // Replace with your API key
    libraries,
  });

  const onLoad = (autoC: google.maps.places.Autocomplete) => {
    setAutocomplete(autoC);
  };

  const onPlaceChanged = () => {
    if (autocomplete) {
      const place = autocomplete.getPlace();

      if (place?.geometry?.location) {
        const lat = place.geometry.location.lat();
        const lng = place.geometry.location.lng();

        const selectedAddress = place?.formatted_address;
        if (selectedAddress) {
          helpers.setValue(selectedAddress); // Set address in Formik
          onChange(selectedAddress); // Call onChange prop for compatibility
          onLatChange?.(String(lat)); // Update latitude
          onLngChange?.(String(lng)); // Update longitude
          helpers.setError(undefined); // Clear any previous error
        }
      } else {
        helpers.setError(t("COMMON.SELECT_ADDRESS"));
      }
    }
  };

  // Handle manual input validation using Geocoding API
  const handleBlur = useCallback(() => {
    if (!field.value) {
      // If the field is empty, clear coordinates and set an error if required
      onLatChange?.("");
      onLngChange?.("");
      helpers.setError(t("COMMON.REQUIRED_FIELD")); // Optional: Add this if address is required
      return;
    }

    // Always validate the current field value with Geocoding API
    const geocoder = new google.maps.Geocoder();
    geocoder.geocode({ address: field.value }, (results, status) => {
      if (status === "OK" && results?.[0]?.geometry?.location) {
        const lat = results[0].geometry.location.lat();
        const lng = results[0].geometry.location.lng();
        const formattedAddress = results[0].formatted_address;

        helpers.setValue(formattedAddress); // Update Formik field
        onChange(formattedAddress); // Update parent component
        onLatChange?.(String(lat)); // Update latitude
        onLngChange?.(String(lng)); // Update longitude
        helpers.setError(undefined); // Clear any error
      } else {
        helpers.setError(t("COMMON.INVALID_ADDRESS"));
        onLatChange?.(""); // Clear latitude
        onLngChange?.(""); // Clear longitude
      }
    });
  }, [field.value, helpers, onChange, onLatChange, onLngChange]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      
      event.preventDefault(); // Prevent form submission
    }
  };

  if (!isLoaded) return <div>{t("COMMON.LOADING")}</div>;

  return (
    <Autocomplete onLoad={onLoad} onPlaceChanged={onPlaceChanged}>
      <div>
        <Input
          name={name}
          label={label}
          placeholder=""
          className={className}
          hideError={hideError}
          customClass={customClass}
          onBlur={handleBlur} // Add onBlur handler
          onKeyDown={handleKeyDown} // Add onKeyDown handler
        />
      </div>
    </Autocomplete>
  );
};

export default AutocompleteInput;