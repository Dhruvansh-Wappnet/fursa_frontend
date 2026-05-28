import { Formik, Form } from "formik";
import * as Yup from "yup";
import { Categories } from "../../../data/Constants"; // Import gender constant
import { Status } from "../../../data/Constants"; // Import gender constant
import { useTranslation } from "react-i18next";
import { useLanguage } from "../../../context/LanguageContext";
import SelectInput from "../../../components/Inputs/SelectInput";
import BirthDateField from "../../../components/Inputs/BirthDateField";

function FilterForm() {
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
  return (
    <>
      <Formik
        initialValues={{
          firstName: "",
          lastName: "",
          email: "",
          password: "",
          mobile: "",
          nickname: "",
          birth: "",
          gender: "",
        }}
        validationSchema={validationSchema}
        onSubmit={(values) => {
          console.log("Form Submitted:", values);
        }}
      >
        {({ setFieldValue }) => (
          <div className=" md:w-[100%] rounded-lg bg-white pb-[50px]">
            <Form>
              <p className="text-secondary-100 2xl:text-[25px] lg:text-lg md:text-lg xss:text-sm font-semibold mb-5 xxs:mb-3">
                {t("COMMON.DATE.RANGE")}
              </p>
              <div className="flex gap-6 xss:block xss:gap-0">
                <BirthDateField
                  name="dob"
                  label={t("COMMON.START.DATE")}
                  rmdpClassname="placeholder-primary-5 xs:pb-4"
                  maxDate={new Date()}
                />
                <BirthDateField
                  name="dob"
                  label={t("COMMON.END.DATE")}
                  rmdpClassname="placeholder-primary-5 xs:pb-4"
                  maxDate={new Date()}
                />
              </div>

              <div className="flex mobilescreen:block gap-6 xs:block selectfiled">
                <div className="block  w-[50%] mobilescreen:w-[100%]">
                  <p className="text-secondary-100 2xl:text-[25px] lg:text-lg md:text-lg xss:text-sm font-semibold mb-5">
                    {t("COMMON.SELECT.CATEGORIES")}
                  </p>
                  <SelectInput
                    name="categories"
                    label={t("COMMON.SELECT.CATEGORIES")}
                    options={Categories.map((g) => ({
                      label: selectedLanguage === "ar" ? g.name_ar : g.name_en,
                      value: g.name_en.toLowerCase(),
                    }))}
                    onChange={(selectedOption) =>
                      setFieldValue("categories", selectedOption?.value || "")
                    }
                  />
                </div>
                {/* Gender Select Field */}
                <div className="block w-[50%] mobilescreen:w-[100%]">
                  <p className="text-secondary-100 2xl:text-[25px] lg:text-lg md:text-lg xss:text-sm font-semibold mb-5 mobilescreen:mt-4">
                    {t("COMMON.SELECT.STATUS")}
                  </p>
                  <SelectInput
                    name="status"
                    label={t("COMMON.SELECT.STATUS")}
                    options={Status.map((g) => ({
                      label: selectedLanguage === "ar" ? g.name_ar : g.name_en,
                      value: g.name_en.toLowerCase(),
                    }))}
                    onChange={(selectedOption) =>
                      setFieldValue("status", selectedOption?.value || "")
                    }
                  />
                </div>
              </div>
            </Form>
          </div>
        )}
      </Formik>
    </>
  );
}

export default FilterForm;
