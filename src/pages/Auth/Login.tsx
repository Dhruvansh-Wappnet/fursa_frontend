import { Formik, Form, FormikHelpers } from "formik";
import Input from "../../components/Inputs/Input"; // Reusable Input component
import { Button } from "../../components/Inputs/Button";
import goggle from "../../assets/auth/goggle.svg";
import linkdin from "../../assets/auth/linkdin.svg";
// import goggleArabic from "../../assets/auth/gogglear.svg";
// import linkdinArebic from "../../assets/auth/linkdinar.svg";
// import gogglem from "../../assets/auth/gogglem.svg";
// import linkdinm from "../../assets/auth/linkdinm.svg";
// import gogglearm from "../../assets/auth/gogglearM.svg";
// import linkdinarm from "../../assets/auth/linkdinarM.svg";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  useLoginMutation,
  useLazyCheckuserQuery,
  usePassSocialInfoMutation,
} from "../../services/authService";
import * as Yup from "yup";
import { toast } from "sonner";
import { useDispatch } from "react-redux";
import { setUser } from "../../store/authSlice";
import { YupEmail, YupRequiredString } from "../../helpers/Schema";
import { LoginValues, PassInfoRequest } from "../../lib/Types/authTypes";
import { useTranslation } from "react-i18next";
import { useGoogleLogin } from "@react-oauth/google";
import { handleGoogleLogin } from "../../helpers/HelperFunctions";
import { useEffect, useState } from "react";
import Loader from "../../components/UI/Loader"; // Import Loader component
import { useLanguage } from "../../context/LanguageContext";
import CheckBox from "../../components/Inputs/CheckBox";

