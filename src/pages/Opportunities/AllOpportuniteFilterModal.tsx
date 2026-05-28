import { useTranslation } from "react-i18next";
import { Formik, Form, Field } from "formik";
import Toggle from "../../components/Inputs/Toggle";
import SelectInput from "../../components/Inputs/SelectInput";
import BirthDateField from "../../components/Inputs/BirthDateField";
import { InterestTagsInput } from "../../components/Inputs/InterestTagsInput";
import FilterCheckBox from "../../components/Inputs/FilterCheckBox";
import AgeRange from "../../components/Inputs/AgeRange";
import AutocompleteInput from "../../components/Inputs/AutocompleteInput";
import { useLanguage } from "../../context/LanguageContext";
import { ChoiceItem } from "../../lib/Types/commonTypes";
import { useGetDropdownChoicesQuery } from "../../services/authService";
import { nationalityFilterOptions, OpportunityStatus } from "../../data/Constants";
import { useEffect } from "react";
import * as Yup from "yup";
import { RootState } from "../../store/store";
import { useSelector } from "react-redux";
import { GoogleMapsProvider } from "../../components/GoogleMapsProvider";


interface AllOpportunitiesFilterModalProps {
  onApply: (filters: AllOpportunitiesFiltersData) => void;
  initialValues?: AllOpportunitiesFiltersData;
  onDirtyChange?: (dirty: boolean) => void;
  showLearnServeFields?: boolean;
  showVolunteerFields?: boolean;
}

export interface AllOpportunitiesFiltersData {
  startDate: string;
  endDate: string;
  tags: string[];
  location: string;
  gender: string;
  age: [number | null, number | null];
  opportunity_nationality: string;
  type: string;
  isRelief: boolean;
  isUrgent: boolean;
  isSpecialNeed: boolean;
  isInPerson: boolean;
  isOnline: boolean;
  matchMyInterest: boolean;
  status: string;
}

