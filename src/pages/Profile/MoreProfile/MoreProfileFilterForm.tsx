import { Formik, Form } from "formik";
import { MoreProfileCategories } from "../../../data/Constants";
import { useTranslation } from "react-i18next";
import { useLanguage } from "../../../context/LanguageContext";
import SelectInput from "../../../components/Inputs/SelectInput";
import Input from "../../../components/Inputs/Input";
import { useEffect } from "react";

export interface MoreProfileFilters {
  name: string;
  nickname: string;
  user_type: string;
}

interface MoreProfileFilterFormProps {
  onApply: (filters: MoreProfileFilters) => void;
  initialValues: MoreProfileFilters;
  onDirtyChange?: (dirty: boolean) => void;
  hideUserType?: boolean;
}

function MoreProfileFilterForm({
  onApply,
  initialValues,
  onDirtyChange,
  hideUserType = false,
}: MoreProfileFilterFormProps) {
  const { t } = useTranslation();
  const { selectedLanguage } = useLanguage();

  return (
    <Formik
      initialValues={initialValues}
      onSubmit={(values) => {
        onApply(values); // Pass the form values to the parent
      }}
      enableReinitialize
    >
      {({ setFieldValue, dirty }) => {
        useEffect(() => {
          if (onDirtyChange) onDirtyChange(dirty);
        }, [dirty, onDirtyChange]);
        return (
          <div className="md:w-[100%] rounded-lg bg-white pb-[20px] xsl:pb-[36px] md:pb-[36px] xss:pb-[0px]">
            <Form>
              <div className={`grid grid-cols-1 gap-6 mobilescreen:gap-[0px] relative 2xl:pb-7 pb-4 ${hideUserType ? 'md:grid-cols-2' : 'md:grid-cols-3'}`}>
                <div>
                  {/* <p className="text-secondary-100 2xl:text-[25px] lg:text-lg md:text-lg xss:text-sm font-semibold mb-[8px] mobilescreen:mb-2">
                    {t("COMMON.NAME")}
                  </p> */}
                  <Input
                    name="name"
                    label={t("COMMON.ENTER.NAME")}
                    type="text"
                    customClass="custom-border-input"
                  />
                </div>
                <div>
                  {/* <p className="text-secondary-100 2xl:text-[25px] lg:text-lg md:text-lg xss:text-sm font-semibold mb-[8px] mobilescreen:mb-2">
                    {t("COMMON.NICKNAME")}
                  </p> */}
                  <Input
                    name="nickname"
                    label={t("COMMON.NICKNAME")}
                    type="text"
                    customClass="custom-border-input"
                  />
                </div>
                {!hideUserType && (
                  <div>
                    {/* <p className="text-secondary-100 2xl:text-[25px] lg:text-lg md:text-lg xss:text-sm font-semibold mb-[8px] mobilescreen:mb-2">
                      {t("COMMON.TYPE")}
                    </p> */}
                    <SelectInput
                      name="user_type"
                      label={t("COMMON.SELECT.TYPE")}
                      options={MoreProfileCategories.map((g) => ({
                        label: selectedLanguage === "ar" ? g.name_ar : g.name_en,
                        value: g.value,
                      }))}
                      onChange={(selectedOption) =>
                        setFieldValue("user_type", selectedOption?.value || "")
                      }
                      className="custom-select-input"
                    />
                  </div>
                )}
              </div>
            </Form>
          </div>
        );
      }}
    </Formik>
  );
}

export default MoreProfileFilterForm;
