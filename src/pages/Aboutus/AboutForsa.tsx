import { useTranslation } from "react-i18next";
import arrow from "../../assets/sponser/Doublearrow.svg";
import Title from "../../components/Title";
import { useLanguage } from "../../context/LanguageContext";

export default function AboutForsa() {
  const { t } = useTranslation();
  const { selectedLanguage } = useLanguage();

  const goals = [
    t("ABOUT.GOALS.EMPOWER_INDIVIDUALS"),
    t("ABOUT.GOALS.SUPPORT_ORGANIZATIONS"),
    t("ABOUT.GOALS.FOSTER_COLLABORATION"),
    t("ABOUT.GOALS.BUILD_DATABASE"),
  ];

  return (
    <div className="2xl:w-[75%] 2xl:px-5 px-3 mobilescreen:px-[13px] laptopmain:w-[83%] laptop:w-[78%] laptopitm:w-[85%] lg:w-[90%]  md:w-[85%]  w-[90%]  mx-auto 2xl:pb-[70px] pb-[40px] relative">
      <h1 className="">
        <Title text={t("ABOUT.TITLE")} variant="default" />
      </h1>
      <div className="space-y-8 xss:space-y-5">
        <div>
          <h2 className="2xl:text-[30px] xss:text-base text-[24px] font-bold text-primary-600 mb-7 xss:mb-2">
            {t("ABOUT.WHO_WE_ARE.TITLE")}
          </h2>
          <p className="text-secondary-100 2xl:text-xl text-lg leading-8  xss:text-sm xss:leading-7">
            {t("ABOUT.WHO_WE_ARE.DESCRIPTION")}
          </p>
        </div>

        <div>
          <h2 className="2xl:text-[30px]  xss:text-base text-[24px] font-bold text-primary-10 mb-7 xss:mb-2">
            {t("ABOUT.VISION.TITLE")}
          </h2>
          <p className="text-secondary-100 2xl:text-xl text-lg leading-8 xss:text-sm xss:leading-7">
            {t("ABOUT.VISION.DESCRIPTION")}
          </p>
        </div>

        <div>
          <h2 className="2xl:text-[30px]  xss:text-base text-[24px] font-bold text-primary-300 mb-7 xss:mb-2">
            {t("ABOUT.MISSION.TITLE")}
          </h2>
          <p className="text-secondary-100 2xl:text-xl text-lg leading-8 xss:text-sm xss:leading-7">
            {t("ABOUT.MISSION.DESCRIPTION")}
          </p>
        </div>

        <div>
          <h2 className="2xl:text-[30px]  xss:text-base text-[24px] font-bold text-primary-501 mb-7 xss:mb-2">
            {t("ABOUT.GOALS.TITLE")}
          </h2>
          <ul className="space-y-2">
            {goals.map((goal, index) => (
              <li key={index} className="flex items-start gap-4">
                <img
                  src={arrow}
                  className={`${selectedLanguage === "ar" ? "rotate-rtl" : ""}`}
                />
                <span className="text-secondary-100 2xl:text-xl text-lg pb-5 xss:text-sm xss:leading-5">
                  {goal}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
