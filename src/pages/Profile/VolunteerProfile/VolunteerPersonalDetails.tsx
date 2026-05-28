import { useEffect } from "react";
import { Formik, Form, FormikHelpers, FieldArray, Field } from "formik";
import Input from "../../../components/Inputs/Input";
import { useTranslation } from "react-i18next";
import { Button } from "../../../components/Inputs/Button";
import * as Yup from "yup";
import { toast } from "sonner";
import {
  IndividualAccountFormSocialInfoValues,
  VolunteerProfile,
} from "../../../lib/Types/authTypes";
import { useNavigate } from "react-router-dom";
import {
  useGetVolunteerProfileQuery,
  useUpdateVolunteerProfileMutation,
} from "../../../services/authService";
import Toggle from "../../../components/Inputs/Toggle";
import i18n from "../../../utils/i18n";
import { FaPlus } from "react-icons/fa";
import { socialMediaOptions } from "../../../data/Constants";
import { useSelector } from "react-redux";
import { RootState } from "../../../store/store";
import Loader from "../../../components/UI/Loader";
import { useLanguage } from "../../../context/LanguageContext";
import SelectInput from "../../../components/Inputs/SelectInput";
import { InterestTagsInput } from "../../../components/Inputs/InterestTagsInput";

const VolunteerPersonalDetails = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [passInfo, { isLoading: submitLoading }] =
    useUpdateVolunteerProfileMutation();
  const { user } = useSelector((state: RootState) => state.auth);
  const authToken = user?.auth_token;
  const { selectedLanguage } = useLanguage(); // Add for bilingual support

  const { data, isLoading } = useGetVolunteerProfileQuery(undefined, {
    skip: !authToken,
    refetchOnMountOrArgChange: true,
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const initialValues: IndividualAccountFormSocialInfoValues = {
    nickname: data?.data?.nickname ?? "",
    occupation: data?.data?.occupation ?? "",
    experience_field: data?.data?.experience ?? "",
    _interests:
      data?.data?.interests?.map(
        (interest: { id: string; name_en: string }) => interest.name_en
      ) ?? [],
    health_concerns: data?.data?.health_concerns ?? "",
    is_public: data?.data?.is_public ?? true,
    socialMedia:
      data?.data?.socialMedia.length > 0
        ? data?.data?.socialMedia
        : [{ platform: "", link: "" }],
  };

  const validationSchema = Yup.object({
    socialMedia: Yup.array()
      .of(
        Yup.object()
          .shape({
            platform: Yup.string(),
            link: Yup.string().test(
              "url-format",
              i18n.t("COMMON.INVALID.URL"),
              function (value) {
                if (!value) return true;
                return Yup.string().url().isValidSync(value);
              }
            ),
          })
          .test(
            "platform-link-dependency",
            "Platform and link must both be filled or both be empty",
            function (value) {
              const { platform, link } = value;
              if (!platform && !link) return true;
              if (!platform && link) {
                return this.createError({
                  path: `${this.path}.platform`,
                  message: i18n.t("COMMON.SOCIAL_MEDIA.PLATFORM_REQUIRED"),
                });
              }
              if (platform && !link) {
                return this.createError({
                  path: `${this.path}.link`,
                  message: i18n.t("COMMON.REQUIRED.FIELD"),
                });
              }
              const url = link && link.toLowerCase();
              switch (platform) {
                case "facebook":
                  if (url && !url.includes("facebook.com")) {
                    return this.createError({
                      path: `${this.path}.link`,
                      message: i18n.t("COMMON.INVALID.URL_FORMAT"),
                    });
                  }
                  break;
                case "twitter":
                  if (
                    url &&
                    !url.includes("twitter.com") &&
                    !url.includes("x.com")
                  ) {
                    return this.createError({
                      path: `${this.path}.link`,
                      message: i18n.t("COMMON.INVALID.URL_FORMAT"),
                    });
                  }
                  break;
                case "whatsapp":
                  if (url && !url.includes("whatsapp.com")) {
                    return this.createError({
                      path: `${this.path}.link`,
                      message: i18n.t("COMMON.INVALID.URL_FORMAT"),
                    });
                  }
                  break;
                case "linkedin":
                  if (url && !url.includes("linkedin.com")) {
                    return this.createError({
                      path: `${this.path}.link`,
                      message: i18n.t("COMMON.INVALID.URL_FORMAT"),
                    });
                  }
                  break;
                case "instagram":
                  if (url && !url.includes("instagram.com")) {
                    return this.createError({
                      path: `${this.path}.link`,
                      message: i18n.t("COMMON.INVALID.URL_FORMAT"),
                    });
                  }
                  break;
                default:
                  return true;
              }
              return true;
            }
          )
      )
      .test(
        "all-social-media-valid",
        i18n.t("COMMON.SOCIAL_MEDIA.ATLEAST_ONE"),
        function (value) {
          if (!value || value.length === 0) return true;
          const validFields = value.filter(
            (sm) =>
              (!sm.platform && !sm.link) ||
              (sm.platform &&
                sm.link &&
                Yup.string().url().isValidSync(sm.link) &&
                isValidUrlForPlatform(sm.platform, sm.link))
          );
          return validFields.length === value.length;
        }
      ),
  });

  const handleSubmit = async (
    values: IndividualAccountFormSocialInfoValues,
    { resetForm }: FormikHelpers<IndividualAccountFormSocialInfoValues>
  ) => {
    const socialMediaMap = new Map<string, string>();
    values.socialMedia?.forEach((sm) => {
      if (sm.platform && (sm.link || sm.link === "")) {
        socialMediaMap.set(sm.platform, sm.link);
      }
    });

    const socialMediaFields: Partial<VolunteerProfile> = {};
    socialMediaOptions.forEach((option) => {
      const link = socialMediaMap.get(option.value) ?? "";
      switch (option.value) {
        case "facebook":
          socialMediaFields.facebook_link = link;
          break;
        case "twitter":
          socialMediaFields.twitter_link = link;
          break;
        case "whatsapp":
          socialMediaFields.whatsapp_link = link;
          break;
        case "linkedin":
          socialMediaFields.linkedin_link = link;
          break;
        case "instagram":
          socialMediaFields.instagram_link = link;
          break;
        default:
          break;
      }
    });

    try {
      const finalUserData: Partial<VolunteerProfile> = {
        nickname: values.nickname,
        occupation: values.occupation,
        experience: values.experience_field,
        health_concerns: values.health_concerns,
        _interests: values._interests,
        is_public: values.is_public,
        ...socialMediaFields,
      };

      const response = await passInfo(finalUserData).unwrap(); // Use unwrap for RTK Query
      console.log(response);
      toast.success(t("COMMON.TOAST.PROFILE_UPDATED_SUCCESSFULLY")); // Translation for success
      resetForm();
      navigate("/");
    } catch (err) {
      console.error("Registration failed:", err);
      toast.error(t("COMMON.TOAST.PROFILE_UPDATE_FAILED")); // Translation for failure
    }
  };

  const isValidUrlForPlatform = (platform: string, link: string) => {
    if (!platform || !link) return false;
    const url = link.toLowerCase();
    switch (platform) {
      case "facebook":
        return url.includes("facebook.com");
      case "twitter":
        return url.includes("twitter.com") || url.includes("x.com");
      case "whatsapp":
        return url.includes("whatsapp.com");
      case "linkedin":
        return url.includes("linkedin.com");
      case "instagram":
        return url.includes("instagram.com");
      default:
        return false;
    }
  };

  // if (!authToken) {
  //   return <div>Please login to view this page</div>;
  // }

  if (isLoading) return <Loader />;

  return (
    <div className="border-t border-[#000]">
      <div className="2xl:w-[75%] laptopmain:w-[83%] laptop:w-[78%] laptopitm:w-[85%] lg:w-[90%]  md:w-[85%]  w-[90%] mx-auto 2xl:py-[70px] laptopmain:py-[50px] laptop:py-[40px] lg:py-[40px] py-[40px]">
        <h2 className="text-center font-bold 2xl:text-[50px] lg:text-[32px] text-[24px] text-primary-5">
          {t("COMMON.PERSONAL_DETAILS")}
        </h2>
        <Formik
          initialValues={initialValues}
          validationSchema={validationSchema}
          onSubmit={handleSubmit}
          enableReinitialize
          validateOnBlur
          validateOnChange
          validateOnMount={false}
        >
          {({
            values,
            setFieldValue,
            setFieldTouched,
            isValid,
            errors,
            touched,
            dirty,
          }) => {
            const isSocialMediaTouched =
              Array.isArray(touched.socialMedia) &&
              touched.socialMedia.some(
                (field) => field?.platform || field?.link
              );

            return (
              <div className="flex justify-center">
                <div className="w-[90%] 2xl:w-[1200px] lg:w-[900px] md:w-[90%] 2xl:pt-12 lg:pt-6 pt-5">
                  <Form>
                    <div className="flex mobilescreen:flex-col gap-4 mobilescreen:gap-0">
                      <Input
                        name="nickname"
                        type="text"
                        label={t("COMMON.NICKNAMEPLACEHOLDER")}
                      />
                      <Input
                        name="occupation"
                        type="text"
                        label={t("COMMON.ENTER.OCCIPATION")}
                      />
                    </div>
                    <div className="flex mobilescreen:flex-col gap-4 mobilescreen:gap-0">
                      <Input
                        name="experience_field"
                        type="text"
                        label={t("COMMON.EXPERIENCE.FIELD")}
                      />
                    </div>
                    <div className="flex mobilescreen:flex-col gap-4 mobilescreen:gap-0">
                      <InterestTagsInput
                        name="_interests"
                        label={t("COMMON.ENTER.INTEREST")}
                        setFieldValue={setFieldValue}
                        setFieldTouched={setFieldTouched}
                        values={values._interests}
                        errors={errors._interests}
                        touched={touched._interests}
                      />
                    </div>
                    <div className="flex mobilescreen:flex-col gap-4 mobilescreen:gap-0">
                      <Input
                        name="health_concerns"
                        type="text"
                        label={t("COMMON.HEALTH.CONCERNS")}
                      />
                    </div>

                    <FieldArray name="socialMedia">
                      {({ push, remove }) => (
                        <>
                          {values.socialMedia &&
                            values.socialMedia.map((_, index) => (
                              <div
                                key={`social-media-${index}`}
                                className={`flex mobilescreen:flex-col gap-4 mobilescreen:gap-[0px] selectfiled items-center ${
                                  errors.socialMedia &&
                                  typeof errors.socialMedia !== "string" &&
                                  ((errors.socialMedia as any)[index]
                                    ?.platform ||
                                    (errors.socialMedia as any)[index]?.link)
                                    ? "mb-1"
                                    : ""
                                }`}
                              >
                                <div className="w-full relative">
                                  <SelectInput
                                    name={`socialMedia[${index}].platform`}
                                    label={t("COMMON.SOCIAL.MEDIA")}
                                    isClearable={true}
                                    options={socialMediaOptions
                                      .filter(
                                        (option) =>
                                          !(values.socialMedia ?? []).some(
                                            (sm, i) =>
                                              i !== index &&
                                              sm.platform === option.value
                                          )
                                      )
                                      .map((option) => ({
                                        label:
                                          selectedLanguage === "ar"
                                            ? option.name_ar
                                            : option.name_en,
                                        value: option.value,
                                      }))}
                                    onChange={(selectedOption) => {
                                      const newPlatform =
                                        selectedOption?.value || "";
                                      setFieldValue(
                                        `socialMedia[${index}].platform`,
                                        newPlatform
                                      );
                                      setFieldTouched(
                                        `socialMedia[${index}].platform`,
                                        true
                                      );

                                      if (!newPlatform) {
                                        if (
                                          values.socialMedia &&
                                          values.socialMedia.length > 1
                                        ) {
                                          remove(index);
                                        } else {
                                          setFieldValue(
                                            `socialMedia[${index}]`,
                                            {
                                              platform: "",
                                              link: "",
                                            }
                                          );
                                        }
                                      }
                                    }}
                                  />
                                  {touched.socialMedia &&
                                    typeof touched.socialMedia !== "boolean" &&
                                    (touched.socialMedia as any)[index]
                                      ?.platform &&
                                    errors.socialMedia &&
                                    typeof errors.socialMedia !== "string" &&
                                    (errors.socialMedia as any)[index]
                                      ?.platform && (
                                      <div className="text-red-500 text-sm absolute -bottom-5 left-0">
                                        {
                                          (errors.socialMedia as any)[index]
                                            ?.platform
                                        }
                                      </div>
                                    )}
                                </div>

                                <div className="w-full relative">
                                  <Input
                                    name={`socialMedia[${index}].link`}
                                    type="text"
                                    label={t("COMMON.ENTER.LINK")}
                                    hideError={true}
                                    onChange={(e) => {
                                      const newLink = e.target.value;
                                      setFieldValue(
                                        `socialMedia[${index}].link`,
                                        newLink
                                      );
                                      setFieldTouched(
                                        `socialMedia[${index}].link`,
                                        true
                                      );
                                    }}
                                    onBlur={() => {
                                      setFieldTouched(
                                        `socialMedia[${index}].link`,
                                        true
                                      );
                                    }}
                                    className="h-[48px]"
                                  />
                                  {touched.socialMedia &&
                                    typeof touched.socialMedia !== "boolean" &&
                                    (touched.socialMedia as any)[index]?.link &&
                                    errors.socialMedia &&
                                    typeof errors.socialMedia !== "string" &&
                                    (errors.socialMedia as any)[index]
                                      ?.link && (
                                      <div className="text-red-500 text-sm absolute -bottom-1 left-1">
                                        {
                                          (errors.socialMedia as any)[index]
                                            ?.link
                                        }
                                      </div>
                                    )}
                                </div>
                              </div>
                            ))}
                          {values.socialMedia &&
                            values.socialMedia.length <
                              socialMediaOptions.length && (
                              <div className="">
                                <button
                                  type="button"
                                  onClick={() =>
                                    push({ platform: "", link: "" })
                                  }
                                  className="flex items-center gap-2 text-blue-500 hover:text-blue-700"
                                >
                                  <FaPlus className="text-[#29246d]" />
                                </button>
                              </div>
                            )}
                          {isSocialMediaTouched &&
                            typeof errors.socialMedia === "string" && (
                              <div className="text-red-500 text-sm mt-2">
                                {errors.socialMedia}
                              </div>
                            )}
                        </>
                      )}
                    </FieldArray>
                    <div className="w-[30%] md:w-[25%] mobilescreen:w-[100%] pt-4">
                      <Field name="is_public">
                        {({ field }: { field: any }) => (
                          <Toggle
                            label={t("COMMON.ACCOUNT.PRIVATE")}
                            checked={!field.value}
                            onChange={() =>
                              setFieldValue("is_public", !field.value)
                            }
                          />
                        )}
                      </Field>
                    </div>

                    <div className="pt-8">
                      <Button
                        className="mx-auto"
                        variant="primary"
                        size="medium"
                        type="submit"
                        disabled={!isValid || !dirty || submitLoading}
                      >
                        <span>{t("COMMON.SUBMIT")}</span>
                      </Button>
                    </div>
                  </Form>
                </div>
              </div>
            );
          }}
        </Formik>
      </div>
    </div>
  );
};

export default VolunteerPersonalDetails;
