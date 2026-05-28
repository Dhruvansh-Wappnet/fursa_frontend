import { Formik, Form, FormikHelpers } from "formik";
import Input from "../../../components/Inputs/Input";
import { useTranslation } from "react-i18next";
import { Button } from "../../../components/Inputs/Button";
import UploadInput from "../../../components/Inputs/UploadInput";
import {
  // YupFileSize,
  YupPhoneNumber,
  YupRequiredString,
  YupStringMaxLength,
} from "../../../helpers/Schema";
import * as Yup from "yup";
import { toast } from "sonner";
import {
  OrganizerAccountFormSocialInfoValues,
  PassInfoRequest,
} from "../../../lib/Types/authTypes";
import { useLocation, useNavigate, Link } from "react-router-dom";
import {
  useGetDropdownChoicesQuery,
  usePassSocialInfoMutation,
  useLazyCheckuserQuery,
} from "../../../services/authService";
import { useEffect, useState, useCallback, useRef } from "react";
import { setUser } from "../../../store/authSlice";
import { useDispatch } from "react-redux";
import { useLanguage } from "../../../context/LanguageContext"; // Import useLanguage hook
import CheckBox from "../../../components/Inputs/CheckBox";
import SelectInput from "../../../components/Inputs/SelectInput";
import { ChoiceItem } from "../../../lib/Types/commonTypes";
// import AutocompleteInput from "../../../components/Inputs/AutocompleteInput";
import CountryCodeSelect from "../../../components/Inputs/CountryCodeSelect";

