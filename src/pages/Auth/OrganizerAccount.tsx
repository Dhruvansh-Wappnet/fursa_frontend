import { Formik, Form, FormikHelpers } from "formik";
import Input from "../../components/Inputs/Input"; // Reusable Input component
import { Button } from "../../components/Inputs/Button";
import UploadInput from "../../components/Inputs/UploadInput";
import CheckBox from "../../components/Inputs/CheckBox";
import {
  useRegisterMutation,
  usePassSocialInfoMutation,
  useLazyCheckuserQuery,
  useGetDropdownChoicesQuery,
} from "../../services/authService";
import { useDispatch } from "react-redux";
import { useNavigate, useLocation, Link } from "react-router-dom"; // Added Link
import * as Yup from "yup";
import {
  YupEmail,
  // YupFileSize,
  YupPhoneNumber,
  YupRequiredString,
  YupStringMaxLength,
  YupStrongPassword,
} from "../../helpers/Schema";
import {
  OrganizerAccountFormValues,
  PassInfoRequest,
} from "../../lib/Types/authTypes";
import { toast } from "sonner";
import { useGoogleLogin } from "@react-oauth/google";
import goggle from "../../assets/auth/goggle.svg";
import linkdin from "../../assets/auth/linkdin.svg";
import { useTranslation } from "react-i18next";
import { handleGoogleLogin } from "../../helpers/HelperFunctions";
import { useEffect, useState, useCallback, useRef } from "react";
import Loader from "../../components/UI/Loader"; // Import Loader component
import { setUser } from "../../store/authSlice";
import { useLanguage } from "../../context/LanguageContext"; // Import useLanguage hook
import SelectInput from "../../components/Inputs/SelectInput";
import { ChoiceItem } from "../../lib/Types/commonTypes";
// import AutocompleteInput from "../../components/Inputs/AutocompleteInput";
// import goggleArabic from "../../assets/auth/gogglear.svg";
// import linkdinArebic from "../../assets/auth/linkdinar.svg";
import CountryCodeSelect from "../../components/Inputs/CountryCodeSelect";

