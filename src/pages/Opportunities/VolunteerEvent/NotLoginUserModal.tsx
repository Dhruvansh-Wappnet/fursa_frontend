import { Formik, Form, FormikHelpers } from "formik";
import { Button } from "../../../components/Inputs/Button";
import goggle from "../../../assets/auth/goggle.svg";
import linkdin from "../../../assets/auth/linkdin.svg";
import { Link, useLocation } from "react-router-dom";
import {
  useLazyCheckuserQuery,
  usePassSocialInfoMutation,
  useGetDropdownChoicesQuery,
  useRegisterMutation,
} from "../../../services/authService";
import * as Yup from "yup";
import { toast } from "sonner";
import { useDispatch } from "react-redux";
import { setUser } from "../../../store/authSlice";
import {
  YupEmail,
  YupPhoneNumber,
  YupRequiredString,
  YupStringMaxLength,
  YupStrongPassword,
  YupCivilId,
} from "../../../helpers/Schema";
import {
  IndividualAccountFormValues,
  PassInfoRequest,
} from "../../../lib/Types/authTypes";
import { useTranslation } from "react-i18next";
import { useGoogleLogin } from "@react-oauth/google";
import { handleGoogleLogin } from "../../../helpers/HelperFunctions";
import { useEffect, useState, useCallback, useRef } from "react";
// import Loader from "../../../components/UI/Loader"; // Import Loader component
import ModalInput from "../../../components/Inputs/Modalinput";
// import gogglea from "../../../assets/auth/gogglea.svg";
// import linkdina from "../../../assets/auth/linkdina.svg";
import { useLanguage } from "../../../context/LanguageContext";
import { ChoiceItem } from "../../../lib/Types/commonTypes";
import CountryCodeSelect from "../../../components/Inputs/CountryCodeSelect";
// import YearPickerInput from "../../../components/Inputs/YearPickerInput";
import SelectInput from "../../../components/Inputs/SelectInput";
import BirthDateField from "../../../components/Inputs/BirthDateField";
import CheckBox from "../../../components/Inputs/CheckBox";
import { nationalityOptions } from "../../../data/Constants";

interface NotLoginUserModalProps {
  onClose?: () => void;
  onShowEmailVerification?: (email: string, otp_type: string) => void;
  onShowVolunteerMandateDetails?: (userData: any) => void;
}

