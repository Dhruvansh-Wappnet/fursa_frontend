import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "sonner";
import { useDispatch } from "react-redux";
import { setUser } from "../../store/authSlice";
import { useLazyCheckuserQuery, usePassSocialInfoMutation } from "../../services/authService";
import { PassInfoRequest } from "../../lib/Types/authTypes";
import { useTranslation } from "react-i18next";
import Loader from "../../components/UI/Loader";

function LinkedinCallback() {
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const [checkuser] = useLazyCheckuserQuery();
  const [passInfo] = usePassSocialInfoMutation();

  useEffect(() => {
    const handleCallback = async () => {
      try {
        const urlParams = new URLSearchParams(location.search);
        const code = urlParams.get("code");
        const stateParam = urlParams.get("state");

        if (!code || !stateParam) {
          toast.error(t("COMMON.TOAST.MISSING_PARAMETERS"));
          navigateAndReplace("/");
          return;
        }

        // Decode state
        const decodedState = JSON.parse(atob(stateParam));
        const { user_type, redirect_uri, original_path } = decodedState;

        // Exchange code for token
        const response = await fetch(
          `${import.meta.env.VITE_APP_BACKEND_URL}/api/linkedin/callback/`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ code, redirect_uri }),
          }
        );
        const data = await response.json();

        if (data?.status === "success" && data?.data?.access_token) {
          localStorage.setItem("access_token", data.data.access_token);

          const userData = data.data;
          userData.social_media_provider = "linkedin";
          userData.social_profile_pic_url = userData.picture;
          userData.social_media_id = userData.linkedin_id;

          const checkUserResponse = await checkuser({
            email: userData.email,
          }).unwrap();
          const isNewUser = checkUserResponse?.data?.email?.is_new_user;

          if (isNewUser) {
            toast.info(t("COMMON.TOAST.WELCOME_NEW_USER"));
            
            // For new users, store the user data in session storage
            // This will be picked up by the VoulnteerDetails component to show the mandate details modal
            sessionStorage.setItem('linkedin_new_user_data', JSON.stringify(userData));
            
            // Navigate back to the original page (or details page), where the modal will be shown
            if (original_path) {
              navigateAndReplace(original_path);
            } else {
              navigateAndReplace("/");
            }
            return;
          }

          const finalUserData: PassInfoRequest = {
            social_media_id: userData.linkedin_id,
            first_name: userData.first_name,
            last_name: userData.last_name,
            email: userData.email,
            social_profile_pic_url: userData.picture,
            access_token: data.data.access_token,
            user_type: user_type as "volunteer" | "organization",
            social_media_provider: "linkedin",
          };

          const response = await passInfo(finalUserData).unwrap();
          const userDataToStore = response.data;
          dispatch(setUser(userDataToStore));
          toast.success(t("COMMON.TOAST.LOGIN_SUCCESSFUL"));
          
          // Navigate back to the previous page
          if (original_path) {
            navigateAndReplace(original_path);
          } else {
            navigateAndReplace("/");
          }
        } else {
          toast.error(t("COMMON.TOAST.LINKEDIN_LOGIN_FAILED"));
          navigateAndReplace("/login");
        }
      } catch (error) {
        console.error("Error during LinkedIn login:", error);
        toast.error(t("COMMON.TOAST.LINKEDIN_LOGIN_ERROR"));
        navigateAndReplace("/login");
      } finally {
        setIsLoading(false);
      }
    };

    handleCallback();
  }, []);

  // Helper function to navigate and replace the current history entry
  const navigateAndReplace = (path: string) => {
    // First replace the current history entry (callback page) with the target page
    window.history.replaceState(null, "", path);
    // Then navigate to the same path to ensure React Router's state is updated
    navigate(path, { replace: true });
  };

  return (
    <div className="h-screen flex flex-col justify-center items-center">
      {isLoading && <Loader />}
    </div>
  );
}

export default LinkedinCallback;

