// import React from "react";
import { Badge } from "../../../components/UI/badge";
import facebook from "../../../assets/profile/facebook.svg";
import instagram from "../../../assets/profile/instagram.svg";
import linkdin from "../../../assets/profile/linkdin.svg";
import whtsapp from "../../../assets/profile/whatsapp.svg";
import twitter from "../../../assets/profile/twitter.svg";
import clockicn from "../../../assets/profile/statistics/n_Volunteerhours.svg";
import organizedicn from "../../../assets/profile/statistics/n_volunteer_organization.svg";
import sponsoredbyus from "../../../assets/profile/statistics/n_sponseredbyus.svg";
import internshipicn from "../../../assets/profile/statistics/n_learnServeicn.svg";
import { useTranslation } from "react-i18next";
import Title from "../../../components/Title";
import { convertDecimalHoursToDisplay } from "../../../utils/timeUtils";

interface BackgroundInformationProps {
  company_name: string;
  sector_display: {
    id: number;
    choice_type: string;
    value_en: string;
    value_ar: string;
  } | null;
  interests: {
    id: number;
    value_en: string;
    value_ar: string;
  }[];
  instagram_link: string | null;
  facebook_link: string | null;
  whatsapp_link: string | null;
  linkedin_link: string | null;
  twitter_link: string | null;
  isVolunteerTeam?: boolean;
  organization_hours?: number | null;
  learn_opportunity_organized?: number | null;
  vol_opportunity_organized?: number | null;
  sponsored_count?: number | null;
}

