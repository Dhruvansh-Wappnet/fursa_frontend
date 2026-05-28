"use client";

import { Formik, Form, FormikHelpers } from "formik";
import * as Yup from "yup";
import { useTranslation } from "react-i18next";
import Input from "../../components/Inputs/Input";
import Title from "../../components/Title";
import { Button } from "../../components/Inputs/Button";
import Banner from "../Homepage/Banner";
import TextArea from "../../components/Inputs/Textarea";
import UploadDocument from "../../components/Inputs/UploadDocument";
import {
  YupEmail,
  YupFileSize,
  YupPhoneNumber,
  YupRequiredString,
  YupStringMaxLength,
} from "../../helpers/Schema";
import SelectInput from "../../components/Inputs/SelectInput";
import { useLanguage } from "../../context/LanguageContext";
import {
  useCreateSponsersMutation,
  useGetDropdownChoicesQuery,
} from "../../services/authService";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import i18n from "../../utils/i18n";
import { ChoiceItem } from "../../lib/Types/commonTypes";
import CountryCodeSelect from "../../components/Inputs/CountryCodeSelect";
import { useMemo, useEffect } from "react";

// Custom styles to prevent text overlap with dropdown arrows
// const supportTypeStyles = {
//   width: "100%",
//   textOverflow: "ellipsis",
//   whiteSpace: "nowrap",
//   overflow: "hidden",
//   paddingRight: "20px"
// };

interface SponsorshipFormValues {
  org_name: string;
  org_type: string; // Will store id (e.g., "1")
  person_name: string;
  email: string;
  phone_number: string;
  country_code: string;
  sponsor_type: number; // Already expects a number (id)
  type_of_support: string; // Will store id (e.g., "1")
  sponsorship_details: string;
  new_sponsor_documents: File[];
  sponsor_logo: File | null;
}