const OpportuniteFilterModal = ({
  onApply,
  initialValues,
  onDirtyChange,
  showLearnServeFields,
  showVolunteerFields,
}: AllOpportunitiesFilterModalProps) => {
  const defaultValues: AllOpportunitiesFiltersData = {
    startDate: "",
    endDate: "",
    tags: [],
    location: "",
    gender: "",
    age: [null, null],
    opportunity_nationality: "",
    type: "",
    isRelief: false,
    isUrgent: false,
    isSpecialNeed: false,
    isInPerson: false,
    isOnline: false,
    matchMyInterest: false,
    status: "",
  };

  const { t } = useTranslation();
  const { selectedLanguage } = useLanguage();
  const user = useSelector((state: RootState) => state.auth.user);
  

  const { data: typeData, isLoading: typeLoading } = useGetDropdownChoicesQuery(
    "filter-type",
    {
      skip: !selectedLanguage,
    }
  );
  const { data: genderData, isLoading: genderLoading } =
    useGetDropdownChoicesQuery("opportunity_gender", {
      skip: !selectedLanguage,
    });

  const typeOrder = [
    "Volunteer",
    "Class/Workshop",
    "Course",
    "Consultation",
    "Internship",
  ];

  type TypeOption = {
    label: string;
    value: number | string;
    value_en: string;
  };

  const rawTypeOptions =
    typeData?.data
      ?.map(
        (item: ChoiceItem): TypeOption => ({
          label: selectedLanguage === "ar" ? item.value_ar : item.value_en,
          value: item.id,
          value_en: item.value_en,
        })
      )
      .sort(
        (a: TypeOption, b: TypeOption) =>
          typeOrder.indexOf(a.value_en) - typeOrder.indexOf(b.value_en)
      ) || [];

  // Remove "Volunteer" if showVolunteerFields is false and showLearnServeFields is true
  const typeOptions =
    !showVolunteerFields && showLearnServeFields
      ? rawTypeOptions.filter(
          (option: TypeOption) => option.value_en !== "Volunteer"
        )
      : rawTypeOptions;

  // const typeOptions =
  //   (typeData?.data
  //     ?.map((item: ChoiceItem): TypeOption => ({
  //       label: selectedLanguage === "ar" ? item.value_ar : item.value_en,
  //       value: item.id,
  //       value_en: item.value_en,
  //     }))
  //     .sort(
  //       (a: TypeOption, b: TypeOption) =>
  //         typeOrder.indexOf(a.value_en) - typeOrder.indexOf(b.value_en)
  //     )
  //     .map(({ value_en, ...rest }: TypeOption) => rest)) || [];

  const genderOptions =
    genderData?.data?.map((item: ChoiceItem) => ({
      label: selectedLanguage === "ar" ? item.value_ar : item.value_en,
      value: item.id,
    })) || [];

  // Validation schema for date logic
  const validationSchema = Yup.object().shape({
    startDate: Yup.string(),
    endDate: Yup.string().test(
      "endDate-after-startDate",
      selectedLanguage === "ar"
        ? "تاريخ الانتهاء يجب أن يكون بعد تاريخ البدء"
        : "End date must be after start date",
      function (value) {
        const { startDate } = this.parent;
        if (!startDate || !value) return true;
        return new Date(value) >= new Date(startDate);
      }
    ),
  });

  return (
    <GoogleMapsProvider>
      <Formik
        initialValues={initialValues || defaultValues}
        validationSchema={validationSchema}
        onSubmit={(values) => {
          onApply(values); // Pass the form values to the parent
        }}
      >
        {({ values, setFieldTouched, errors, setFieldValue, dirty }) => {
          useEffect(() => {
            if (onDirtyChange) onDirtyChange(dirty);
          }, [dirty, onDirtyChange]);
          return (
          <Form className="opp-modal">
            <div className="pb-[10px] xss:pb-[20px]">
              {/* { first row} */}
              <div
                className={`grid grid-cols-2 md:grid-cols-4 miniscreen:grid-cols-2 miniscreen:gap-y-0 xss:grid-cols-1 xss:gap-0 md:gap-x-6 md:gap-y-4 ${
                  !(showVolunteerFields && !showLearnServeFields)
                    ? "mobilescreen:gap-x-6"
                    : "mobilescreen:gap-x-0"
                } mobilescreen:gap-y-0 gap-x-6 gap-y-0`}
              >
                {!(showVolunteerFields && !showLearnServeFields) && (
                  <div className="col-span-1">
                    {/* <p className="text-secondary-100 2xl:text-[25px] lg:text-lg md:text-lg xss:text-sm font-semibold mb-2 mobilescreen:mb-2">
                    {t("COMMON.TYPE")}
                  </p> */}
                    <SelectInput
                      name="type"
                      label={t("COMMON.TYPE")}
                      options={typeOptions}
                      disabled={typeLoading}
                      isModal={true}
                    />
                  </div>
                )}
                <div
                  className={
                    !(showVolunteerFields && !showLearnServeFields)
                      ? "col-span-1"
                      : "col-span-2 md:col-span-2"
                  }
                >
                  {/* <p className="text-secondary-100 2xl:text-[25px] lg:text-lg md:text-lg xss:text-sm font-semibold mb-2 mobilescreen:mb-2">
                  {t("COMMON.STATUS")}
                </p> */}
                  <SelectInput
                    name="status"
                    label={t("COMMON.STATUS")}
                    options={OpportunityStatus.map((g) => ({
                      label: selectedLanguage === "ar" ? g.name_ar : g.name_en,
                      value: g.value,
                    }))}
                    disabled={false}
                    isModal={true}
                  />
                </div>
                <div className="col-span-2 md:ml-0 miniscreen:ml-0 xss:col-span-1 bordclr">
                  {/* <p className="text-secondary-100 2xl:text-[25px] lg:text-lg md:text-lg xss:text-sm font-semibold mb-2 mobilescreen:mb-2">
                  {t("COMMON.DATE.RANGE")}
                </p> */}
                  <div className="flex xss:block gap-6">
                    <BirthDateField
                      name="startDate"
                      label={t("COMMON.START.DATE")}
                      rmdpClassname="placeholder-primary-5"
                    />
                    <BirthDateField
                      name="endDate"
                      label={t("COMMON.END.DATE")}
                      rmdpClassname="placeholder-primary-5"
                    />
                    {/* Show error message for endDate */}
                    {/* Show error message for endDate only here */}
                    {/* {touched.endDate && errors.endDate && (
                      <div className="text-red-500 text-xs mt-1">{errors.endDate}</div>
                    )} */}
                  </div>
                  
                </div>
              </div>

              {/* Second row of filters */}
              <div className="grid grid-cols-2 md:grid-cols-4 miniscreen:grid-cols-2 miniscreen:gap-y-0 xss:grid-cols-1 xss:gap-0 md:gap-x-6 md:gap-y-4 mobilescreen:gap-x-6 mobilescreen:gap-y-0 gap-x-6 gap-y-0">
                <div>
                  {/* <p className="text-secondary-100 2xl:text-[25px] lg:text-lg md:text-lg xss:text-sm font-semibold mb-2 mobilescreen:mb-2">
                  {t("COMMON.LOCATION")}
                </p> */}
                  <AutocompleteInput
                    name="location"
                    label={t("COMMON.LOCATION")}
                    value={values.location}
                    onChange={(val) => {
                      setFieldTouched("location", true);
                      setFieldValue("location", val);
                    }}
                    onLatChange={(lat) => setFieldValue("latitude", lat)}
                    onLngChange={(lng) => setFieldValue("longitude", lng)}
                    className="w-full custom-border"
                  />
                </div>

                <div>
                  {/* <p className="text-secondary-100 2xl:text-[25px] lg:text-lg md:text-lg xss:text-sm font-semibold mb-2 mobilescreen:mb-2">
                  {t("COMMON.GENDER")}
                </p> */}
                  <SelectInput
                    name="gender"
                    label={t("COMMON.GENDER")}
                    options={genderOptions}
                    disabled={genderLoading}
                    isModal={true}
                  />
                </div>

                <div className="">
                  {/* <p className="text-secondary-100 2xl:text-[25px] lg:text-lg md:text-lg xss:text-sm font-semibold mb-2 mobilescreen:mb-2">
                  {t("COMMON.AGE.RANGE")}
                </p> */}
                  <div className="flex gap-2 bordclr">
                    <AgeRange
                      name="age"
                      label={t("COMMON.AGE")}
                      isModal={true}
                      className="custom-border-age"
                    />
                  </div>
                </div>

                <div>
                  {/* <p className="text-secondary-100 2xl:text-[25px] lg:text-lg md:text-lg xss:text-sm font-semibold mb-2 mobilescreen:mb-2">
                  {t("COMMON.NATIONALITY")}
                </p> */}
                  <SelectInput
                    name="opportunity_nationality"
                    label={t("COMMON.NATIONALITY_LABEL")}
                    options={nationalityFilterOptions.map((g) => ({
                      label: selectedLanguage === "ar" ? g.name_ar : g.name_en,
                      value: g.value,
                    }))}
                    disabled={false}
                    isModal={true}
                  />
                </div>
              </div>

              {/* Tags section */}
              <div className="mb-4 tags">
                {/* <p className="text-secondary-100 2xl:text-[25px] lg:text-lg md:text-lg xss:text-sm font-semibold mb-2 mobilescreen:mb-2">
                {t("COMMON.TAGS")}
              </p> */}
                {/* Replace with your TagsCheckBox component */}
                <InterestTagsInput
                  name="tags"
                  label={t("COMMON.TAGS")}
                  setFieldValue={setFieldValue}
                  setFieldTouched={setFieldTouched}
                  values={values.tags}
                  errors={errors.tags}
                  notTransparent={true}
                  // touched={touched._interests}
                  // disabled={tagsLoading}
                />
              </div>

              {/* Checkbox filters */}
              {!(showLearnServeFields && showVolunteerFields) && (
                <div className="grid grid-cols-1 gap-4 mb-4 md:grid-cols-2">
                  {(!showLearnServeFields && showVolunteerFields) ||
                  (showLearnServeFields && showVolunteerFields) ? (
                    <div className="flex smallscreen2:flex-col gap-2 md:justify-between xsl:gap-4 xsmall:gap-2">
                      {/* Volunteer-only fields */}
                      <>
                        <Field name="isRelief">
                          {({ field }: { field: any }) => (
                            <FilterCheckBox
                              id="isRelief"
                              label={t("COMMON.RELIEF")}
                              checked={field.value}
                              onChange={() =>
                                setFieldValue("isRelief", !field.value)
                              }
                              className="xsl:gap-0 xs4:gap-0 xsmall:gap-0"
                            />
                          )}
                        </Field>
                        <Field name="isUrgent">
                          {({ field }: { field: any }) => (
                            <FilterCheckBox
                              id="isUrgent"
                              label={t("COMMON.URGENT")}
                              checked={field.value}
                              onChange={() =>
                                setFieldValue("isUrgent", !field.value)
                              }
                              className="xsl:gap-0  xs4:gap-0 xsmall:gap-0"
                            />
                          )}
                        </Field>
                        <div className="">
                          <Field name="isSpecialNeed">
                            {({ field }: { field: any }) => (
                              <FilterCheckBox
                                id="isSpecialNeed"
                                label={t("COMMON.SPECIAL.NEED")}
                                checked={field.value}
                                onChange={() =>
                                  setFieldValue("isSpecialNeed", !field.value)
                                }
                                className="xsl:gap-0 xs4:gap-0 xsmall:gap-0"
                              />
                            )}
                          </Field>
                        </div>
                      </>
                    </div>
                  ) : null}
                  {(!showVolunteerFields && showLearnServeFields) ||
                  (showLearnServeFields && showVolunteerFields) ? (
                    <div
                      className={`flex smallscreen2:flex-col smallscreen2:gap:1  gap-2  ${
                        showLearnServeFields && showVolunteerFields
                          ? "smallscreen2:border-t smallscreen2:pt-3"
                          : ""
                      } ${
                        showLearnServeFields && showVolunteerFields
                          ? selectedLanguage === "ar"
                            ? "md:border-r md:pr-6"
                            : "md:border-l md:pl-6"
                          : ""
                      } md:w-2/3 md:justify-between xsmall:gap-4 xsl:gap-4 smallscreen2:gap-2`}
                    >
                      {/* Learn & Serve-only fields */}

                      <>
                        <Field name="isInPerson">
                          {({ field }: { field: any }) => (
                            <FilterCheckBox
                              id="isInPerson"
                              label={t("COMMON.IN_PERSON")}
                              checked={field.value}
                              onChange={() =>
                                setFieldValue("isInPerson", !field.value)
                              }
                              className="xsl:gap-0 xs4:gap-0 xsmall:gap-0"
                            />
                          )}
                        </Field>
                        <Field name="isOnline">
                          {({ field }: { field: any }) => (
                            <FilterCheckBox
                              id="isOnline"
                              label={t("COMMON.ONLINE")}
                              checked={field.value}
                              onChange={() =>
                                setFieldValue("isOnline", !field.value)
                              }
                              className="xsl:gap-0 xs4:gap-0 xsmall:gap-0"
                            />
                          )}
                        </Field>
                      </>
                    </div>
                  ) : null}
                </div>
              )}

              {/* Match my interest */}
              {user && (
              <div className="mb-6">
                <Field name="matchMyInterest">
                  {({ field }: { field: any }) => (
                    <Toggle
                      label={t("COMMON.MATCH.INTREST")}
                      checked={field.value}
                      onChange={() =>
                        setFieldValue("matchMyInterest", !field.value)
                      }
                    />
                  )}
                </Field>
              </div>
              )}
            </div>
          </Form>
        );
        }}
      </Formik>
    </GoogleMapsProvider>
  );
};
export default OpportuniteFilterModal;
