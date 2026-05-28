import { Badge } from "../../../components/UI/badge";

import clockicn from "../../../assets/profile/statistics/n_Volunteerhours.svg";
import volunteeropportunities from "../../../assets/profile/statistics/n_VolunteerOpportunities.svg";
// import opportunitiesorganized from "../../../assets/profile/statistics/n_Organizedbyme.svg";
import certificate from "../../../assets/profile/statistics/n_Certificate.svg";
import { useTranslation } from "react-i18next";
import Title from "../../../components/Title";
import facebook from "../../../assets/profile/facebook.svg";
import instagram from "../../../assets/profile/instagram.svg";
import linkdin from "../../../assets/profile/linkdin.svg";
import whtsapp from "../../../assets/profile/whatsapp.svg";
import twitter from "../../../assets/profile/twitter.svg";
import linkinfo from "../../../assets/voluneteerevent/linkinfo.svg";
import { useLanguage } from "../../../context/LanguageContext";
import {
  healthConcernOptions,
  occupationOptions,
} from "../../../data/Constants";
import { convertDecimalHoursToDisplay } from "../../../utils/timeUtils";

interface BackgroundInformationProps {
  profileData: {
    full_name: string;
    occupation: string;
    experience: string;
    interest_display: Array<{ id: number; value_en: string; value_ar: string }>;
    health_concerns: string;
    instagram_link: string | null;
    whatsapp_link: string | null;
    linkedin_link: string | null;
    facebook_link: string | null;
    twitter_link: string | null;
    // Individual statistics fields
    total_volunteer_hours?: number;
    total_opportunities?: number;
    total_certificates?: number;
    opportunities_organized?: number;
    // Nested statistics object
    statistics?: {
      all_time?: {
        total_hours: number;
        total_opportunities: number;
        total_certificates: number;
        opportunities_organized: number;
      };
    };
  };
  loading?: boolean;
  error?: string | null;
  isPublicProfile?: boolean;
}