const ComplateDetails = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const userData: OrganizerAccountFormSocialInfoValues = location.state;
  const [passInfo, { isLoading }] = usePassSocialInfoMutation();
  const dispatch = useDispatch();
  const { selectedLanguage } = useLanguage(); // Get the selected language
  const [checkuser] = useLazyCheckuserQuery();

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

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const { data: orgTypeData, isLoading: orgTypeLoading } = useGetDropdownChoicesQuery("org_type", {
    skip: !selectedLanguage,
  });


  // Transform API responses into options for SelectInput
  const orgTypeOptions =
    orgTypeData?.data?.map((item: ChoiceItem) => ({
      label: selectedLanguage === "ar" ? item.value_ar : item.value_en,
      value: String(item.id), // Use id as string
      rawValue: item.value_en,
    })) || [];
  const initialValues: OrganizerAccountFormSocialInfoValues = {
    organizer_type: "", // Empty by default to enforce selection
    phone_number: "",
    country_code: "",
    documents: [],
    license_number: "",
    company_name: "",
    nickname: "",
    // address : "",
    latitude: "",
    longitude: "",
    termsAccepted: false,
  };

  const validationSchema = Yup.object({
    organizer_type: Yup.string().concat(YupRequiredString), // Updated for clarity
    // Make license_number optional
    license_number: Yup.string().max(100, t("COMMON.MUST.BE.ATMOST") + 100 + t("COMMON.CHARACTERS")).when("organizer_type", (organizer_type: any, schema: any) => {
      const selected = orgTypeOptions.find((o: any) => String(o.value) === String(organizer_type));
      const isPublic = selected?.rawValue === "Public";
      return isPublic ? schema.notRequired() : schema.required(t("COMMON.REQUIRED.FIELD"));
    }),
    company_name: YupStringMaxLength(100).concat(YupRequiredString),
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
    // address: YupRequiredString
    // .test("has-coordinates", t("COMMON.INVALID_ADDRESS"), function (value) {
    //   const { latitude, longitude } = this.parent; // Assuming lat/lng are in the same form
    //   return !!value && latitude !== undefined || longitude !== undefined;
    // }),
    // Make documents (uploaded license) optional: allow empty or validate file sizes when present
    documents: Yup.array().test("fileSizeAndRequired", t("COMMON.FILE.TOO_LARGE"), function (files) {
      const organizer_type = this.parent?.organizer_type;
      const selected = orgTypeOptions.find((o: any) => String(o.value) === String(organizer_type));
      const isPublic = selected?.rawValue === "Public";

      if (isPublic) {
        if (!files || files.length === 0) return true;
        return files.every((file: any) => file instanceof File && file.size <= 2 * 1024 * 1024);
      }

      if (!files || files.length === 0) return this.createError({ message: t("COMMON.REQUIRED.FIELD") || t("COMMON.FILE.TOO_LARGE") });
      const allOk = files.every((file: any) => file instanceof File && file.size <= 2 * 1024 * 1024);
      return allOk;
    }),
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
    values: OrganizerAccountFormSocialInfoValues,
    { resetForm }: FormikHelpers<OrganizerAccountFormSocialInfoValues>
  ) => {
    const formData = new FormData();


    formData.append("phone_number", values.phone_number ?? "");
    formData.append("country_code", values.country_code ?? "");
    formData.append("organizer_type", values.organizer_type ?? "");
    formData.append("license_number", values.license_number ?? "");
    formData.append("company_name", values.company_name ?? "");
    if (values.nickname) {
      formData.append("nickname", values.nickname);
    }
    formData.append("user_type", "organization");
    formData.append("latitude", values.latitude ?? "");
    formData.append("longitude", values.longitude ?? "");
    formData.append("preferred_language", selectedLanguage);

    // Append social media data from userData
    if (userData) {
      formData.append("email", userData.email ?? "");
      formData.append("first_name", userData.first_name ?? "");
      formData.append(
        "social_media_provider",
        userData.social_media_provider ?? ""
      );
      formData.append("social_media_id", userData.social_media_id ?? "");
      formData.append(
        "social_profile_pic_url",
        userData.social_profile_pic_url ?? ""
      );
    }

    // Append multiple documents
    if (values.documents) {
      for (let i = 0; i < values.documents.length; i++) {
        formData.append("documents", values.documents[i]);
      }
    }

    try {
      const response = await passInfo(
        formData as unknown as PassInfoRequest
      ).unwrap();
      const userDataToStore = response.data;
      dispatch(setUser(userDataToStore));
      toast.success(t("COMMON.TOAST.PROFILE_COMPLETION")); // Translation for success
      resetForm();
      navigate("/");
    } catch (err: any) {
      if (err?.data?.errors?.email) {
        toast.error(t("COMMON.TOAST.EMAIL_ALREADY_EXISTS"));
      } else if (err?.data?.errors) {
        const errors = err.data.errors;
        Object.keys(errors).forEach((key) => {
          const errorMessage =
            errors[key][selectedLanguage] ||
            t("COMMON.TOAST.PROFILE_COMPLETION_FAILED");
          toast.error(errorMessage);
        });
      } else {
        toast.error(t("COMMON.TOAST.PROFILE_COMPLETION_FAILED"));
      }
    }
  };

  return (
    <div className=" border-t border-[#000]">
      <div className="2xl:py-[70px] laptopmain:py-[50px] laptop:py-[40px] lg:py-[40px] py-[40px]">
        <h2 className="2xl:pb-11 lg:pb-5 pb-5 text-center font-bold xs:text-[22px] xs:leading-[26px] text-[28px] leading-[48px] md:text-[32px] md:leading-[52px] lg:text-[30px] lg:leading-[60px] 2xl:text-[50px] xl:leading-[68.09px] tracking-[0px] text-[#29246D]">
          {t("COMMON.COMPLETEYOURDETAILS")}
        </h2>
        <Formik
          initialValues={initialValues}
          validationSchema={validationSchema}
          onSubmit={(values, formikHelpers) => {
            handleSubmit(values, formikHelpers);
          }}
        >
          {({ setFieldValue, values, errors, touched }) => (
            <div className="flex justify-center">
              <div className="w-[90%] 2xl:w-[720px] lg:w-[720px] md:w-[90%] rounded-lg bg-white">
                <Form>
                  <div className="grid grid-cols-2 mobilescreen:grid-cols-1 mobilescreen:gap-0  gap-6 xs:block selectfiled">
                    <SelectInput
                      name="organizer_type"
                      label={t("COMMON.ORGANIZER.TYPE")}
                      options={orgTypeOptions}
                      onChange={(selectedOption) =>
                        setFieldValue("organizer_type", String(selectedOption?.value ?? ""))
                      }
                      disabled={orgTypeLoading}
                    />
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
                  </div>
                  <div className="flex gap-6 xs:block xs:gap-y-6">
                    <Input
                      name="company_name"
                      type="text"
                      label={t("COMMON.ENTER_FULL_NAME")}
                    />
                  </div>
                  <div className="flex gap-6 xs:block xs:gap-y-6">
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
                  </div>
                  <div className="flex gap-6 xs:block xs:gap-y-6">
                    <Input
                      name="license_number"
                      type="text"
                      label={t("COMMON.ENTER_LICENSE_NUMBER")}
                    />
                  </div>
                  {/* <AutocompleteInput
                    name="address"
                    label={t("COMMON.ENTER_ADDRESS")}
                    value={values.address ?? ""}
                    onChange={(val) => setFieldValue("address", val)}
                    onLatChange={(lat) => setFieldValue("latitude", lat)} // Set latitude
                    onLngChange={(lng) => setFieldValue("longitude", lng)} // Set longitude
                  />                   */}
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

                  <div className="mt-1">
                    <CheckBox
                      id="termsAccepted"
                      label={
                        <>
                          {t("COMMON.I_CONFIRM_READ_AGREE")}
                          <br className="hidden extrasmall1:block smallscreen:hidden" />
                          <Link to="/termsofuse" target="_blank" rel="noopener noreferrer" className="text-primary-504 hover:underline mx-1">
                            {t("COMMON.TERMS_OF_USE")}
                          </Link>
                          {t("COMMON.AND")}
                          <Link to="/privacy-policy" target="_blank" rel="noopener noreferrer" className="text-primary-504 hover:underline mx-1">
                            {t("COMMON.PRIVACY_POLICY")}
                          </Link>
                        </>
                      }
                      checked={values.termsAccepted}
                      onChange={(checked: boolean) => setFieldValue("termsAccepted", checked)}
                    />
                    {errors.termsAccepted && touched.termsAccepted && (
                      <div className="text-red-500 text-sm mt-1">{errors.termsAccepted}</div>
                    )}
                  </div>

                  <Button
                    className="mx-auto mt-[25px]"
                    variant="primary"
                    size="medium"
                    type="submit" // Explicitly set type to submit
                    disabled={isLoading}
                  >
                    {/* Debug loading state */}
                    {t("COMMON.SUBMIT")}
                  </Button>
                </Form>
              </div>
            </div>
          )}
        </Formik>
      </div>
    </div>
  );
};

export default ComplateDetails;
