import Select from "react-select"; // Ensure you have react-select installed
import { Formik, Form } from "formik";
import { Categories } from "../../data/Constants"; // Import categories constant
import { useTranslation } from "react-i18next";
import { InterestTagsInput } from "../../components/Inputs/InterestTagsInput";
import BirthDateField from "../../components/Inputs/BirthDateField";
interface OpportunitiesFilterModalProps {
  onApply: (filters: {
    startDate: string;
    endDate: string;
    type: string;
    tags: string[];
  }) => void;
  initialValues?: OpportunitiesFiltersData;
}

export interface OpportunitiesFiltersData {
  startDate: string;
  endDate: string;
  type: string;
  tags: string[];
}

function OpportunitiesFilterModal({
  onApply,
  initialValues,
}: OpportunitiesFilterModalProps) {
  const { t } = useTranslation();

  const defaultValues: OpportunitiesFiltersData = {
    startDate: "",
    endDate: "",
    tags: [],
    type: "",
  };

  return (
    <Formik
      initialValues={initialValues || defaultValues}
      onSubmit={(values) => {
        onApply(values); // Pass the form values to the parent
      }}
    >
      {({ setFieldValue, values, errors, touched, setFieldTouched }) => (
        <div className="md:w-[100%] rounded-lg bg-white pb-[50px] filtermodal ">
          <Form>
            <p className="text-secondary-100 lg:text-lg text-[25px] font-semibold pb-5 mobilescreen:pb-2 xss:text-sm ">
              {t("COMMON.DATE.RANGE")}
            </p>
            <div className="bordclr grid grid-cols-2 mobilescreen:grid-cols-1 md:grid-cols-2 gap-6  mobilescreen:gap-0 relative pb-7 mobilescreen:pb-0">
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
            <div className="selectfiled pb-7 mobilescreen:pb-4">
              <p className="text-secondary-100 lg:text-lg text-[25px] font-semibold pb-5 mobilescreen:pb-2 xss:text-sm">
                {t("COMMON.TYPE")}
              </p>
              <Select
                className="w-full"
                options={Categories.map((g) => ({
                  label: g.name_en,
                  value: String(g.id),
                }))}
                name="type"
                placeholder={t("COMMON.SELECT.TYPE")}
                onChange={() => {
                  // Update Formik field manually since react-select isn't natively handled by Formik
                  document.dispatchEvent(new Event("input", { bubbles: true }));
                }}
              />
            </div>
            <div className="modal_intrest_tag">
              <p className="text-secondary-100 text-[25px] lg:text-lg font-semibold mb-5 mobilescreen:mb-2 xss:text-sm">
                {t("COMMON.TAGS")}
              </p>
              <InterestTagsInput
                name="tags"
                label={t("COMMON.ENTER_TAGS")}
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
      )}
    </Formik>
  );
}

export default OpportunitiesFilterModal;