function BackgroundInformation({
  profileData,
  loading,
  error,
  isPublicProfile = false,
}: BackgroundInformationProps) {
  const { t } = useTranslation();
  const { selectedLanguage } = useLanguage();
  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  // Get stats from API response or fallback to standalone fields or default to 0
  const stats = {
    volunteerHours:
      profileData?.statistics?.all_time?.total_hours ??
      profileData?.total_volunteer_hours ??
      0,
    volunteerOpportunities:
      profileData?.statistics?.all_time?.total_opportunities ??
      profileData?.total_opportunities ??
      0,
    certificates:
      profileData?.statistics?.all_time?.total_certificates ??
      profileData?.total_certificates ??
      0,
    organizedOpportunities:
      profileData?.statistics?.all_time?.opportunities_organized ??
      profileData?.opportunities_organized ??
      0,
  };

  const occupationLabel = occupationOptions.find(
    (opt) => opt.value === profileData?.occupation
  );

  const localizedOccupation =
    selectedLanguage === "ar"
      ? occupationLabel?.name_ar
      : occupationLabel?.name_en;

  return (
    <>
      <div className="2xl:px-5 px-3 mobilescreen:px-[13px] 2xl:pt-[70px] laptopmain:2xl:pt-[40px] lg:pt-[40px] md:pt-[40px] pt-[40px]">
        <div className="lg:flex mb-12 md:block mobilescreen:block">
          {/* Background Info */}
          <div className="2xl:w-1/2 laptopmain:w-1/2 lg:w-full mobilescreen:w-full">
            <h2 className="text-start flex">
              <Title text={t("COMMON.ABOUT.ME")} variant="default" />
            </h2>
            <div className="lg:w-[80%] mobilescreen:lg:w-full">
              <div className="flex flex-wrap gap-2 pb-5 items-center">
                <h3 className="text-primary-5 font-bold text-lg mobilescreen:text-[16px] ">
                  {t("COMMON.FULL_NAME")} :{" "}
                </h3>
                <span className="text-primary-5 text-lg">
                  {profileData.full_name}
                </span>
              </div>
              {profileData.occupation && (
                <div className="flex flex-wrap gap-2 pb-5 items-center">
                  <h3 className="text-primary-5 font-bold text-lg mobilescreen:text-[16px] ">
                    {t("COMMON.ENTER.OCCIPATION")} :
                  </h3>
                  <span className="text-primary-5 text-lg">
                    {localizedOccupation}
                  </span>
                </div>
              )}

              {/* <div className="flex flex-wrap gap-2 pb-5 items-center">
                <h3 className="text-primary-5 font-bold text-lg mobilescreen:text-[16px] ">
                  {t("COMMON.EXPERIENCE_FIELD")} :
                </h3>
                <span className="text-primary-5 text-lg">
                  {profileData.experience}
                </span>
              </div> */}
              {!isPublicProfile && profileData.health_concerns && (
                <div className="flex flex-wrap gap-2 pb-5 items-center">
                  <h3 className="text-primary-5 font-bold text-lg mobilescreen:text-[16px]">
                    {t("COMMON.HEALTH_CONCERN")} :
                  </h3>
                  <span className="text-primary-5 text-lg">
                    {
                      healthConcernOptions.find(
                        (opt) => opt.value === profileData.health_concerns
                      )?.[selectedLanguage === "ar" ? "name_ar" : "name_en"]
                    }
                  </span>
                  <div className="relative inline-block group">
                    <img src={linkinfo} className="cursor-pointer w-5 h-5" />
                    <div
                      className={`absolute ${selectedLanguage === "ar"
                        ? "right-full mr-2"
                        : "left-full ml-2"
                        } top-1/2 transform -translate-y-1/2 bg-white rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 w-[250px] z-50 p-3
                      xss:w-[220px] xss:left-auto xss:right-auto xss:${selectedLanguage === "ar" ? "right-0" : "left-0"
                        }
                    xs:w-[200px] xs:left-auto xs:right-0 xs:top-full xs:translate-y-0 xs:mt-2 ltr:xs:mr-0 ltr:xs:right-[-12px] rtl:xs:ml-0 rtl:xs:right-auto rtl:xs:left-[-24px]
                    `}
                    >
                      {t("COMMON.HEALTH_CONCERN_INFO")}
                    </div>
                  </div>
                </div>
              )}
              {profileData.interest_display &&
                profileData.interest_display.length > 0 && (
                  <div className="flex flex-wrap gap-2 pb-5 items-start flex-col ">
                    <div>
                      <h3 className="text-primary-5 font-bold text-lg mobilescreen:text-[16px] ">
                        {t("COMMON.INTEREST")}
                      </h3>
                    </div>
                    <div className="flex flex-wrap gap-2  items-center rounded-[20px] border border-[#29246D] py-[12px] px-[17px]">
                      {profileData.interest_display.map((interest) => (
                        <Badge
                          key={interest.id}
                          variant="outline"
                          className="bg-[#eaeaf1] text-primary-5 rounded-full px-4 py-1 !font-normal text-[15px]"
                        >
                          {selectedLanguage === "en"
                            ? interest.value_en
                            : interest.value_ar}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              {(profileData.facebook_link ||
                profileData.twitter_link ||
                profileData.whatsapp_link ||
                profileData.instagram_link ||
                profileData.linkedin_link) && (
                  <div>
                    <h3 className="font-bold inline-block text-primary-5 text-lg laptopmain:text-xl xss:text-base">
                      {t("COMMON.SOCIAL_MEDIA")}
                    </h3>
                    <div className="mt-3 flex gap-3 lg:pb-0 md:pb-11 pb-11">
                      {profileData.facebook_link && (
                        <a target="_blank" href={profileData.facebook_link}>
                          <img className="w-[31px] h-[31px]" src={facebook} />
                        </a>
                      )}
                      {profileData.twitter_link && (
                        <a target="_blank" href={profileData.twitter_link}>
                          <img className="w-[31px] h-[31px]" src={twitter} />
                        </a>
                      )}
                      {profileData.whatsapp_link && (
                        <a target="_blank" href={profileData.whatsapp_link}>
                          <img className="w-[31px] h-[31px]" src={whtsapp} />
                        </a>
                      )}
                      {profileData.instagram_link && (
                        <a target="_blank" href={profileData.instagram_link}>
                          <img className="w-[31px] h-[31px]" src={instagram} />
                        </a>
                      )}
                      {profileData.linkedin_link && (
                        <a target="_blank" href={profileData.linkedin_link}>
                          <img className="w-[31px] h-[31px]" src={linkdin} />
                        </a>
                      )}
                    </div>
                  </div>
                )}
            </div>
          </div>

          {/* Statistics */}
          <div className="2xl:w-[50%] laptopmain:w-1/2  w-full ">
            <h2 className="text-start flex">
              <Title text={t("COMMON.ACHIEVEMENT")} variant="default" />
            </h2>

            <div className="grid 2xl:grid-cols-3 xl:grid-cols-3 lg:grid-cols-2 md:grid-cols-3 mobilescreen:grid-cols-1 gap-[30px] mobilescreen:gap-5">
              <div className="xl:h-[210px] lg:h-[195px] md:h-[210px] msscreen1:h-[190px] miniscreen10:h-[190px] border-[3px] border-primary-501  p-4 items-center flex flex-col shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)] rounded-tl-none rounded-tr-[40px] rounded-bl-[40px] rounded-br-[40px]">
                <img
                  className="h-[60px] mb-2"
                  src={clockicn}
                  alt="Volunteer hours"
                />
                <h3 className="text-[30px]  font-bold text-primary-501 ">
                  {convertDecimalHoursToDisplay(stats.volunteerHours)}
                </h3>
                <p className="text-primary-501 font-semibold 2xl:text-base lg:text-sm pt-2">
                  {t("COMMON.VOLUNTEER_HOURS-")}
                </p>
              </div>

              <div className="xl:h-[210px] lg:h-[195px] md:h-[210px] msscreen1:h-[190px] miniscreen10:h-[190px] shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)] border-[3px] border-primary-502 p-4 items-center flex flex-col rounded-tl-none rounded-tr-[40px] rounded-bl-[40px] rounded-br-[40px]">
                <div className="flex flex-col items-center">
                  <img
                    className="h-[60px] mb-2 ml-[12px]"
                    src={volunteeropportunities}
                    alt="Volunteer opportunities"
                  />
                  <h3 className="text-[30px]  font-bold text-primary-502 ">
                    {stats.volunteerOpportunities}
                  </h3>
                  <p className="text-primary-502 font-semibold 2xl:text-base lg:text-sm pt-2 text-center">
                    {t("COMMON.VOLUNTEER_OPPORTUNITIES-")}
                  </p>
                </div>
              </div>
              <div className="xl:h-[210px] lg:h-[195px] md:h-[210px] msscreen1:h-[190px] miniscreen10:h-[190px] border-[3px] border-primary-503 p-4 items-center flex flex-col shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)] rounded-tl-none rounded-tr-[40px] rounded-bl-[40px] rounded-br-[40px]">
                <div className="flex flex-col items-center">
                  <img
                    className="h-[60px] mb-2"
                    src={certificate}
                    alt="Certificate"
                  />{" "}
                  <h3 className="text-[30px]  font-bold text-primary-503 tesxt-center">
                    {stats.certificates}
                  </h3>
                  <p className="text-primary-503 font-semibold 2xl:text-base lg:text-sm pt-2">
                    {t("COMMON.CERTIFICATE-")}
                  </p>
                </div>
              </div>

              {/* <div className="border-[3px] border-primary-504 p-4 items-center flex flex-col rounded-lg shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)] rounded-tl-none rounded-tr-[40px] rounded-bl-[40px] rounded-br-[40px]">
                <div className="flex flex-col items-center">
                  <img
                    className="h-[60px] mb-2"
                    src={opportunitiesorganized}
                    alt="Opportunities organized"
                  />{" "}
                  <h3 className="text-[30px]  font-bold text-primary-504">
                    {stats.organizedOpportunities}
                  </h3>
                  <p className="text-primary-504 font-semibold 2xl:text-base lg:text-sm pt-2">
                    {t("COMMON.OPPORTUNITIES_ORGANIZED")}
                  </p>
                </div>
              </div> */}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default BackgroundInformation;
