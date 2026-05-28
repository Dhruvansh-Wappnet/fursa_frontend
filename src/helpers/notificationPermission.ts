import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

const useNotificationPermission = () => {
  const [loading, setLoading] = useState(false);

  // Check stored permission status in localStorage
  const getStoredPermission = () => {
    return localStorage.getItem("notificationPermission") as NotificationPermission | null;
  };

  // Store permission status in localStorage
  const setStoredPermission = (permission: NotificationPermission) => {
    localStorage.setItem("notificationPermission", permission);
  };

  // Request notification permission
  const requestPermission = useCallback(async () => {
    if ("Notification" in window) {
      try {
        setLoading(true);
        const result = await Notification.requestPermission();
        setStoredPermission(result);

        if (result === "granted") {
          toast.success("Notifications enabled successfully!");
        } else if (result === "denied" || result === "default") {
          toast.warning(
            "Notifications are not enabled. Please allow notifications from the padlock icon in the address bar.",
            { duration: 10000 }
          );
        }
      } catch (error) {
        console.error("Error requesting notification permission:", error);
        toast.error("Failed to request notification permission.");
      } finally {
        setLoading(false);
      }
    } else {
      toast.error("Notifications are not supported in this browser.");
    }
  }, []);

  // Request permission on mount if not already stored
  useEffect(() => {
    const storedPermission = getStoredPermission();
    if (!storedPermission && "Notification" in window) {
      requestPermission();
    }
  }, [requestPermission]);

  return {
    requestPermission,
    loading,
  };
};

export default useNotificationPermission;