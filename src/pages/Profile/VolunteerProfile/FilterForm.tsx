import { Formik, Form, FormikHelpers } from "formik";
import * as Yup from "yup";
import {
  OpportunityCategories,
  OpportunityStatus,
} from "../../../data/Constants"; // Import gender constant
import BirthDateField from "../../../components/Inputs/BirthDateField";
import { useTranslation } from "react-i18next";
import { useLanguage } from "../../../context/LanguageContext";
import SelectInput from "../../../components/Inputs/SelectInput";
import { InterestTagsInput } from "../../../components/Inputs/InterestTagsInput";
// import { useSelector } from "react-redux";
// import { RootState } from "../../../store/store";
import { useEffect } from "react";

interface FilterModalProps {
  onApply: (filters: FiltersData) => void;
  initialValues?: FiltersData;
  formikRef?: React.MutableRefObject<{
    submitForm: () => Promise<void>;
  } | null>;
  onDirtyChange?: (dirty: boolean) => void;
  isEventFilter?: boolean; // Optional prop to indicate if this is for events
  type?: boolean;
  activeTab?: string; // To identify which tab is active
}

export interface FiltersData {
  startDate: string;
  endDate: string;
  category: string;
  status: string;
  tags?: string[];
  opportunity_type?: string;
  opportunity_status?: string;
}

function FilterForm({ onApply, initialValues, formikRef, onDirtyChange, isEventFilter, type = false, activeTab }: FilterModalProps) {
  const { t } = useTranslation();
  const { selectedLanguage } = useLanguage(); // Access selectedLanguage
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
  // const user = useSelector((state: RootState) => state.auth.user);
  // const isLoggedIn = !!user;
  // const isVolunteer = isLoggedIn && user?.user_type === "volunteer";
  const defaultValues: FiltersData = {
    startDate: "",
    endDate: "",
    category: "",
    status: "",
    tags: [],
    opportunity_type: "",
    opportunity_status: "",
  };

  const options = OpportunityCategories.map((g) => ({
      label: selectedLanguage === "ar" ? g.name_ar : g.name_en,
      value: g.value,
    }))
  // const options = isVolunteer
  //   ? OpportunityCategories.map((g) => ({
  //     label: selectedLanguage === "ar" ? g.name_ar : g.name_en,
  //     value: g.value,
  //   }))
  //   : OpportunityCategoriesOrganization.map((g) => ({
  //     label: selectedLanguage === "ar" ? g.name_ar : g.name_en,
  //     value: g.value,
  //   }));
  return (
    <>
      {" "}
      <Formik
        initialValues={initialValues || defaultValues}
        validationSchema={validationSchema}
        onSubmit={(
          values: FiltersData,
          { setSubmitting }: FormikHelpers<FiltersData>
        ) => {
          onApply(values); // Pass the form values to the parent
          setSubmitting(false); // Reset submitting state
        }}
        innerRef={(formik) => {
          // Assign Formik instance to the ref
          if (formik && formikRef) {
            formikRef.current = {
              submitForm: formik.submitForm,
            };
          }
        }}
      >
        {({ setFieldValue, values, errors, touched, setFieldTouched, dirty }) => {
          useEffect(() => {
            if (onDirtyChange) onDirtyChange(dirty);
          }, [dirty, onDirtyChange]);
          return (
            <div className=" md:w-[100%] rounded-lg bg-white xs1:pb-[20px] pb-[10px]">
              <Form className="profile-modal">
                {/* <p className="text-secondary-100 2xl:text-[25px] lg:text-lg md:text-lg xss:text-sm font-semibold mb-5 xss:mb-3">
                  {t("COMMON.DATE.RANGE")}
                </p> */}
                {(!type || isEventFilter) ? (
                  // When type is hidden, show start date, end date, status in one row
                  <div className="flex gap-6 xs1:block selectfiled">
                    <div className={`block ${isEventFilter ? 'w-[33%]' : 'w-[50%]'} mobilescreen:w-[100%]`}>
                      <BirthDateField
                        name="startDate"
                        label={t("COMMON.START.DATE")}
                        rmdpClassname="placeholder-primary-5 xs:pb-0"
                      />
                    </div>
                    <div className={`block ${isEventFilter ? 'w-[33%]' : 'w-[50%]'} mobilescreen:w-[100%]`}>
                      <BirthDateField
                        name="endDate"
                        label={t("COMMON.END.DATE")}
                        rmdpClassname="placeholder-primary-5 xs:pb-0"
                      />
                    </div>
                    {isEventFilter && (
                      <div className="block w-[33%] mobilescreen:w-[100%]">
                        <SelectInput
                          name="status"
                          label={t("COMMON.SELECT.STATUS")}
                          options={OpportunityStatus.map((g) => ({
                            label: selectedLanguage === "ar" ? g.name_ar : g.name_en,
                            value: g.value,
                          }))}
                          onChange={(selectedOption) =>
                            setFieldValue("status", selectedOption?.value || "")
                          }
                        />
                      </div>
                    )}
                  </div>
                ) : (
                  // Original layout when type is visible
                  <>
                    <div className="flex gap-2 xss:block ">
                      <BirthDateField
                        name="startDate"
                        label={t("COMMON.START.DATE")}
                        rmdpClassname="placeholder-primary-5 xs:pb-0"
                      />
                      <BirthDateField
                        name="endDate"
                        label={t("COMMON.END.DATE")}
                        rmdpClassname="placeholder-primary-5 xs:pb-0"
                      />
                    </div>

                    <div className="flex mobilescreen:block gap-2 xs:block selectfiled">
                      <div className={`block ${activeTab === "organized" ? "w-[100%]" : "w-[50%]"} mobilescreen:w-[100%]`}>
                        <SelectInput
                          name="opportunity_type"
                          label={t("COMMON.SELECT.TYPE")}
                          options={options}
                          onChange={(selectedOption) =>
                            setFieldValue("opportunity_type", selectedOption?.value || "")
                          }
                        />
                      </div>
                      {activeTab !== "organized" && (
                        <div className="block w-[50%] mobilescreen:w-[100%]">
                          <SelectInput
                            name="opportunity_status"
                            label={t("COMMON.SELECT.STATUS")}
                            options={OpportunityStatus.map((g) => ({
                              label: selectedLanguage === "ar" ? g.name_ar : g.name_en,
                              value: g.value,
                            }))}
                            onChange={(selectedOption) =>
                              setFieldValue("opportunity_status", selectedOption?.value || "")
                            }
                          />
                        </div>
                      )}
                    </div>
                  </>
                )}
                <div className={`modal_intrest_tag ${(!type || isEventFilter) ? 'w-full' : ''}`}>
                  {/* <p className="text-secondary-100 2xl:text-[25px] lg:text-lg md:text-lg xss:text-sm font-semibold mb-5 xss:mb-3 mobilescreen:mt-4">
                    {t("COMMON.TAGS")}
                  </p> */}
                  <InterestTagsInput
                    name="tags"
                    label={t("COMMON.TAGS")}
                    setFieldValue={setFieldValue}
                    values={values.tags}
                    setFieldTouched={setFieldTouched}
                    errors={errors.tags}
                    notTransparent={true}
                    touched={touched.tags}
                  />
                </div>
              </Form>
            </div>
          );
        }}
      </Formik>
    </>
  );
}

export default FilterForm;