function BackgroundInformation({
  company_name,
  sector_display,
  interests,
  instagram_link,
  facebook_link,
  whatsapp_link,
  linkedin_link,
  twitter_link,
  isVolunteerTeam = false,
  organization_hours,
  learn_opportunity_organized,
  vol_opportunity_organized,
  sponsored_count,
}: BackgroundInformationProps) {
  const { t, i18n } = useTranslation();
  const currentLanguage = i18n.language;

  return (
    <>
      <div className="2xl:px-5 px-3 mobilescreen:px-[13px] 2xl:pt-[70px] laptopmain:2xl:pt-[40px] lg:pt-[40px] md:pt-[40px] pt-[40px]">
        <div className="lg:flex md:block gap-8 mb-12">
          {/* Background Info */}
          <div className="2xl:w-1/2 laptopmain:w-1/2 lg:w-full mobilescreen:w-full">
            <h2 className="flex">
              <Title text={t("COMMON.ABOUT.ME")} variant="default" />
            </h2>
            <div className="lg:w-[80%]">
              <div className="pb-5 items-center">
                <h3 className="font-bold inline-block text-primary-5 text-lg laptopmain:text-xl xss:text-base">
                  {t("COMMON.COMPANYNAME")} :
                </h3>
                <span className="text-primary-5 text-lg xss:text-base">
                  {company_name}
                </span>
              </div>

              {sector_display && (
                <div className="pb-5 items-center">
                  <h3 className="font-bold inline-block text-primary-5 text-lg laptopmain:text-xl xss:text-base">
                    {t("COMMON.SECTOR")} :
                  </h3>
                  <span className="text-primary-5 text-lg xss:text-base">
                    {currentLanguage === "en"
                      ? sector_display.value_en
                      : sector_display.value_ar}
                  </span>
                </div>
              )}

              {interests && interests.length > 0 && (
                <div className="flex flex-wrap gap-2 pb-5 items-start flex-col ">
                  <div>
                    <h3 className="text-primary-5 font-bold text-lg mobilescreen:text-[16px] ">
                      {t("COMMON.INTEREST")}
                    </h3>
                  </div>
                  <div className="flex flex-wrap gap-2  items-center rounded-[20px] border border-[#29246D] py-[12px] px-[17px]">
                    {interests.map((interest) => (
                      <Badge
                        key={interest.id}
                        variant="outline"
                        className="bg-[#eaeaf1] text-primary-5 rounded-full px-4 py-2 font-normal xss:text-base"
                      >
                        {currentLanguage === "en"
                          ? interest.value_en
                          : interest.value_ar}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {instagram_link ||
                facebook_link ||
                whatsapp_link ||
                linkedin_link ||
                twitter_link ? (
                <div className="pb-5 items-center">
                  <h3 className="font-bold inline-block text-primary-5 text-lg  laptopmain:text-xl xss:text-base ">
                    {t("COMMON.SOCIAL_MEDIA")}
                  </h3>
                  <div className="mt-3 flex gap-3 lg:pb-0 md:pb-11 pb-11">
                    {facebook_link && (
                      <a
                        href={facebook_link}
                        target="_blank"
                        className="text-primary-5"
                      >
                        <img className="w-[31px] h-[31px]" src={facebook} />
                      </a>
                    )}
                    {twitter_link && (
                      <a
                        href={twitter_link}
                        target="_blank"
                        className="text-primary-5"
                      >
                        <img className="w-[31px] h-[31px]" src={twitter} />
                      </a>
                    )}
                    {whatsapp_link && (
                      <a
                        href={whatsapp_link}
                        target="_blank"
                        className="text-primary-5"
                      >
                        <img className="w-[31px] h-[31px]" src={whtsapp} />
                      </a>
                    )}
                    {instagram_link && (
                      <a
                        href={instagram_link}
                        target="_blank"
                        className="text-primary-5"
                      >
                        <img className="w-[31px] h-[31px]" src={instagram} />
                      </a>
                    )}
                    {linkedin_link && (
                      <a
                        href={linkedin_link}
                        target="_blank"
                        className="text-primary-5"
                      >
                        <img className="w-[31px] h-[31px]" src={linkdin} />
                      </a>
                    )}
                  </div>
                </div>
              ) : null}
            </div>
          </div>

          {/* Statistics */}
          <div
            className={`laptopmain:w-[80%] w-full ${isVolunteerTeam ? "2xl:w-[70%]" : "2xl:w-[45%]"
              }`}
          >
            <h2 className="flex">
              <Title text={t("COMMON.ACHIEVEMENT")} variant="default" />
            </h2>
            {!isVolunteerTeam ? (
              <>
                {" "}
                <div className="grid grid-cols-2 xss:grid-cols-1 gap-[30px] xss:gap-5">
                  {/* Card 1 */}
                  <div className="xl:h-[210px] lg:h-[210px] md:h-[210px] msscreen1:h-[215px] miniscreen10:h-[210px] xss3:h-[230px] border-[3px] border-primary-501 p-4 items-center flex flex-col shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)] rounded-tl-none rounded-tr-[40px] rounded-bl-[40px] rounded-br-[40px]">
                    <img
                      className="h-[60px] mb-2"
                      src={clockicn}
                      alt="Volunteer hours"
                    />
                    <h3 className="text-[30px] font-bold text-primary-501">
                      {convertDecimalHoursToDisplay(organization_hours)}
                    </h3>
                    <p className="text-primary-501 font-semibold 2xl:text-base lg:text-sm pt-2 h-[60px]">
                      {t("COMMON.VOLUNTEER_HOURS-")}
                    </p>
                  </div>

                  {/* Card 2 */}
                  <div className="xl:h-[210px] lg:h-[210px] md:h-[210px] msscreen1:h-[215px] miniscreen10:h-[210px] xss3:h-[230px] shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)] border-[3px] border-primary-502 p-4 items-center flex flex-col rounded-tl-none rounded-tr-[40px] rounded-bl-[40px] rounded-br-[40px]">
                    <div className="flex flex-col items-center">
                      <img
                        className="h-[60px] mb-2"
                        src={organizedicn}
                        alt="Volunteer opportunities"
                      />
                      <h3 className="text-[30px] font-bold text-primary-502">
                        {vol_opportunity_organized || 0}
                      </h3>
                      <p className="text-primary-502 font-semibold 2xl:text-base lg:text-sm pt-2 text-center h-[60px]">
                        {t("COMMON.VOLUNTEER_OPPORTUNITIES-")}
                        {/* {t("COMMON.VOLUNTEER-")} <br />{" "}
                        {t("COMMON.OPPORTUNITIES.ORGANIZED-")} */}
                      </p>
                    </div>
                  </div>

                  {/* Card 3 */}
                  <div className="xl:h-[210px] lg:h-[210px] md:h-[210px] msscreen1:h-[215px] miniscreen10:h-[210px] xss3:h-[230px] border-[3px] border-primary-503 p-4 items-center flex flex-col shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)] rounded-tl-none rounded-tr-[40px] rounded-bl-[40px] rounded-br-[40px]">
                    <div className="flex flex-col items-center">
                      <img
                        className="h-[60px] mb-2"
                        src={internshipicn}
                        alt="Certificate"
                      />
                      <h3 className="text-[30px] font-bold text-primary-503 text-center">
                        {learn_opportunity_organized || 0}
                      </h3>
                      <p className="text-primary-503 font-semibold 2xl:text-base lg:text-sm pt-2 text-center h-[60px]">
                        {t("COMMON.OPPORTUNITIESORGANIZED--")}
                        {/* {t("COMMON.LEARNSERVE-")}
                        <br />
                        {t("COMMON.OPPORTUNITIESORGANIZED--")} */}
                      </p>
                    </div>
                  </div>

                  {/* Card 4 */}
                  <div className="xl:h-[210px] lg:h-[210px] md:h-[210px] msscreen1:h-[215px] miniscreen10:h-[210px] xss3:h-[230px] border-[3px] border-primary-504 p-4 items-center flex flex-col rounded-lg shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)] rounded-tl-none rounded-tr-[40px] rounded-bl-[40px] rounded-br-[40px]">
                    <div className="flex flex-col items-center">
                      <img
                        className="h-[60px] mb-2"
                        src={sponsoredbyus}
                        alt="Opportunities organized"
                      />
                      <h3 className="text-[30px] font-bold text-primary-504">
                        {sponsored_count || 0}
                      </h3>
                      <p className="text-primary-504 font-semibold 2xl:text-base lg:text-sm pt-2 text-center h-[60px]">
                        {t("COMMON.SPONSERED.ORGANIZED")}
                      </p>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="grid 2xl:grid-cols-3 lg:grid-cols-2 md:grid-cols-3 mobilescreen:grid-cols-1 gap-[30px] mobilescreen:gap-5">
                  {/* Card 1 */}
                  <div className="xl:h-[210px] lg:h-[210px] md:h-[230px] msscreen1:h-[215px] miniscreen10:h-[230px] xss3:h-[230px] border-[3px] border-primary-501 p-4 items-center flex flex-col shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)] rounded-tl-none rounded-tr-[40px] rounded-bl-[40px] rounded-br-[40px]">
                    <img
                      className="h-[60px] mb-2"
                      src={clockicn}
                      alt="Volunteer hours"
                    />
                    <h3 className="text-[30px] font-bold text-primary-501">
                      {convertDecimalHoursToDisplay(organization_hours)}
                    </h3>
                    <p className="text-primary-501 font-semibold 2xl:text-base lg:text-sm pt-2 ">
                      {t("COMMON.VOLUNTEER_HOURS-")}
                    </p>
                  </div>

                  {/* Card 2 */}
                  <div className="xl:h-[210px] lg:h-[210px] md:h-[230px] msscreen1:h-[215px] miniscreen10:h-[230px] xss3:h-[230px] shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)] border-[3px] border-primary-502 p-4 items-center flex flex-col rounded-tl-none rounded-tr-[40px] rounded-bl-[40px] rounded-br-[40px]">
                    <div className="flex flex-col items-center">
                      <img
                        className="h-[60px] mb-2"
                        src={organizedicn}
                        alt="Volunteer opportunities"
                      />
                      <h3 className="text-[30px] font-bold text-primary-502">
                        {vol_opportunity_organized || 0}
                      </h3>
                      <p className="text-primary-502 font-semibold 2xl:text-base lg:text-sm pt-2 text-center ">
                        {t("COMMON.VOLUNTEER_OPPORTUNITIES-")}
                        {/* {t("COMMON.VOLUNTEER-")} <br />{" "}
                        {t("COMMON.OPPORTUNITIES.ORGANIZED-")} */}
                      </p>
                    </div>
                  </div>

                  {/* Card 3 */}
                  <div className="xl:h-[210px] lg:h-[210px] md:h-[230px] msscreen1:h-[215px] miniscreen10:h-[230px] xss3:h-[230px] border-[3px] border-primary-503 p-4 items-center flex flex-col shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)] rounded-tl-none rounded-tr-[40px] rounded-bl-[40px] rounded-br-[40px]">
                    <div className="flex flex-col items-center">
                      <img
                        className="h-[60px] mb-2"
                        src={internshipicn}
                        alt="Certificate"
                      />
                      <h3 className="text-[30px] font-bold text-primary-503 text-center">
                        {learn_opportunity_organized || 0}
                      </h3>
                      <p className="text-primary-503 font-semibold 2xl:text-base lg:text-sm pt-2 text-center ">
                        {t("COMMON.OPPORTUNITIESORGANIZED--")}
                        {/* {t("COMMON.LEARNSERVE-")}
                        <br />
                        {t("COMMON.OPPORTUNITIESORGANIZED-")} */}
                      </p>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export default BackgroundInformation;
