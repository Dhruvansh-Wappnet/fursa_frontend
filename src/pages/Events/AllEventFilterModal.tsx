import { Formik, Form, Field } from "formik";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import Toggle from "../../components/Inputs/Toggle";
import SelectInput from "../../components/Inputs/SelectInput";
import BirthDateField from "../../components/Inputs/BirthDateField";
import { InterestTagsInput } from "../../components/Inputs/InterestTagsInput";
import { useLanguage } from "../../context/LanguageContext";
import { useGetDropdownChoicesQuery } from "../../services/authService";
import { ChoiceItem } from "../../lib/Types/commonTypes";
import { OpportunityStatus } from "../../data/Constants";
import AutocompleteInput from "../../components/Inputs/AutocompleteInput";
import AgeRange from "../../components/Inputs/AgeRange";
import { useEffect } from "react";
import * as Yup from "yup";
import { RootState } from "../../store/store";
import { GoogleMapsProvider } from "../../components/GoogleMapsProvider";

interface AllEventsFilterModalProps {
  onApply: (filters: AllEventsFiltersData) => void;
  initialValues?: AllEventsFiltersData;
  onDirtyChange?: (dirty: boolean) => void;
  isInnerModal?: boolean; // Optional prop to indicate if it's an inner modal
}

export interface AllEventsFiltersData {
  startDate: string;
  endDate: string;
  tags: string[];
  location: string;
  gender: string;
  age: [number | null, number | null];
  type: string;
  participation_type: string;
  matchMyInterest: boolean;
  status: string;
}

function AllEventFilterModal({
  onApply,
  initialValues,
  onDirtyChange,
  isInnerModal,
}: AllEventsFilterModalProps) {
  const defaultValues: AllEventsFiltersData = {
    startDate: "",
    endDate: "",
    tags: [],
    location: "",
    gender: "",
    age: [null, null],
    type: "",
    participation_type: "",
    matchMyInterest: false,
    status: "",
  };

  const { t } = useTranslation();
  const { selectedLanguage } = useLanguage();
  const user = useSelector((state: RootState) => state.auth.user);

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

  const { data: genderData, isLoading: genderLoading } =
    useGetDropdownChoicesQuery("opportunity_gender", {
      skip: !selectedLanguage,
    });

  const { data: eventTypeData, isLoading: eventTypeLoading } =
    useGetDropdownChoicesQuery("event_type", {
      skip: !selectedLanguage,
    });

  const { data: participationTypeData, isLoading: participationTypeLoading } =
    useGetDropdownChoicesQuery("event_participation_type", {
      skip: !selectedLanguage,
    });

  const genderOptions =
    genderData?.data?.map((item: ChoiceItem) => ({
      label: selectedLanguage === "ar" ? item.value_ar : item.value_en,
      value: String(item.id),
    })) || [];

  const eventTypeOptions = (() => {
    const data = eventTypeData?.data || [];
    const isHub = (item: ChoiceItem) => item.value_en === "Hub";
    const hubItems = data.filter(isHub);
    const otherItems = data.filter((i: ChoiceItem) => !isHub(i));
    const ordered = [...hubItems, ...otherItems];
    return ordered.map((item: ChoiceItem) => ({
      label: selectedLanguage === "ar" ? item.value_ar : item.value_en,
      value: String(item.id),
    }));
  })();

  const participationTypeOrder = [
    "Free Event",
    "Free Event (Registration Required)",
    "Paid Event"
  ];

  const participationTypeOptions =
    (participationTypeData?.data
      ?.map((item: ChoiceItem) => ({
        label: selectedLanguage === "ar" ? item.value_ar : item.value_en,
        value: String(item.id),
        value_en: item.value_en,
      }))
      .sort(
        (a: any, b: any) =>
          participationTypeOrder.indexOf(a.value_en) - participationTypeOrder.indexOf(b.value_en)
      ) || []);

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
          <Form className="event-modal">
            <div className="xss:pb-[20px] pb-[10px]">
            {/* First row */}
            <div className="grid grid-cols-2 miniscreen:grid-cols-2 miniscreen:gap-y-0 2xl:gap-6 lg:gap-6 md:gap-6 gap-6 mb-0 md:grid-cols-4 mobilescreen:gap-x-6 mobilescreen:gap-y-0 xs:flex xs:flex-col xs:gap-0">
              {!isInnerModal && (
                <div className="col-span-1">
                  <SelectInput
                    name="type"
                    label={t("COMMON.TYPE")}
                    options={eventTypeOptions}
                    disabled={eventTypeLoading}
                    isModal={true}
                  />
                </div>
              )}
              <div className={`col-span-1 ${isInnerModal ? "col-span-2" : ""}`}>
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
              {/* Participation Type - Show on mobile below status */}
              <div className="col-span-2 md:hidden">
                <SelectInput
                  name="participation_type"
                  label={t("COMMON.PARTICIPATION_TYPE")}
                  options={participationTypeOptions}
                  disabled={participationTypeLoading}
                  isModal={true}
                />
              </div>
              <div className="col-span-2 bordclr">
                <div className="flex xs:block 2xl:gap-6 lg:gap-6 md:gap-6 gap-6">
                  <BirthDateField
                    name="startDate"
                    label={t("COMMON.START.DATE")}
                    rmdpClassname="placeholder-primary-5"
                    // maxDate={new Date()}
                  />
                  <BirthDateField
                    name="endDate"
                    label={t("COMMON.END.DATE")}
                    rmdpClassname="placeholder-primary-5"
                    // maxDate={new Date()}
                  />
                </div>
              </div>
            </div>
            
            {/* Second row of filters */}
            <div className="grid grid-cols-2 miniscreen:grid-cols-2 miniscreen:gap-y-0 2xl:gap-6 lg:gap-6 md:gap-6 gap-6 mb-0 md:grid-cols-4 mobilescreen:gap-x-6 mobilescreen:gap-y-0 xs:flex xs:flex-col xs:gap-0">
              {/* Location takes 50% width */}
              <div className="col-span-2 md:col-span-2">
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

              {/* Gender and Age take the right 50% */}
              <div className="col-span-1 md:col-span-1">
                <SelectInput
                  name="gender"
                  label={t("COMMON.GENDER")}
                  options={genderOptions}
                  disabled={genderLoading}
                  isModal={true}
                />
              </div>

              <div className="col-span-1 md:col-span-1">
                <div className="flex gap-2 w-full bordclr">
                  <AgeRange name="age" label={t("COMMON.AGE")} isModal={true} className="custom-border-age" />
                </div>
              </div>
            </div>

            {/* Participation Type - Show on desktop above tags */}
            <div className="mb-6 hidden md:block">
              <SelectInput
                name="participation_type"
                label={t("COMMON.PARTICIPATION_TYPE")}
                options={participationTypeOptions}
                disabled={participationTypeLoading}
                isModal={true}
              />
            </div>

            {/* Tags section */}
            <div className="mb-4 tags">
              {/* <p className="text-secondary-100 2xl:text-lg lg:text-base md:text-sm xss:text-sm font-semibold mb-2 mobilescreen:mb-2">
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
              />
            </div>

            {/* Match my interest - Only show if user is logged in */}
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
}

export default AllEventFilterModal;
