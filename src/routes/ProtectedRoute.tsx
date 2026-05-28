import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../store/store";
import { ReactNode, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { t } from "i18next"; // Import the translation function
import { toast } from "sonner";
import Loader from "../components/UI/Loader";
import { resetLogoutFlag } from "../store/authSlice"; // Import the reset action

interface VolunteerRouteProps {
  children: ReactNode;
  userType: string | string[];
}

const ProtectedRoute = ({ children, userType }: VolunteerRouteProps) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [isLoading, setIsLoading] = useState(false);
  const token = useSelector((state: RootState) => state.auth?.user?.auth_token);
  const isActiveLogout = useSelector((state: RootState) => state.auth?.isActiveLogout);
  const currentUserType = useSelector((state: RootState) => state.auth?.user?.user_type);

  // Convert userType to array for consistent handling
  const allowedTypes = Array.isArray(userType) ? userType : [userType];
  
  const hasToken = !!token;
  const hasAccess = allowedTypes.includes(currentUserType || "");

  useEffect(() => {
    if (!hasToken) {
      setIsLoading(true);
      
      // Only show the error message if it's not an active logout
      if (!isActiveLogout) {
        toast.error(t("COMMON.TOAST.LOGIN_REQUIRED"));
      }
      
      setTimeout(() => {
        // If this was an active logout, navigate to home, otherwise to login
        if (isActiveLogout) {
          navigate("/");
          dispatch(resetLogoutFlag()); // Reset the flag after navigation
        } else {
          navigate("/login");
        }
        setIsLoading(false);
      }, 300); // Short delay to show loader
    } else if (!hasAccess) {
      toast.error(t("COMMON.TOAST.PERMISSION_DENIED"));
      setIsLoading(true);
      setTimeout(() => {
        navigate("/");
        setIsLoading(false);
      }, 300); // Short delay to show loader
    }
  }, [hasToken, hasAccess, navigate, isActiveLogout, dispatch]);

  // Show loader when redirecting due to permission denied
  if (isLoading) {
    return <Loader />;
  }

  // Only render children if both token exists and user type matches
  return hasToken && hasAccess ? <>{children}</> : null;
};

export default ProtectedRoute;