function Login() {
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const [login, { isLoading: loginLoading }] = useLoginMutation();
  const navigate = useNavigate();
  const location = useLocation();
  const userType = location.state?.user_type || null;
  const [passInfo, { isLoading: submitLoading }] = usePassSocialInfoMutation();
  const [checkuser] = useLazyCheckuserQuery();
  const [linkedinLoading, setLinkedinLoading] = useState(false);
  const { selectedLanguage } = useLanguage();
  const [initialFormValues, setInitialFormValues] = useState<LoginValues>({
    email: "",
    password: "",
    rememberMe: false,
  });

  const validationSchema = Yup.object({
    email: YupEmail,
    password: YupRequiredString,
  });

  // Load remembered credentials on mount
  useEffect(() => {
    const rememberedCredentials = localStorage.getItem("rememberedCredentials");
    if (rememberedCredentials) {
      const { email, password } = JSON.parse(rememberedCredentials);
      setInitialFormValues({
        email,
        password,
        rememberMe: true, // Set to true since we have saved credentials
      });
    }
  }, []);

  const handleSubmit = async (
    values: LoginValues,
    { resetForm }: FormikHelpers<LoginValues>
  ) => {
    try {
      const response = await login(values).unwrap();
      const userData = response.data.data;

      // Store or remove credentials based on checkbox state
      if (values.rememberMe) {
        localStorage.setItem(
          "rememberedCredentials",
          JSON.stringify({
            email: values.email,
            password: values.password,
          })
        );
      } else {
        localStorage.removeItem("rememberedCredentials");
      }

      // Dispatch user data to Redux store
      dispatch(setUser(userData));
      toast.success(t("COMMON.TOAST.LOGIN_SUCCESSFUL"));

      // Reset form but preserve the email if remember me is checked
      resetForm({
        values: {
          email: values.rememberMe ? values.email : "",
          password: "",
          rememberMe: values.rememberMe,
        },
      });

      navigate("/");
    } catch (err: any) {
      if (err?.data?.errors?.non_field_errors?.en?.includes("is not active")) {
        toast.error(t("COMMON.TOAST.USER_NOT_ACTIVE"));
        navigate("/email-verification", {
          state: { email: values.email, otp_type: "register" },
        });
      } else if (err?.data?.errors) {
        // Map through the errors object
        const errors = err.data.errors;
        Object.keys(errors).forEach((key) => {
          const errorMessage =
            errors[key][selectedLanguage] || t("COMMON.TOAST.LOGIN_FAILED");
          toast.error(errorMessage);
        });
      } else {
        toast.error(t("COMMON.TOAST.LOGIN_FAILED"));
      }
      console.error("Login failed:", err);
    }
  };

  const googleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      const userData = await handleGoogleLogin(tokenResponse);
      if (!userData) return;

      try {
        const checkUserResponse = await checkuser({
          email: userData.email,
        }).unwrap();
        const isNewUser = checkUserResponse?.data?.email?.is_new_user;

        if (isNewUser) {
          toast.info(t("COMMON.TOAST.WELCOME_NEW_USER"));
          if (userType === "volunteer") {
            navigate("/volunteer-mandate-details", { state: userData });
            return;
          } else if (userType === "organization") {
            navigate("/complete-details", { state: userData });
            return;
          } else if (userType === null) {
            navigate("/joinus", { state: userData });
            return;
          }
        }

        const finalUserData: PassInfoRequest = {
          ...userData,
          user_type: null,
          social_media_provider: "google",
        };

        const response = await passInfo(finalUserData).unwrap();
        const userDataToStore = response.data;
        dispatch(setUser(userDataToStore));
        toast.success(t("COMMON.TOAST.LOGIN_SUCCESSFUL"));
        navigate("/"); // Redirect to homepage
      } catch (err: any) {
        if (err?.data?.errors?.email) {
          toast.error(t("COMMON.TOAST.EMAIL_ALREADY_EXISTS"));
        } else if (err?.data?.errors) {
          const errors = err.data.errors;
          Object.keys(errors).forEach((key) => {
            const errorMessage =
              errors[key][selectedLanguage] ||
              t("COMMON.TOAST.REGISTRATION_FAILED");
            toast.error(errorMessage);
          });
        } else {
          toast.error(t("COMMON.TOAST.REGISTRATION_FAILED"));
        }
      }
    },
    onError: (error) => {
      console.error("Google Login Error:", error);
      toast.error(t("COMMON.TOAST.GOOGLE_LOGIN_ERROR"));
    },
  });

  const handleLinkedinLogin = () => {
    const clientId = import.meta.env.VITE_APP_LINKEDIN_CLIENT_ID;
    const redirectUri = `${import.meta.env.VITE_APP_FRONTEND_URL}${
      location.pathname
    }`; // Dynamic redirect URI
    const scope = "openid profile email w_member_social";
    const stateData = {
      user_type: userType,
      page_id: "login", // Unique identifier for this page
      random: Math.random().toString(36).substring(7),
      redirect_uri: redirectUri, // Include redirect_uri in state
    };
    const state = btoa(JSON.stringify(stateData));

    const linkedinAuthUrl = `https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=${clientId}&redirect_uri=${encodeURIComponent(
      redirectUri
    )}&scope=${encodeURIComponent(scope)}&state=${state}`;

    window.location.href = linkedinAuthUrl;
  };

  const handleLinkedinCallback = async (
    code: string,
    userType: string,
    redirectUri: string
  ) => {
    setLinkedinLoading(true); // Show loader

    try {
      const response = await fetch(
        `${import.meta.env.VITE_APP_BACKEND_URL}/api/linkedin/callback/`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code, redirect_uri: redirectUri }), // Pass redirect_uri to backend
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
          if (userType === "volunteer") {
            navigate("/volunteer-mandate-details", { state: userData });
            return;
          } else if (userType === "organization") {
            navigate("/complete-details", { state: userData });
            return;
          } else if (userType === null) {
            navigate("/joinus", { state: userData });
            return;
          }
        }

        const finalUserData: PassInfoRequest = {
          social_media_id: userData.linkedin_id,
          first_name: userData.first_name,
          last_name: userData.last_name,
          email: userData.email,
          social_profile_pic_url: userData.picture,
          access_token: data.data.access_token,
          user_type: null,
          social_media_provider: "linkedin",
        };

        const response = await passInfo(finalUserData).unwrap();
        const userDataToStore = response.data;
        dispatch(setUser(userDataToStore));
        toast.success(t("COMMON.TOAST.LOGIN_SUCCESSFUL"));
        navigate("/"); // Redirect to homepage
      } else {
        toast.error(t("COMMON.TOAST.LINKEDIN_LOGIN_FAILED"));
      }
    } catch (error) {
      console.error("Error during LinkedIn login:", error);
      toast.error(t("COMMON.TOAST.LINKEDIN_LOGIN_ERROR"));
      navigate("/login");
    } finally {
      setLinkedinLoading(false); // Hide loader
    }
  };

  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const code = urlParams.get("code");
    const stateParam = urlParams.get("state");

    if (code && stateParam) {
      try {
        const decodedState = JSON.parse(atob(stateParam));
        const { user_type, page_id, redirect_uri } = decodedState;

        if (page_id === "login") {
          handleLinkedinCallback(code, user_type, redirect_uri);
        }
      } catch (error) {
        console.error("Error parsing state parameter:", error);
        toast.error(t("COMMON.TOAST.INVALID_LINKEDIN_CALLBACK_STATE"));
        setLinkedinLoading(false);
      }
    }
  }, [location.search]);

  return (
    <div className=" border-t border-[#000]">
      <div className="2xl:py-[70px] laptopmain:py-[50px] laptop:py-[40px] lg:py-[40px] py-[40px] relative">
        {linkedinLoading && (
          <div className="fixed inset-0 flex items-center justify-center z-50">
            <Loader />
          </div>
        )}
        <h2 className="2xl:pb-11 lg:pb-5 pb-5 text-center font-bold text-[28px] 2xl:text-[50px] tracking-[0px] text-[#29246D]">
          {t("COMMON.LOGIN")}
        </h2>

        <Formik
          initialValues={initialFormValues}
          validationSchema={validationSchema}
          onSubmit={handleSubmit}
          enableReinitialize={true}
        >
          {({
            values,
            setFieldValue,
          }: {
            values: LoginValues;
            setFieldValue: (field: string, value: any) => void;
          }) => (
            <div className="flex justify-center">
              <div className="w-[90%] 2xl:w-[568px] lg:w-[568px] md:w-[90%] rounded-lg bg-white">
                <Form>
                  <Input
                    name="email"
                    type="text"
                    label={t("COMMON.EMAILPLACEHOLDER")}
                  />
                  <Input
                    name="password"
                    type="password"
                    label={t("COMMON.PASSWORDPLACEHOLDER")}
                  />
                  <div className="flex items-center mb-6 justify-between">
                    <CheckBox
                      id="rememberMe"
                      label={t("COMMON.KEEP_ME_LOGGED_IN")}
                      checked={values.rememberMe}
                      onChange={(checked) =>
                        setFieldValue("rememberMe", checked)
                      }
                    />
                    <span className="pt-[10px] extrasmall:text-xs text-end text-primary-504 border-b border-b-primary-504 pb-1 text-lg xss:text-base font-bold">
                      <Link to="/forgot-password">
                        {t("COMMON.FORGOT_PASSWORD")}
                      </Link>
                    </span>
                  </div>
                  <Button
                    className="mx-auto mt-[25px]"
                    variant="primary"
                    size="medium"
                    type="submit"
                    disabled={linkedinLoading || submitLoading || loginLoading} // Disable during LinkedIn processing
                  >
                    {t("COMMON.LOGIN")}
                  </Button>

                  <div>
                    <p className="font-semibold text-[18px] xss:text-base leading-[24.51px] py-8 text-primary-5 flex items-center w-full before:flex-1 before:border-t before:border-primary-5 before:mr-4 after:flex-1 after:border-t after:border-primary-5 after:ml-4 rtl:gap-[20px]">
                      {t("COMMON.SIGNINWITH")}
                    </p>
                  </div>
                  {/* ---------------------------------------------------- */}
                  <div className="">
                    {/* desktop button */}
                    <div className="flex justify-center gap-[15px]">
                      <img
                        src={goggle}
                        alt="Google"
                        onClick={() => googleLogin()}
                        className="cursor-pointer"
                      />
                      <img
                        src={linkdin}
                        alt="LinkedIn"
                        onClick={handleLinkedinLogin}
                        className="cursor-pointer "
                      />
                    </div>
                    {/* desktop button end */}

                    {/* mobile version icon */}
                    {/* <div className="flex xss:items-center justify-center gap-[15px] xs:gap-2 xss:flex-col hidden xss:flex ">
                      <img
                        src={goggle}
                        alt="Google"
                        onClick={() => googleLogin()}
                        className="cursor-pointer"
                      />
                      <img
                        src={linkdin}
                        alt="LinkedIn"
                        onClick={handleLinkedinLogin}
                        className="cursor-pointer"
                      />
                    </div>
                    {/* mobile version icon */}
                  </div>

                  {/* arebicicon start desktopview */}

                  <p className="items-center text-primary-5 text-center font-[400] text-[20px] leading-[27.24px] pt-7 xss:text-base gap-[10px] flex justify-center">
                    {t("COMMON.NO_ACCOUNT")}
                    <Link
                      to="/joinus"
                      dir="rtl"
                      className="border-b-2 pb-1 pt-1 text-primary-504 font-bold border-b-primary-504"
                    >
                      {t("COMMON.CREATE_ACCOUNT")}
                    </Link>
                  </p>
                </Form>
              </div>
            </div>
          )}
        </Formik>
      </div>
    </div>
  );
}

export default Login;
