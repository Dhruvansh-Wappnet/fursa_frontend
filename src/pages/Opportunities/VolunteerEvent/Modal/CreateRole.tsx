import { Formik, Form } from "formik";
import { useTranslation } from "react-i18next";
import ModalInput from "../../../../components/Inputs/Modalinput";
import ModalTextarea from "../../../../components/Inputs/ModalTextarea";

function CreateRole() {
  const { t } = useTranslation();

  return (
    <Formik
      initialValues={{}}
      onSubmit={(values) => {
        console.log("Form Submitted:", values);
      }}
    >
      {() => (
        <div className="md:w-[100%] rounded-lg bg-white pb-[50px] filtermodal">
          <Form>
            <div className="grid grid-cols-2 md:grid-cols-2 gap-6 relative selectfiled">
              <div>
                <p className="text-secondary-100 2xl:text-[25px] lg:text-lg md:text-lg xss:text-sm font-semibold pb-5">
                  {t("ROLE.ENTER_ROLE")}
                </p>
                <ModalInput name="phoneNumber" type="tel" />
              </div>
              <div>
                <p className="text-secondary-100 2xl:text-[25px] lg:text-lg md:text-lg xss:text-sm font-semibold pb-5">
                  {t("ROLE.ENTER_PARTICIPANT_NEEDED")}
                </p>
                <ModalInput name="phoneNumber" type="tel" />
              </div>
            </div>
            <div>
              <p className="text-secondary-100 2xl:text-[25px] lg:text-lg md:text-lg xss:text-sm font-semibold pb-5">
                {t("ROLE.ENTER_INSTRUCTION")}
              </p>
              <ModalTextarea name="why_interested" />
            </div>
          </Form>
        </div>
      )}
    </Formik>
  );
}

export default CreateRole;
