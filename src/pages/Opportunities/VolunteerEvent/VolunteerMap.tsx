"use client";

import { useEffect, useRef } from "react";

interface VolunteerMapProps {
  location: string;
}

export default function VolunteerMap({ location }: VolunteerMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // In a real implementation, you would initialize a map here
    // For now, we'll just display a static map image
    if (mapRef.current) {
      const mapContainer = mapRef.current;
      mapContainer.style.backgroundImage =
        "url('/placeholder.svg?height=300&width=600')";
      mapContainer.style.backgroundSize = "cover";
      mapContainer.style.backgroundPosition = "center";
    }
  }, [location]);

  return (
    <div ref={mapRef} className="h-full w-full bg-gray-200 rounded-lg">
      {/* Map will be rendered here */}
      <div className="h-full w-full flex items-center justify-center">
        <div className="bg-white p-2 rounded-lg shadow-md">
          <p className="text-primary-5 font-medium">{location}</p>
        </div>
      </div>
    </div>
  );
}
