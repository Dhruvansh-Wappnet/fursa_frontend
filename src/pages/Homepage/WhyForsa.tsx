import Workshopsbuilding from "../../assets/homepage/Workshopsbuilding.svg";
import volunteer_recognition from "../../assets/homepage/volunteer_recognition.svg";
import Smartattendancetracking from "../../assets/homepage/smartwatch.svg";
import opportunity_matching from "../../assets/homepage/opportunity_matching.svg";
import community_engagement from "../../assets/homepage/community.svg";
import { useTranslation } from "react-i18next";

const WhyForsa = () => {
  const { t } = useTranslation();
  const features = [
    {
      id: 1,
      icon: volunteer_recognition,
      title: t("COMMON.VOLUNTEER_RECOGNITION"),
    },
    {
      id: 2,
      icon: opportunity_matching,
      title: t("COMMON.OPPORTUNITY_MATCHING"),
    },
    {
      id: 3,
      icon: community_engagement,
      title: t("COMMON.COMMUNITY_ENGAGEMENT"),
    },
    {
      id: 4,
      icon: Smartattendancetracking,
      title: t("COMMON.SMART_ATTENDANCE_TRACKING"),
    },
    {
      id: 5,
      icon: Workshopsbuilding,
      title: t("COMMON.WORKSHOPS_SKILL_BUILDING"),
    },
  ];

  return (
    <div className="bg-[#FAF8F8] 2xl:py-[70px] laptopmain:py-[50px] laptop:py-[40px] lg:py-[40px] py-[40px]">
      <div className="2xl:w-[75%] laptopmain:w-[83%] laptop:w-[78%] laptopitm:w-[85%] lg:w-[90%]  md:w-[85%]  w-[90%]  mx-auto text-center">
        {/* Heading */}
        <h2 className="text-[24px] 2xl:text-[50px] lg:text-[32px] md:text-[38px] font-bold mb-[25px] 2xl:mb-[50px] lg:mb-[24px] md:mb-[50px] text-primary-5">
          {t("COMMON.WHY")}{" "}
          <span className="text-primary-400">{t("COMMON.FORSA")}</span>
          {t("COMMON.?")}
        </h2>

        {/* Large Screen Layout (Visible on lg and above) */}
        <div className="hidden lg:grid grid-cols-5 gap-6">
          {features.map((feature) => (
            <div key={feature.id} className="flex flex-col items-center">
              <img
                src={feature.icon}
                alt={feature.title}
                className="w-16 h-16 mb-3"
              />
              <p className="text-primary-5 2xl:text-xl laptopmain:text-xl text-[22px] lg:text-[18px] md:text-[16px] font-bold text-center lg:w-[180px]">
                {feature.title}
              </p>
            </div>
          ))}
        </div>

        {/* Mobile & Medium Screen Layout (Visible on md and below) */}
        <div className="block lg:hidden">
          {/* First row: Show first 3 items */}
          <div className="grid grid-cols-3 gap-6 justify-items-center">
            {features.slice(0, 3).map((feature) => (
              <div key={feature.id} className="flex flex-col items-center">
                <img
                  src={feature.icon}
                  alt={feature.title}
                  className="w-16 h-16 mb-3"
                />
                <p className="text-primary-5 text-[22px] md:text-[16px] mobilescreen:text-[14px] font-bold text-center lg:w-[215px]">
                  {feature.title}
                </p>
              </div>
            ))}
          </div>

          {/* Second row: Show last 2 items, centered */}
          <div className="flex justify-center gap-6 xss:gap-0 mt-6">
            {features.slice(3, 5).map((feature) => (
              <div key={feature.id} className="flex flex-col items-center">
                <img
                  src={feature.icon}
                  alt={feature.title}
                  className="w-16 h-16 mb-3"
                />
                <p className="text-primary-5 text-[22px] md:text-[16px] mobilescreen:text-[14px] font-bold text-center lg:w-[215px] mobilescreen:w-[80%]">
                  {feature.title}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default WhyForsa;