const SponsorshipForm = () => {
  const { t } = useTranslation();
  const { selectedLanguage } = useLanguage();
  const [passInfo, { isLoading: submitLoading }] = useCreateSponsersMutation();
  const navigate = useNavigate();

  // Fetch dropdown options from API
  const { data: orgTypeData, isLoading: orgTypeLoading } =
    useGetDropdownChoicesQuery("org_type", {
      skip: !selectedLanguage,
    });
  const { data: sponsorTypeData, isLoading: sponsorTypeLoading } =
    useGetDropdownChoicesQuery("sponsor_type", {
      skip: !selectedLanguage,
    });
  const { data: supportTypeData, isLoading: supportTypeLoading } =
    useGetDropdownChoicesQuery("type_of_support", {
      skip: !selectedLanguage,
    });

  // Transform API responses into options for SelectInput
  const orgTypeOptions =
    orgTypeData?.data?.map((item: ChoiceItem) => ({
      label: selectedLanguage === "ar" ? item.value_ar : item.value_en,
      value: String(item.id), // Use id as string
    })) || [];

  const sponsorTypeOptions =
    sponsorTypeData?.data?.map((item: ChoiceItem) => ({
      label: selectedLanguage === "ar" ? item.value_ar : item.value_en,
      value: item.id, // Keep as number for sponsor_type
      key: item.id, // Add key for easier identification
      value_en: item.value_en,
      value_ar: item.value_ar,
    })) || [];

  // Create all support type options
  const allSupportTypeOptions =
    supportTypeData?.data?.map((item: ChoiceItem) => ({
      label: selectedLanguage === "ar" ? item.value_ar : item.value_en,
      value: String(item.id), // Use id as string
      key: item.id, // Add key for easier identification
      value_en: item.value_en,
      value_ar: item.value_ar,
    })) || [];

  const initialValues: SponsorshipFormValues = {
    org_name: "",
    org_type: "",
    person_name: "",
    email: "",
    phone_number: "",
    country_code: "",
    sponsor_type: 0, // Default to 0, validation ensures it's changed
    type_of_support: "",
    sponsorship_details: "",
    new_sponsor_documents: [],
    sponsor_logo: null,
  };

  const validationSchema = Yup.object({
    org_name: YupStringMaxLength(100).concat(YupRequiredString),
    org_type: Yup.string().concat(YupRequiredString),
    person_name: YupStringMaxLength(100).concat(YupRequiredString),
    email: YupEmail,
    phone_number: YupPhoneNumber,
    country_code: Yup.string().concat(YupRequiredString),
    sponsor_type: Yup.number()
      .required(i18n.t("COMMON.REQUIRED.FIELD"))
      .test(
        "not-zero",
        i18n.t("COMMON.REQUIRED.FIELD"),
        (value) => value !== 0
      ),
    type_of_support: YupRequiredString,
    sponsorship_details: YupRequiredString,
    new_sponsor_documents: YupFileSize,
    sponsor_logo: Yup.mixed()
      .required(i18n.t("COMMON.REQUIRED.FIELD"))
      .test(
        "is-null",
        i18n.t("COMMON.REQUIRED.FIELD"),
        (value) => value !== null
      )
      .test("file-size-not-zero", i18n.t("COMMON.REQUIRED.FIELD"), (value) => {
        if (value instanceof File) {
          return value.size > 0;
        }
        return value !== undefined && value !== "";
      }),
  });

  const handleSubmit = async (
    values: SponsorshipFormValues,
    { resetForm }: FormikHelpers<SponsorshipFormValues>
  ) => {
    try {
      const formData = new FormData();
      formData.append("org_name", values.org_name);
      formData.append("_org_type_id", values.org_type); // Sends id (e.g., "1")
      formData.append("person_name", values.person_name);
      formData.append("email", values.email);
      formData.append("phone_number", values.phone_number);
      formData.append("country_code", values.country_code);
      formData.append("_sponsor_type_id", String(values.sponsor_type)); // Already id
      formData.append("_type_of_support_id", values.type_of_support); // Sends id (e.g., "1")
      formData.append("sponsorship_details", values.sponsorship_details);
      formData.append("preferred_language", selectedLanguage);

      values.new_sponsor_documents.forEach((file, index) => {
        formData.append(`new_sponsor_documents[${index}]`, file);
      });

      if (values.sponsor_logo) {
        formData.append("sponsor_logo", values.sponsor_logo);
      }

      const response = await passInfo(formData).unwrap();
      console.log(response);
      toast.success(t("COMMON.TOAST.SPONSORSHIP_APPLICATION_SUCCESS"));
      resetForm();
      navigate("/thankyou");
    } catch (err) {
      console.error("Registration failed:", err);
      toast.error(t("COMMON.TOAST.SPONSORSHIP_APPLICATION_FAILED"));
    }
  };

  return (
    <>
      <Banner />
      <div className="2xl:w-[70%]  lg:w-[80%] w-[90%] 2xl:pb-[70px] laptopmain:pb-[50px] laptop:pb-[40px] lg:pb-[40px] pb-[40px] mx-auto">
        <h2 className="">
          <Title
            text={t("COMMON.SPONSORSHIP_APPLICATION_FORM")}
            variant="default"
          />
        </h2>
        <Formik
          initialValues={initialValues}
          validationSchema={validationSchema}
          onSubmit={handleSubmit}
        >
          {({ setFieldValue, values, isValid }) => {
            // Get the label of the currently selected sponsor type
            const selectedSponsorType = sponsorTypeOptions.find(
              (option: any) => option.value === values.sponsor_type
            );

            const selectedSponsorLabelEn =
              selectedSponsorType?.value_en?.toLowerCase() || "";
            const selectedSponsorLabelAr =
              selectedSponsorType?.value_ar?.toLowerCase() || "";

            // Explicitly check by label text instead of using .includes() which can be too loose
            const isFinancialSponsorType =
              selectedSponsorLabelEn === "financial sponsor" ||
              selectedSponsorLabelAr === "رعاية مالية";

            const isInKindSponsorType =
              selectedSponsorLabelEn === "supporting partner" ||
              selectedSponsorLabelAr === "شريك داعم";

            const isMediaSponsorType =
              selectedSponsorLabelEn === "media sponsor" ||
              selectedSponsorLabelAr === "رعاية إعلامية";

            // Filter support type options based on selected sponsor type
            const filteredSupportTypeOptions = useMemo(() => {
              if (!values.sponsor_type || !allSupportTypeOptions.length) {
                return [];
              }

              if (isFinancialSponsorType) {
                // Show only Gold, Silver, Bronze options
                return allSupportTypeOptions.filter((option: any) => {
                  const label_en = option.value_en?.toLowerCase() || "";
                  const label_ar = option.value_ar?.toLowerCase() || "";

                  const isFinancialOption =
                    label_en.includes("gold") ||
                    label_en.includes("silver") ||
                    label_en.includes("bronze") ||
                    label_ar.includes("ذهبي") ||
                    label_ar.includes("فضي") ||
                    label_ar.includes("برونزي");

                  return isFinancialOption;
                });
              } else if (isInKindSponsorType) {
                // Show only technical, logistical, incentive, legal options
                return allSupportTypeOptions.filter((option: any) => {
                  const label_en = option.value_en?.toLowerCase() || "";
                  const label_ar = option.value_ar?.toLowerCase() || "";

                  const isInKindOption =
                    label_en.includes("equipment") ||
                    label_en.includes("logistical") ||
                    label_en.includes("incentive") ||
                    label_en.includes("services") ||
                    label_en.includes("other") ||
                    label_ar.includes("معدات وأدوات") ||
                    label_ar.includes("لوجستي") ||
                    label_ar.includes("هدية تحفيزية") ||
                    label_ar.includes("خدمات") ||
                    label_ar.includes("آخر");

                  return isInKindOption;
                });
              } else if (isMediaSponsorType) {
                // Show only media options
                return allSupportTypeOptions.filter((option: any) => {
                  const label_en = option.value_en?.toLowerCase() || "";
                  const label_ar = option.value_ar?.toLowerCase() || "";

                  const isMediaOption =
                    label_en === "media" || label_ar === "إعلامي";

                  return isMediaOption;
                });
              }

              // If no specific sponsor type matched, return all options
              return allSupportTypeOptions;
            }, [
              values.sponsor_type,
              allSupportTypeOptions,
              isFinancialSponsorType,
              isInKindSponsorType,
              isMediaSponsorType,
            ]);

            console.log(
              "Filtered Options:",
              filteredSupportTypeOptions.map((opt: any) => opt.label)
            );

            // Reset type_of_support when sponsor_type changes
            useEffect(() => {
              setFieldValue("type_of_support", "");
            }, [values.sponsor_type]);

            return (
              <Form className="selectfiled">
                <div className="flex gap-6 mobilescreen:gap-1 mobilescreen:flex-col">
                  <Input
                    name="org_name"
                    label={t("COMMON.ORGANIZATION_NAME")}
                    type="text"
                  />
                  <SelectInput
                    name="org_type"
                    label={t("COMMON.TYPE_OF_ORGANIZATION")}
                    options={orgTypeOptions}
                    onChange={(selectedOption) =>
                      setFieldValue("org_type", selectedOption?.value || "")
                    }
                    disabled={orgTypeLoading}
                  />
                </div>
                <div className="flex gap-6 mobilescreen:gap-1 mobilescreen:flex-col">
                  <Input
                    name="person_name"
                    label={t("COMMON.CONTACT_PERSON_NAME")}
                    type="text"
                  />
                  <Input
                    name="email"
                    label={t("COMMON.EMAIL_ADDRESS")}
                    type="email"
                  />
                </div>

                <div className="flex  gap-6 mobilescreen:gap-1 laptopitm1:flex-col laptopitm1:gap-0  lg:flex-row mobilescreen:flex-col lg:gap-6 md:flex-col md:gap-0 ">
                  <div className="lg:w-1/2  md:w-full mobilescreen:w-full laptopitm1:w-full">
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
                          label={t("COMMON.PHONEPLACEHOLDER")}
                          className="w-full"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="w-1/2 xss:flex-col  flex gap-1 mobilescreen:w-full  md:w-full lg:w-1/2 laptopitm1:w-full">
                    <div className="w-1/2 xss:w-full">
                      <div className="max-w-[95%] xss:max-w-full">
                        <SelectInput
                          name="sponsor_type"
                          label={t("COMMON.SPONSORSHIP_TYPE")}
                          options={sponsorTypeOptions}
                          onChange={(selectedOption) => {
                            const value = Number(selectedOption?.value) || 0;
                            setFieldValue("sponsor_type", value);
                          }}
                          disabled={sponsorTypeLoading}
                        />
                      </div>
                    </div>
                    <div className="w-1/2 xss:w-full">
                      <div className="max-w-[100%]">
                        <SelectInput
                          name="type_of_support"
                          label={t("COMMON.TYPE_OF_SUPPORT_PROVIDED")}
                          options={filteredSupportTypeOptions}
                          onChange={(selectedOption) =>
                            setFieldValue(
                              "type_of_support",
                              selectedOption?.value || ""
                            )
                          }
                          disabled={
                            supportTypeLoading ||
                            !values.sponsor_type ||
                            filteredSupportTypeOptions.length === 0
                          }
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <TextArea
                  name="sponsorship_details"
                  label={t("COMMON.SPONSORSHIP_DETAILS")}
                  rows={5}
                />

                <div className="pb-4">
                  <UploadDocument
                    name="new_sponsor_documents"
                    label={t("COMMON.UPLOAD_DOCUMENTS")}
                    instructions={[
                      t("COMMON.OFFICIAL_SPONSORSHIP_LETTER"),
                      t("COMMON.COMMERCIAL_REGISTRATION_COPY"),
                    ]}
                    multiple={true}
                    setFieldValue={setFieldValue}
                    onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
                      event.preventDefault();
                      const newFiles = event.target.files
                        ? Array.from(event.target.files)
                        : [];
                      const updatedFiles = [
                        ...(values.new_sponsor_documents || []),
                        ...newFiles,
                      ];
                      setFieldValue("new_sponsor_documents", updatedFiles);
                    }}
                  />
                </div>
                <div>
                  <UploadDocument
                    name="sponsor_logo"
                    label={t("COMMON.UPLOAD_LOGO")}
                    instructions={[t("COMMON.HIGH_QUALITY_LOGO")]}
                    multiple={false}
                    accept="image/jpeg, image/png"
                    setFieldValue={setFieldValue}
                    onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
                      event.preventDefault();
                      const file = event.target.files
                        ? event.target.files[0]
                        : null;
                      setFieldValue("sponsor_logo", file);
                    }}
                  />
                </div>
                <div className="flex justify-center 2xl:pt-[70px] laptopmain:2xl:pt-[40px] laptop:pt-[40px] pt-[40px]">
                  <Button
                    type="submit"
                    variant="primary"
                    size="medium"
                    disabled={!isValid || submitLoading}
                  >
                    {t("COMMON.SUBMIT")}
                  </Button>
                </div>
              </Form>
            );
          }}
        </Formik>
      </div>
    </>
  );
};

export default SponsorshipForm;