function NotLoginUserModal({
  onClose,
  onShowEmailVerification,
  onShowVolunteerMandateDetails,
}: NotLoginUserModalProps) {
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const { selectedLanguage } = useLanguage();
  const [register, { isLoading: registerLoading }] = useRegisterMutation();
  const location = useLocation();
  const userType = location.state?.user_type || "volunteer"; // Default to "volunteer" if not provided
  const [passInfo, { isLoading }] = usePassSocialInfoMutation();
  const [checkuser] = useLazyCheckuserQuery();

  const { data: genderData, isLoading: genderLoading } =
    useGetDropdownChoicesQuery("gender", {
      skip: !selectedLanguage,
    });

  const { data: relationshipData, isLoading: relationshipLoading } =
    useGetDropdownChoicesQuery("emergency_contact_relationship", {
      skip: !selectedLanguage,
    });

  const [isUnder18, setIsUnder18] = useState(false);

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

  const genderOptions =
    genderData?.data?.map((item: ChoiceItem) => ({
      label: selectedLanguage === "ar" ? item.value_ar : item.value_en,
      value: item.id,
    })) || [];

  const relationshipOptions =
    relationshipData?.data?.map((item: ChoiceItem) => ({
      label: selectedLanguage === "ar" ? item.value_ar : item.value_en,
      value: item.id,
    })) || [];

  const initialValues: IndividualAccountFormValues = {
    first_name: "",
    last_name: "",
    email: "",
    password: "",
    phone_number: "",
    country_code: "",
    nickname: "",
    // birth_year: "",
    gender: "",
    civil_id: "",
    nationality: "",
    termsAccepted: false,
    dob: "",
    emergency_contact_name: "",
    emergency_contact_phone: "",
    emergency_contact_country_code: "",
    emergency_contact_civil_id: "",
    emergency_contact_relationship: "",
  };

  const calculateAge = (dob: string) => {
    if (!dob) return null;
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const validationSchema = Yup.object({
    first_name: YupStringMaxLength(100)
      .concat(YupRequiredString)
      .matches(/^[A-Za-z\s]+$/, t("COMMON.ENGLISH_ONLY")),
    last_name: YupStringMaxLength(100)
      .concat(YupRequiredString)
      .matches(/^[A-Za-z\s]+$/, t("COMMON.ENGLISH_ONLY")),
    nickname: YupStringMaxLength(100)
      .concat(YupRequiredString)
      .matches(/^[A-Za-z0-9._]+$/, t("COMMON.ENGLISH_ONLY"))
      .test(
        "nickname-availability",
        t("COMMON.USERNAME_TAKEN"),
        function () {
          return nicknameAvailability.available !== false;
        }
      ),
    gender: Yup.string().concat(YupRequiredString),
    phone_number: YupPhoneNumber,
    country_code: Yup.string().concat(YupRequiredString),
    dob: YupStringMaxLength(10).concat(YupRequiredString),
    civil_id: YupCivilId,
    nationality: Yup.string().concat(YupRequiredString),
    email: YupEmail,
    password: YupStrongPassword,
    termsAccepted: Yup.boolean()
      .required(t("COMMON.REQUIRED.FIELD"))
      .oneOf([true], t("COMMON.TERMS_ACCEPTANCE_REQUIRED")),
    // Conditional validation for emergency contacts (required if under 18)
    emergency_contact_name: Yup.string().when("dob", {
      is: (dob: string) => {
        const age = calculateAge(dob);
        return age !== null && age < 18;
      },
      then: () => YupStringMaxLength(100).concat(YupRequiredString),
      otherwise: () => Yup.string().notRequired(),
    }),
    emergency_contact_country_code: Yup.string().when("dob", {
      is: (dob: string) => {
        const age = calculateAge(dob);
        return age !== null && age < 18;
      },
      then: () => YupRequiredString,
      otherwise: () => Yup.string().notRequired(),
    }),
    emergency_contact_phone: Yup.string().when("dob", {
      is: (dob: string) => {
        const age = calculateAge(dob);
        return age !== null && age < 18;
      },
      then: () => YupPhoneNumber,
      otherwise: () => Yup.string().notRequired(),
    }),
    emergency_contact_civil_id: Yup.string().when("dob", {
      is: (dob: string) => {
        const age = calculateAge(dob);
        return age !== null && age < 18;
      },
      then: () => YupCivilId,
      otherwise: () => Yup.string().notRequired(),
    }),
    emergency_contact_relationship: Yup.string().when("dob", {
      is: (dob: string) => {
        const age = calculateAge(dob);
        return age !== null && age < 18;
      },
      then: () => YupRequiredString,
      otherwise: () => Yup.string().notRequired(),
    }),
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
    values: IndividualAccountFormValues,
    { resetForm }: FormikHelpers<IndividualAccountFormValues>
  ) => {
    try {
      const response = await register({
        ...values,
        gender: values.gender,
        country_code: values.country_code,
        phone_number: values.phone_number,
        civil_id: values.civil_id,
        user_type: "volunteer",
        preferred_language: selectedLanguage,
      }).unwrap();
      console.log(response);
      toast.success(t("COMMON.TOAST.REGISTRATION_SUCCESSFUL"));
      resetForm();
      onClose?.();
      onShowEmailVerification?.(values.email, "register");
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
          onClose?.();

          onShowVolunteerMandateDetails?.(userData);

          return;
        }

        const finalUserData: PassInfoRequest = {
          ...userData,
          user_type: userType,
          social_media_provider: "google",
        };

        const response = await passInfo(finalUserData).unwrap();
        const userDataToStore = response.data;
        dispatch(setUser(userDataToStore));
        toast.success(t("COMMON.TOAST.LOGIN_SUCCESSFUL"));
        onClose?.();
      } catch (err: any) {
        if (err?.data?.errors?.email) {
          toast.error(t("COMMON.TOAST.EMAIL_ALREADY_EXISTS"));
        }
        else if (err?.data?.errors) {
          const errors = err.data.errors;
          Object.keys(errors).forEach((key) => {
            const errorMessage = errors[key][selectedLanguage] || t("COMMON.TOAST.REGISTRATION_FAILED");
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
    // Use the fixed redirect URI for LinkedIn callback
    const redirectUri = `${import.meta.env.VITE_APP_FRONTEND_URL}/linkedin/callback`;

    const scope = "openid profile email w_member_social";
    const stateData = {
      user_type: userType,
      page_id: "login", // Unique identifier for this page
      random: Math.random().toString(36).substring(7),
      redirect_uri: redirectUri, // Include redirect_uri in state
      original_path: location.pathname // Store the original path to return to after login
    };
    const state = btoa(JSON.stringify(stateData));

    const linkedinAuthUrl = `https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=${clientId}&redirect_uri=${encodeURIComponent(
      redirectUri
    )}&scope=${encodeURIComponent(scope)}&state=${state}`;

    window.location.href = linkedinAuthUrl;
  };

  return (
    <div className="relative">
      <Formik
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
      >
        {({ setFieldValue, values, errors, touched }) => {
          // Watch DOB changes and update isUnder18 state
          useEffect(() => {
            if (values.dob) {
              const age = calculateAge(values.dob);
              setIsUnder18(age !== null && age < 18);
            } else {
              setIsUnder18(false);
            }
          }, [values.dob]);

          return (
            <div className="mx-auto mobilescreen:w-full">
              <div className="mobilescreen:w-full mx-auto filtermodal">
                {" "}
                <Form>
                  <div className="grid grid-cols-2  mobilescreen:gap-[0] mobilescreen:grid-cols-1 gap-[100px]">
                    <div className="">
                      {" "}
                      <p className="text-secondary-100 2xl:text-[25px] lg:text-lg md:text-lg xss:text-sm font-semibold 2xl:pb-5 laptopmain:pb-2 pb-2">
                        {t("COMMON.FIRSTNAME")}
                      </p>
                      <ModalInput
                        name="first_name"
                        type="text"
                        placeholder={t("COMMON.FIRSTNAME")}
                        autoComplete="off"
                      />
                    </div>
                    <div>
                      {" "}
                      <p className="text-secondary-100 2xl:text-[25px] lg:text-lg md:text-lg xss:text-sm font-semibold 2xl:pb-5 laptopmain:pb-2 pb-2">
                        {t("COMMON.LASTNAME")}
                      </p>
                      <ModalInput
                        name="last_name"
                        type="text"
                        placeholder={t("COMMON.LASTNAME")}
                        autoComplete="off"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-[100px] mobilescreen:gap-[0px] mobilescreen:grid-cols-1">
                    <div className="">
                      {" "}
                      <p className="text-secondary-100 2xl:text-[25px] lg:text-lg md:text-lg xss:text-sm font-semibold 2xl:pb-5 laptopmain:pb-2 pb-2">
                        {t("COMMON.EMAIL")}
                      </p>
                      <ModalInput
                        name="email"
                        type="text"
                        placeholder={t("COMMON.EMAIL")}
                      />
                    </div>
                    <div className="">
                      {" "}
                      <p className="text-secondary-100 2xl:text-[25px] lg:text-lg md:text-lg xss:text-sm font-semibold 2xl:pb-5 laptopmain:pb-2 pb-2">
                        {t("COMMON.PASSWORD")}
                      </p>
                      <ModalInput
                        name="password"
                        type="password"
                        placeholder={t("COMMON.PASSWORD")}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2  mobilescreen:gap-[0px] mobilescreen:grid-cols-1  gap-[100px]">
                    <div>
                      {" "}
                      <p className="text-secondary-100 2xl:text-[25px] lg:text-lg md:text-lg xss:text-sm font-semibold 2xl:pb-5 laptopmain:pb-2 pb-2">
                        {t("COMMON.PHONENUMBER")}
                      </p>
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
                        <ModalInput
                          name="phone_number"
                          type="number"
                          placeholder={t("COMMON.PHONENUMBER")}
                        />
                      </div>
                    </div>
                    <div className="relative">
                      {" "}
                      <p className="text-secondary-100 2xl:text-[25px] lg:text-lg md:text-lg xss:text-sm font-semibold 2xl:pb-5 laptopmain:pb-2 pb-2">
                        {t("COMMON.NICKNAME")}
                      </p>
                      <ModalInput
                        name="nickname"
                        type="text"
                        placeholder={t("COMMON.NICKNAME")}
                        autoComplete="off"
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
                  </div>
                  <div className="grid grid-cols-2  mobilescreen:gap-[0px] mobilescreen:grid-cols-1  gap-[100px]">
                    <div className="">
                      {" "}
                      <p className="text-secondary-100 2xl:text-[25px] lg:text-lg md:text-lg xss:text-sm font-semibold 2xl:pb-5 laptopmain:pb-2 pb-2">
                        {t("COMMON.DATE_OF_BIRTH")}
                      </p>
                      {/* <YearPickerInput
                      name="birth_year"
                      label={t("COMMON.BIRTH_YEAR")}
                      rmdpClassname="placeholder-primary-5"
                      maxDate={new Date()}
                    /> */}
                      <BirthDateField
                        name="dob"
                        label={t("COMMON.DATE_OF_BIRTH")}
                        maxDate={new Date()}
                      />
                    </div>
                    <div>
                      {" "}
                      <p className="text-secondary-100 2xl:text-[25px] lg:text-lg md:text-lg xss:text-sm font-semibold 2xl:pb-5 laptopmain:pb-2 pb-2">
                        {t("COMMON.GENDER")}
                      </p>
                      <SelectInput
                        name="gender"
                        label={t("COMMON.GENDERPLACEHOLDER")}
                        options={genderOptions}
                        onChange={(selectedOption) =>
                          setFieldValue("gender", selectedOption?.value || "")
                        }
                        disabled={genderLoading}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2  mobilescreen:gap-[0px] mobilescreen:grid-cols-1  gap-[100px]">
                    <div className="">
                      <p className="text-secondary-100 2xl:text-[25px] lg:text-lg md:text-lg xss:text-sm font-semibold 2xl:pb-5 laptopmain:pb-2 pb-2">
                        {t("COMMON.CIVIL_ID")}
                      </p>
                      <ModalInput
                        name="civil_id"
                        type="text"
                        placeholder={t("COMMON.CIVIL_ID")}
                        maxLength={12}
                      />
                    </div>
                    <div className="">
                      <p className="text-secondary-100 2xl:text-[25px] lg:text-lg md:text-lg xss:text-sm font-semibold 2xl:pb-5 laptopmain:pb-2 pb-2">
                        {t("COMMON.NATIONALITY")}
                      </p>
                      <SelectInput
                        name="nationality"
                        label={t("COMMON.NATIONALITY")}
                        options={nationalityOptions.map((item) => ({
                          label: selectedLanguage === "ar" ? item.name_ar : item.name_en,
                          value: item.value,
                        }))}
                        onChange={(selectedOption) =>
                          setFieldValue("nationality", selectedOption?.value || "")
                        }
                      />
                    </div>
                  </div>

                  {/* Emergency Contact Fields - Only shown if user is under 18 */}
                  {isUnder18 && (
                    <>
                      <div className="mt-6 mb-4">
                        <h3 className="text-lg font-semibold text-secondary-100">
                          {t("COMMON.EMERGENCY_CONTACT_DETAILS")}
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">
                          {t("COMMON.EMERGENCY_CONTACT_REQUIRED_UNDER_18")}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 mobilescreen:grid-cols-1 mobilescreen:gap-[0px] gap-[100px]">
                        <div>
                          <p className="text-secondary-100 2xl:text-[25px] lg:text-lg md:text-lg xss:text-sm font-semibold 2xl:pb-5 laptopmain:pb-2 pb-2">
                            {t("COMMON.EMERGENCY_CONTACT_NAME")}
                          </p>
                          <ModalInput
                            name="emergency_contact_name"
                            type="text"
                            placeholder={t("COMMON.EMERGENCY_CONTACT_NAME")}
                          />
                        </div>

                        <div>
                          <p className="text-secondary-100 2xl:text-[25px] lg:text-lg md:text-lg xss:text-sm font-semibold 2xl:pb-5 laptopmain:pb-2 pb-2">
                            {t("COMMON.EMERGENCY_CONTACT_RELATIONSHIP")}
                          </p>
                          <SelectInput
                            name="emergency_contact_relationship"
                            label={t("COMMON.EMERGENCY_CONTACT_RELATIONSHIP")}
                            options={relationshipOptions}
                            onChange={(selectedOption) =>
                              setFieldValue("emergency_contact_relationship", selectedOption?.value || "")
                            }
                            disabled={relationshipLoading}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 mobilescreen:grid-cols-1 mobilescreen:gap-[0px] gap-[100px]">
                        <div>
                          <p className="text-secondary-100 2xl:text-[25px] lg:text-lg md:text-lg xss:text-sm font-semibold 2xl:pb-5 laptopmain:pb-2 pb-2">
                            {t("COMMON.EMERGENCY_CONTACT_PHONE")}
                          </p>
                          <div className="flex gap-2">
                            <div>
                              <CountryCodeSelect
                                name="emergency_contact_country_code"
                                className="w-full"
                                onChange={(value: string) =>
                                  setFieldValue("emergency_contact_country_code", value)
                                }
                              />
                            </div>
                            <ModalInput
                              name="emergency_contact_phone"
                              type="number"
                              placeholder={t("COMMON.EMERGENCY_CONTACT_PHONE")}
                            />
                          </div>
                        </div>

                        <div>
                          <p className="text-secondary-100 2xl:text-[25px] lg:text-lg md:text-lg xss:text-sm font-semibold 2xl:pb-5 laptopmain:pb-2 pb-2">
                            {t("COMMON.EMERGENCY_CONTACT_CIVIL_ID")}
                          </p>
                          <ModalInput
                            name="emergency_contact_civil_id"
                            type="text"
                            placeholder={t("COMMON.EMERGENCY_CONTACT_CIVIL_ID")}
                            maxLength={12}
                          />
                        </div>
                      </div>
                    </>
                  )}

                  <div className="mt-1">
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

                  <div className="flex xss:flex-col-reverse justify-center gap-5 pt-10">
                    <Button
                      className="xss:!w-full"
                      variant="primary"
                      size="medium"
                      type="submit"
                      disabled={isLoading || registerLoading || genderLoading || relationshipLoading}
                    >
                      {t("COMMON.REGISTER")}
                    </Button>
                    <Button
                      className="xss:!w-full"
                      variant="secondary"
                      size="medium"
                      type="button"
                      onClick={onClose}
                      disabled={isLoading || registerLoading || genderLoading || relationshipLoading}
                    >
                      {t("COMMON.CANCEL")}
                    </Button>
                  </div>
                </Form>
              </div>
              <div>
                <p className="font-semibold text-[18px] xss:text-base leading-[24.51px] pt-8 pb-4 text-primary-5 flex items-center w-full before:flex-1 before:border-t before:border-primary-5 before:mr-4 after:flex-1 after:border-t after:border-primary-5 after:ml-4 rtl:gap-[20px]">
                  {t("COMMON.OR.BY")}
                </p>
              </div>
              <div className="flex justify-center gap-[15px]">
                <img
                  src={goggle}
                  alt="Google english"
                  onClick={() => googleLogin()}
                  className="cursor-pointer"
                />

                <img
                  src={linkdin}
                  alt="LinkedIn english"
                  onClick={handleLinkedinLogin}
                  className="cursor-pointer"
                />
              </div>
            </div>
          );
        }}
      </Formik>
    </div>
  );
}

export default NotLoginUserModal;
