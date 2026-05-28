import React, { useState, CSSProperties } from "react";
import { GoogleMap, Marker, InfoWindow } from "@react-google-maps/api";
import { useTranslation } from "react-i18next";
 
interface SelectedLocation {
  lat: number;
  lng: number;
}
 
const defaultCenter: google.maps.LatLngLiteral = {
  lat: 24.7135517,
  lng: 46.6752957,
};
 
const MapComponent: React.FC<{
  onSelectAddress?: (address: string, lat: number, lng: number) => void;
  selectedLocation?: SelectedLocation;
  style?: CSSProperties;
  enableSearch?: boolean;
}> = ({ onSelectAddress, selectedLocation, style }) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [address, setAddress] = useState<string | null>(null);
  const { t } = useTranslation();
 


 
  // Handle clicks on the map to fetch address and set position
  const handleMapClick = async (e: google.maps.MapMouseEvent) => {
    if (e.latLng) {
      const lat = e.latLng.lat();
      const lng = e.latLng.lng();
      // setPosition({ lat, lng });
      fetchAddress(lat, lng);
    }
  };
 
  // Fetch address from lat/lng using the Google Maps Geocoding API
  const fetchAddress = (lat: number, lng: number): void => {
    const geocoder = new google.maps.Geocoder();
    const latLng = new google.maps.LatLng(lat, lng);
 
    geocoder.geocode({ location: latLng }, (results, status) => {
      if (status === google.maps.GeocoderStatus.OK && results && results[0]) {
        const formattedAddress = results[0].formatted_address;
        setAddress(formattedAddress); // Store the address
        if (onSelectAddress) onSelectAddress(formattedAddress, lat, lng);
      } else {
        setAddress(t("COMMON.ADDRESS_NOT_FOUND")); // Store the default address
        if (onSelectAddress) onSelectAddress(t("COMMON.ADDRESS_NOT_FOUND"), lat, lng);
      }
    });
  };
 
  // Handle search term input and fetch location from Places API
  
  return (
    <GoogleMap
      mapContainerStyle={{ height: "400px", width: "100%", ...style }}
      center={
        selectedLocation?.lat && selectedLocation?.lng
          ? selectedLocation
          : defaultCenter
      }
      zoom={13}
      onClick={handleMapClick}
    >
      
 
      <Marker
        position={
          selectedLocation &&
          selectedLocation.lat !== 0 &&
          selectedLocation.lng !== 0
            ? selectedLocation
            : defaultCenter
        }
        onClick={() => {
          setIsOpen(true);
          const locationToFetch =
            selectedLocation &&
            selectedLocation.lat !== 0 &&
            selectedLocation.lng !== 0
              ? selectedLocation
              : defaultCenter;
          fetchAddress(locationToFetch.lat, locationToFetch.lng);
        }}
      />
 
      {isOpen && (
        <InfoWindow
          position={
            selectedLocation &&
            selectedLocation.lat !== 0 &&
            selectedLocation.lng !== 0
              ? selectedLocation
              : defaultCenter
          }
          onCloseClick={() => setIsOpen(false)}
        >
          <div>{address}</div>
        </InfoWindow>
      )}
    </GoogleMap>
  );
};
 
export default MapComponent;
 