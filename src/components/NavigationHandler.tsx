import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { usePageState } from "../context/PageStateContext";

export function NavigationHandler() {
  const { resetAllPages } = usePageState();
  const location = useLocation();

  useEffect(() => {
    // List of routes where page state should persist
    const profileRoutes = [
      "/volunteer-profiles-list",
      "/entities-profiles-list",
      "/volunteer-team-profiles-list",
      "/volunteer-opportunities-list",
      "/learn-and-share-list",
      "/public-profile",
      "/volunteer-event-detail",
      "/learn-share-event-detail"
    ];

    // Reset page state if navigating to a non-profile route
    if (!profileRoutes.some((route) => location.pathname.startsWith(route))) {
      resetAllPages();
    }
  }, [location, resetAllPages]);

  return null;
}