import { Formik, Form } from "formik";
import { TypeOfThoughts } from "../../../data/Constants"; // Import categories constant
import { useTranslation } from "react-i18next";
import Input from "../../../components/Inputs/Input";
import SelectInput from "../../../components/Inputs/SelectInput";
import { useLanguage } from "../../../context/LanguageContext";
import BirthDateField from "../../../components/Inputs/BirthDateField";
import { useEffect } from "react";
import * as Yup from "yup";
import { InterestTagsInput } from "../../../components/Inputs/InterestTagsInput";

interface CommunityFilterModalProps {
  onApply: (filters: {
    name: string;
    startDate: string;
    endDate: string;
    type: string;
  }) => void;
  initialValues?: CommunityFiltersData;
  onDirtyChange?: (dirty: boolean) => void;
}

export interface CommunityFiltersData {
  name: string;
  startDate: string;
  endDate: string;
  type: string;
  tags?: string[];
}

function CommunityFilterModal({
  onApply,
  initialValues,
  onDirtyChange,
}: CommunityFilterModalProps) {
  const { t } = useTranslation();
  const { selectedLanguage } = useLanguage();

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

  const defaultValues: CommunityFiltersData = {
    name: "",
    startDate: "",
    endDate: "",
    type: "",
    tags: [],
  };

  return (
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
          <div className="md:w-[100%] rounded-lg bg-white filtermodal dropborder xss:pb-[20px] pb-[10px]">
            <Form className="community-modal">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mobilescreen:gap-0 relative">
                <div>
                  {/* <p className="text-secondary-100 2xl:text-[25px] lg:text-lg md:text-lg xss:text-sm font-semibold mb-5 mobilescreen:mb-3">
                    {t("COMMON.USER_NAME")}
                  </p> */}
                  <Input name="name" label={t("COMMON.ENTER.NAME")} type="text" customClass="custom-border-input"/>
                </div>
                <div className="selectfiled ">
                  {/* <p className="text-secondary-100 2xl:text-[25px] lg:text-lg md:text-lg xss:text-sm font-semibold pb-5 mobilescreen:pb-3 ">
                    {t("COMMON.TYPE_OF_TOUGHT")}
                  </p> */}
                  <SelectInput
                    name="type"
                    label={t("COMMON.SELECT.TYPE")}
                    options={TypeOfThoughts.map((g) => ({
                      label: selectedLanguage === "ar" ? g.name_ar : g.name_en,
                      value: g.value,
                    }))}
                    onChange={(selectedOption) =>
                      setFieldValue("type", selectedOption?.value || "")
                    }
                    isModal
                  />
                </div>
              </div>
              <div className="">
                {/* <p className="text-secondary-100 2xl:text-[25px] lg:text-lg md:text-lg xss:text-sm font-semibold pb-5 mobilescreen:pb-3 ">
                  {t("COMMON.DATE.RANGE")}
                </p> */}
                <div className="flex xss:flex-col xss:gap-0 gap-6 daterange">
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
            </Form>
          </div>
        );
      }}
    </Formik>
  );
}

export default CommunityFilterModal;
