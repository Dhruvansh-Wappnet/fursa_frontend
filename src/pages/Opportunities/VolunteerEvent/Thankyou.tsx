import Banner from "../../Homepage/Banner";
import Title from "../../../components/Title";
import { useTranslation } from "react-i18next";
import { useLanguage } from "../../../context/LanguageContext";
import { useLocation } from "react-router-dom";
import { formatSingleDate } from "../../../helpers/HelperFunctions";
import { useEffect, useRef } from "react";

function Thankyou() {
  const { t } = useTranslation();
  const { selectedLanguage } = useLanguage();
  const location = useLocation();
  const { title_ar, title_en, start_date, isInPerson = false, islearnserve = false } = location?.state ?? {};
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (contentRef.current) {
        const offset = 300; // Adjust based on your header height
        const elementPosition = contentRef.current.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({
          top: elementPosition - offset,
          behavior: "smooth",
        });
      }
    }, 100); // Small delay for content rendering

    return () => clearTimeout(timer);
  }, []);

  console.log("Title:", title_ar, title_en);

  return (
    <>
      <Banner />
      <div>
        <div className="2xl:w-[880px] laptopmain:w-[1300px] laptop:w-[1359px] lg:w-[90%] 2xl:pb-[70px] pb-[40px] w-[90%] mx-auto pt-0">
          <h2 ref={contentRef} className="flex justify-center mobilescreen:justify-center">
            <Title text={t("COMMON.THANK_YOU")} variant="default" />
          </h2>
          <div className="text-start">
            <p className="text-primary-5 text-lg mobilescreen:text-base 2xl:pb-7 pb-4">
              {t("COMMON.THANKYOU.DETAIL1")}{" "}
              {/* {selectedLanguage === "ar" ? title_ar : title_en}{" "} */}
              {/* {t("COMMON.ON")}{" "} */}
              {start_date ? formatSingleDate(start_date, selectedLanguage, t) : " "}
            </p>
            {/* <p className="text-primary-5 text-lg mobilescreen:text-base 2xl:pb-7 pb-4">
              {t("COMMON.THANKYOU.DETAIL2")}
            </p> */}
            {islearnserve && !isInPerson && (
              <p className="text-primary-5 text-lg mobilescreen:text-base 2xl:pb-7 pb-4">
                {t("COMMON.THANKYOU.DETAIL4")}
              </p>
            )}
            {!islearnserve && (
              <p className="text-primary-5 text-lg mobilescreen:text-base 2xl:pb-7 pb-4">
                {t("COMMON.THANKYOU.DETAIL3")}
              </p>
            )}
          </div>

          <div className="font-bold text-primary-5 text-[25px] 2xl:pt-8 pt-4 mobilescreen:pt-6">
            {t("COMMON.FORSA_TEAM")}
          </div>
        </div>
      </div>
    </>
  );
}

export default Thankyou;