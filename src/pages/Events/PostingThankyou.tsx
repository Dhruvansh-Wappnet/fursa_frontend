import Title from "../../components/Title";
import { useTranslation } from "react-i18next";
import Banner from "../Homepage/Banner";

function PostingThankyou() {
  const { t } = useTranslation();
  return (
    <>
      <Banner />
      <div>
        <div className="2xl:w-[880px] laptopmain:w-[1300px] laptop:w-[1359px] lg:w-[90%] 2xl:pb-[70px] pb-[40px] w-[90%] mx-auto">
          <h2 className="flex justify-center mobilescreen:justify-center">
            <Title text={t("COMMON.THANK_YOU")} variant="default" />
          </h2>
          <div className="text-start">
            <p className="text-primary-5 text-lg mobilescreen:text-base 2xl:pb-7 pb-4">
              {t("COMMON.POSTING.THANKYOU.TITLE1")}
            </p>
            <p className="text-primary-5 text-lg mobilescreen:text-base 2xl:pb-7 pb-4">
              {t("COMMON.POSTING.THANKYOU.TITLE2")}
            </p>
            <p className="text-primary-5 text-lg mobilescreen:text-base 2xl:pb-7 pb-4">
              {t("COMMON.POSTING.THANKYOU.TITLE3")}
            </p>
          </div>

          <div className="font-bold text-primary-5 text-[25px] 2xl:pt-8 pt-4 mobilescreen:pt-6">
            {t("COMMON.FORSA_TEAM")}
          </div>
        </div>
      </div>
    </>
  );
}

export default PostingThankyou;