function OrganizerAccount() {
  const [register, { isLoading }] = useRegisterMutation();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation(); // Added to get current pathname
  const [passInfo, { isLoading: submitLoading }] = usePassSocialInfoMutation();
  const [checkuser] = useLazyCheckuserQuery();
  const [linkedinLoading, setLinkedinLoading] = useState(false); // State for LinkedIn loader
  const dispatch = useDispatch();
  const { selectedLanguage } = useLanguage(); // Get the selected language

  // Username availability check states
  const [nicknameAvailability, setNicknameAvailability] = useState<{
    checking: boolean;
    available: boolean | null;
    message: string;
  }>({
    checking: false,
    available: null,
    message: "",
  });
  const nicknameCheckTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const { data: orgTypeData, isLoading: orgTypeLoading } =
    useGetDropdownChoicesQuery("org_type", {
      skip: !selectedLanguage,
    });

  // Transform API responses into options for SelectInput
  const orgTypeOptions =
    orgTypeData?.data?.map((item: ChoiceItem) => ({
      label: selectedLanguage === "ar" ? item.value_ar : item.value_en,
      value: String(item.id), // Use id as string
      rawValue: item.value_en, // keep english raw value to apply conditional logic
    })) || [];
  const initialValues: OrganizerAccountFormValues = {
    first_name: "",
    organizer_type: "",
    email: "",
    password: "",
    phone_number: "",
    country_code: "",
    documents: [],
    license_number: "",
    nickname: "",
    // address: "",
    latitude: "",
    longitude: "",
    termsAccepted: false,
  };
  const validationSchema = Yup.object({
    first_name: YupStringMaxLength(100).concat(YupRequiredString),
    organizer_type: Yup.string().concat(YupRequiredString),
    // Make license_number optional
    license_number: Yup.string().max(100, t("COMMON.MUST.BE.ATMOST") + 100 + t("COMMON.CHARACTERS")).when("organizer_type", (organizer_type: any, schema: any) => {
      const selected = orgTypeOptions.find((o: any) => String(o.value) === String(organizer_type));
      const isPublic = selected?.rawValue === "Public";
      return isPublic ? schema.notRequired() : schema.required(t("COMMON.REQUIRED.FIELD"));
    }),
    nickname: YupStringMaxLength(50)
      .matches(/^[A-Za-z0-9._]+$/, t("COMMON.ENGLISH_ONLY"))
      .test(
        "nickname-availability",
        t("COMMON.USERNAME_TAKEN"),
        function () {
          if (!this.parent.nickname) return true;
          return nicknameAvailability.available !== false;
        }
      ),
    phone_number: YupPhoneNumber,
    country_code: Yup.string().concat(YupRequiredString),
    email: YupEmail,
    // Make documents (uploaded license) optional: allow empty or validate file sizes when present
    documents: Yup.array().test("fileSizeAndRequired", t("COMMON.FILE.TOO.LARGE"), function (files) {
      const organizer_type = this.parent?.organizer_type;
      const selected = orgTypeOptions.find((o: any) => String(o.value) === String(organizer_type));
      const isPublic = selected?.rawValue === "Public";

      // If Public: documents optional, but when present must be <=2MB each
      if (isPublic) {
        if (!files || files.length === 0) return true;
        return files.every((file: any) => file instanceof File && file.size <= 2 * 1024 * 1024);
      }

      // If not Public: at least one document required and must be <=2MB each
      if (!files || files.length === 0) return this.createError({ message: t("COMMON.REQUIRED.FIELD") || t("COMMON.FILE.TOO_LARGE") });
      const allOk = files.every((file: any) => file instanceof File && file.size <= 2 * 1024 * 1024);
      return allOk;
    }),
    password: YupStrongPassword,
    // address: YupRequiredString.test(
    //   "has-coordinates",
    //   t("COMMON.INVALID_ADDRESS"),
    //   function (value) {
    //     const { latitude, longitude } = this.parent; // Assuming lat/lng are in the same form
    //     return (!!value && latitude !== undefined) || longitude !== undefined;
    //   }
    // ),
    termsAccepted: Yup.boolean()
      .required(t("COMMON.REQUIRED.FIELD"))
      .oneOf([true], t("COMMON.TERMS_ACCEPTANCE_REQUIRED")),
  });

  // Debounced nickname availability check
  const checkNicknameAvailability = useCallback(
    async (nickname: string) => {
      if (nicknameCheckTimeoutRef.current) {
        clearTimeout(nicknameCheckTimeoutRef.current);
      }

      if (!nickname || nickname.trim() === "") {
        setNicknameAvailability({
          checking: false,
          available: null,
          message: "",
        });
        return;
      }

      const nicknameRegex = /^[A-Za-z0-9._]+$/;
      if (!nicknameRegex.test(nickname)) {
        setNicknameAvailability({
          checking: false,
          available: null,
          message: "",
        });
        return;
      }

      setNicknameAvailability({
        checking: true,
        available: null,
        message: "",
      });

      nicknameCheckTimeoutRef.current = setTimeout(async () => {
        try {
          const response = await checkuser({
            nickname: nickname.trim(),
          }).unwrap();

          const isAvailable = response?.data?.nickname?.is_new_user;

          setNicknameAvailability({
            checking: false,
            available: isAvailable,
            message: isAvailable
              ? t("COMMON.USERNAME_AVAILABLE")
              : t("COMMON.USERNAME_TAKEN"),
          });
        } catch (error) {
          console.error("Error checking nickname:", error);
          setNicknameAvailability({
            checking: false,
            available: null,
            message: "",
          });
        }
      }, 500);
    },
    [checkuser, t]
  );

  useEffect(() => {
    return () => {
      if (nicknameCheckTimeoutRef.current) {
        clearTimeout(nicknameCheckTimeoutRef.current);
      }
    };
  }, []);

  const handleSubmit = async (
    values: OrganizerAccountFormValues,
    { resetForm }: FormikHelpers<OrganizerAccountFormValues>
  ) => {
    const formData = new FormData();
    formData.append("company_name", values.first_name ?? "");
    formData.append("organizer_type", values.organizer_type ?? "");
    formData.append("email", values.email ?? "");
    formData.append("password", values.password ?? "");
    formData.append("phone_number", values.phone_number ?? "");
    formData.append("country_code", values.country_code ?? "");
    formData.append("license_number", values.license_number ?? "");
    if (values.nickname) {
      formData.append("nickname", values.nickname);
    }
    formData.append("latitude", values.latitude ?? "");
    formData.append("longitude", values.longitude ?? "");
    formData.append("preferred_language", selectedLanguage);

    formData.append("user_type", "organization");

    if (values.documents) {
      for (let i = 0; i < values.documents.length; i++) {
        formData.append("documents", values.documents[i]);
      }
    }

    try {
      const response = await register(formData).unwrap();
      console.log(response);
      toast.success(t("COMMON.TOAST.REGISTRATION_SUCCESSFUL"));
      resetForm({ values: initialValues });
      navigate("/email-verification", {
        state: { email: values.email, otp_type: "register" },
      });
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
  };

  const googleLoginForOrganizer = useGoogleLogin({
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
          navigate("/complete-details", { state: userData });
          return;
        }

        const finalUserData: PassInfoRequest = {
          ...userData,
          user_type: "organization",
          social_media_provider: "google",
        };

        const response = await passInfo(finalUserData).unwrap();
        const userDataToStore = response.data;
        dispatch(setUser(userDataToStore));
        toast.success(t("COMMON.TOAST.LOGIN_SUCCESSFUL"));
        navigate("/");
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
    const redirectUri = `${import.meta.env.VITE_APP_FRONTEND_URL}${location.pathname
      }`; // Dynamic redirect URI
    const scope = "openid profile email w_member_social";
    const stateData = {
      user_type: "organization",
      page_id: "organizer_account", // Unique identifier for this page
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
          navigate("/complete-details", { state: userData });
          return;
        }

        const finalUserData: PassInfoRequest = {
          social_media_id: userData.linkedin_id,
          first_name: userData.first_name,
          last_name: userData.last_name,
          email: userData.email,
          social_profile_pic_url: userData.picture,
          access_token: data.data.access_token,
          user_type: userType as "volunteer" | "organization",
          social_media_provider: "linkedin",
        };

        const response = await passInfo(finalUserData).unwrap();
        const userDataToStore = response.data;
        dispatch(setUser(userDataToStore));
        toast.success(t("COMMON.TOAST.LOGIN_SUCCESSFUL"));
        navigate("/");
      } else {
        toast.error(t("COMMON.TOAST.LINKEDIN_LOGIN_FAILED"));
      }
    } catch (error) {
      console.error("Error during LinkedIn login:", error);
      toast.error(t("COMMON.TOAST.LINKEDIN_LOGIN_ERROR"));
      navigate("/entities-form");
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

        if (page_id === "organizer_account") {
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
      <div
        dir={selectedLanguage === "en" ? "ltr" : "rtl"}
        className="2xl:py-[70px] laptopmain:py-[50px] laptop:py-[40px] lg:py-[40px] py-[40px] relative"
      >
        {linkedinLoading && (
          <div className="fixed inset-0 flex items-center justify-center z-50">
            <Loader />
          </div>
        )}
        <h2 className="2xl:pb-11 lg:pb-5 pb-5 text-center font-bold xs:text-[22px] xs:leading-[26px] text-[28px] leading-[48px] md:text-[32px] md:leading-[52px] lg:text-[30px] lg:leading-[60px] 2xl:text-[50px] xl:leading-[68.09px] tracking-[0px] text-[#29246D]">
          {t("COMMON.CREATE_ACCOUNT_ORGANIZER")}
        </h2>{" "}
        <Formik
          initialValues={initialValues}
          validationSchema={validationSchema}
          onSubmit={handleSubmit}
          validateOnBlur={false}
        >
          {({ setFieldValue, values, errors, touched }) => (
            <div className="flex justify-center">
              <Form className="w-[90%] 2xl:w-[720px] lg:w-[720px] md:w-[90%] rounded-lg bg-white">
                <div className="flex gap-6 mobilescreen:gap-1 mobilescreen:flex-col selectfiled">
                  <Input
                    name="first_name"
                    type="text"
                    label={t("COMMON.ENTER_FULL_NAME")}
                  />
                  <SelectInput
                    name="organizer_type"
                    label={t("COMMON.ORGANIZER.TYPE")}
                    options={orgTypeOptions}
                    onChange={(selectedOption) =>
                      setFieldValue("organizer_type", String(selectedOption?.value ?? ""))
                    }
                    disabled={orgTypeLoading}
                  />
                </div>
                <div className="flex gap-6 xs:block ">
                  <Input
                    name="email"
                    type="email"
                    label={t("COMMON.ENTER_EMAIL")}
                  />
                  <Input
                    name="password"
                    type="password"
                    label={t("COMMON.ENTER_PASSWORD")}
                  />
                </div>
                <div className="flex gap-2">
                  <div>
                    <CountryCodeSelect
                      name="country_code"
                      className="w-full"
                      onChange={(value: string) =>
                        setFieldValue("country_code", value)
                      }
                    />
                  </div>
                  <div className="w-full">
                    <Input
                      name="phone_number"
                      type="number"
                      label={t("COMMON.ENTER_PHONE_NUMBER")}
                      className="w-full"
                    />
                  </div>
                </div>
                <div className="w-full relative">
                  <Input
                    name="nickname"
                    type="text"
                    label={t("COMMON.NICKNAME")}
                    onChange={(e) => {
                      setFieldValue("nickname", e.target.value);
                      checkNicknameAvailability(e.target.value);
                    }}
                  />
                  {values.nickname && !errors.nickname && (
                    <div className="text-sm -mt-3 mb-4">
                      {nicknameAvailability.checking && (
                        <span className="text-gray-500">
                          {t("COMMON.CHECKING_AVAILABILITY")}...
                        </span>
                      )}
                      {!nicknameAvailability.checking &&
                        nicknameAvailability.available === true && (
                          <span className="text-green-600">
                            ✓ {nicknameAvailability.message}
                          </span>
                        )}
                      {!nicknameAvailability.checking &&
                        nicknameAvailability.available === false && (
                          <span className="text-red-600">
                            ✗ {nicknameAvailability.message}
                          </span>
                        )}
                    </div>
                  )}
                </div>
                <div>
                  <Input
                    name="license_number"
                    type="text"
                    label={t("COMMON.ENTER_LICENSE_NUMBER")}
                  />
                </div>
                {/* <AutocompleteInput
                  name="address"
                  label={t("COMMON.ENTER_ADDRESS")}
                  value={values.address}
                  onChange={(val) => setFieldValue("address", val)}
                  onLatChange={(lat) => setFieldValue("latitude", lat)} // Set latitude
                  onLngChange={(lng) => setFieldValue("longitude", lng)} // Set longitude
                />{" "} */}
                <div className="mb-4">
                  <UploadInput
                    name="documents"
                    label={t("COMMON.UPLOAD_CERTIFICATE")}
                    onChange={(event) => {
                      const files = event.currentTarget.files
                        ? Array.from(event.currentTarget.files)
                        : [];
                      setFieldValue("documents", files);
                    }}
                  />
                </div>
                <div className="mt-5">
                  <div>
                    <CheckBox
                      id="termsAccepted"
                      label={
                        <>
                          {t("COMMON.I_CONFIRM_READ_AGREE")}
                          <br className="hidden extrasmall1:block smallscreen:hidden" />
                          <Link
                            to="/termsofuse"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary-504 hover:underline mx-1"
                          >
                            {t("COMMON.TERMS_OF_USE")}
                          </Link>
                          {t("COMMON.AND")}
                          <Link
                            to="/privacy-policy"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary-504 hover:underline mx-1"
                          >
                            {t("COMMON.PRIVACY_POLICY")}
                          </Link>
                        </>
                      }
                      checked={values.termsAccepted}
                      onChange={(checked: boolean) =>
                        setFieldValue("termsAccepted", checked)
                      }
                    />
                    {errors.termsAccepted && touched.termsAccepted && (
                      <div className="text-red-500 text-sm mt-1">
                        {errors.termsAccepted}
                      </div>
                    )}
                  </div>
                </div>
                <Button
                  className="mx-auto mt-[25px]"
                  variant="primary"
                  size="medium"
                  disabled={isLoading || linkedinLoading || submitLoading} // Disable during LinkedIn processing
                >
                  {t("COMMON.CREATE_ACCOUNT")}
                </Button>
                <div>
                  <p className="font-semibold text-[18px] leading-[24.51px] pt-8 pb-8  text-primary-5 flex items-center w-full before:flex-1 before:border-t before:border-primary-5 before:mr-4 after:flex-1 after:border-t after:border-primary-5 after:ml-4 rtl:gap-[20px]">
                    {t("COMMON.SIGNUPWITH")}
                  </p>
                </div>
                <div className="flex justify-center gap-[15px]">
                  <img
                    src={goggle}
                    alt="Google"
                    onClick={() => googleLoginForOrganizer()}
                    className="cursor-pointer block ltr:block rtl:hidden"
                  />
                  <img
                    src={goggle}
                    alt="Google RTL"
                    onClick={() => googleLoginForOrganizer()}
                    className="cursor-pointer hidden rtl:block"
                  />
                  <img
                    src={linkdin}
                    alt="LinkedIn"
                    onClick={handleLinkedinLogin}
                    className="cursor-pointer block ltr:block rtl:hidden"
                  />
                  <img
                    src={linkdin}
                    alt="LinkedIn RTL"
                    onClick={handleLinkedinLogin}
                    className="cursor-pointer hidden rtl:block"
                  />
                </div>
                <p className="text-center text-primary-5 font-[400] text-[20px]  pt-[32px]">
                  {t("COMMON.ALREADY_HAVE_ACCOUNT")}{" "}
                  <span
                    onClick={() =>
                      navigate("/login", {
                        state: { user_type: "organization" },
                      })
                    }
                    className="font-bold text-[20px] leading-[27.24px] pb-1 tracking-[0px] border-b-2 border-b-primary-504 cursor-pointer text-primary-504"
                  >
                    {t("COMMON.LOGIN")}
                  </span>
                </p>
              </Form>
            </div>
          )}
        </Formik>
      </div>
    </div>
  );
}

export default OrganizerAccount;
