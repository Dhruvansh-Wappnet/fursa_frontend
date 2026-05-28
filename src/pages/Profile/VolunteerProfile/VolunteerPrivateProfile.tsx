// import uploadicn from "../../../assets/profile/uploadicn.svg";
import dummyimg from "../../../assets/profile/female_profile.svg";
import dummyimg2 from "../../../assets/profile/org_profile.svg";
import dummyimg4 from "../../../assets/profile/male_profile.svg";
import gold_badge from "../../../assets/profile/badge.svg";
import bronze_badge from "../../../assets/profile/bronze_badge.svg";
import silver_badge from "../../../assets/profile/silver_badge.svg";
import super_gold_badge from "../../../assets/profile/super_gold_badge.svg";
// use SVG assets for badges (components removed)
import { useTranslation } from "react-i18next";
import Title from "../../../components/Title";
// import { Formik, Form } from "formik";
import clockicn from "../../../assets/profile/statistics/n_Volunteerhours.svg";
import volunteeropportunities from "../../../assets/profile/statistics/n_VolunteerOpportunities.svg";
// import opportunitiesorganized from "../../../assets/profile/statistics/n_Organizedbyme.svg";
import certificate from "../../../assets/profile/statistics/n_Certificate.svg";
import { useGetProfileByIdQuery } from "../../../services/authService";
import Loader from "../../../components/UI/Loader";
import { useNavigate, useParams } from "react-router-dom";
import { getDefaultProfileImage } from "../../../helpers/HelperFunctions";
import { useLanguage } from "../../../context/LanguageContext";
import { useEffect } from "react";
import { convertDecimalHoursToDisplay } from "../../../utils/timeUtils";

interface ProfileData {
  nickname?: string;
  manual_id?: string;
  full_name?: string;
  occupation?: string;
  field_of_experience?: string;
  interest_display?: string[];
  health_concerns?: string;
  facebook_link?: string;
  twitter_link?: string;
  whatsapp_link?: string;
  linkedin_link?: string;
  instagram_link?: string;
  profile_pic?: string;
  total_volunteer_hours?: number;
  total_opportunities?: number;
  total_certificates?: number;
  opportunities_organized?: number;
  gender_display?: {
    id: number;
    choice_type: string;
    value_en: string;
    value_ar: string;
  };
}

function VolunteerPrivateProfile() {
  const { id } = useParams();
  const { t } = useTranslation();
  const navigate = useNavigate();

  // Fetch profile data using the same API as CommonProfile
  const { data, isLoading, error } = useGetProfileByIdQuery(
    {
      id: id ?? "",
    },
    {
      skip: !id,
    }
  );

  useEffect(() => {
    if (!isLoading && data?.data?.is_public) {
      navigate(`/public-profile/${id}`, { replace: true });
    }
  }, [isLoading, data, navigate, id]);

  if (isLoading) return <Loader />;
  if (!data) return null;

  // Handle error state
  if (error) {
    console.error("Error loading profile data:", error);
    return (
      <div className="text-center py-10">
        <p className="text-red-500">
          Failed to load profile data. Please try again later.
        </p>
      </div>
    );
  }

  // Get profile data from the response
  const profileData: ProfileData = data?.data?.profile_data || {
    total_volunteer_hours: 0,
    total_opportunities: 0,
    total_certificates: 0,
    opportunities_organized: 0,
  };
  // Get badge_info from the response (at data.data.badge_info)
  const badge_info = data?.data?.badge_info;

  // Get the badge image based on badge_info.name
  const getBadgeImage = () => {
    const badgeName = badge_info?.name;
    switch (badgeName) {
      case "Gold Badge":
        return gold_badge;
      case "Silver Badge":
        return silver_badge;
      case "Super Gold Badge":
        return super_gold_badge;
      case "Bronze Badge":
        return bronze_badge;
      default:
        return null;
    }
  };
  const getBadgeComponent = (className?: string) => {
    const badgeName = badge_info?.name;
    className = "mobilescreen:w-[70px] mobilescreen:h-[70px]"
    const src =
      badgeName === "Gold Badge"
        ? gold_badge
        : badgeName === "Silver Badge"
          ? silver_badge
          : badgeName === "Super Gold Badge"
            ? super_gold_badge
            : badgeName === "Bronze Badge"
              ? bronze_badge
              : null;
    if (!src) return null;
    return <img height={40} width={40} src={src} alt={badgeName || "badge"} className={className} />;
  };
  const getDefaultImage = () => {
    return getDefaultProfileImage(
      profileData.gender_display?.value_en,
      dummyimg4, // male image
      dummyimg, // female image
      dummyimg2 // default image
    );
  };

  const { selectedLanguage } = useLanguage();

  return (
    <div className=" border-t border-[#000]">
      <div className="2xl:w-[75%] laptopmain:w-[83%] laptop:w-[78%] laptopitm:w-[85%] lg:w-[90%]  md:w-[85%] w-[90%] mx-auto relative ">
        <div className="2xl:px-5 px-3 mobilescreen:px-0 2xl:pt-[70px] laptopmain:2xl:pt-[40px] lg:pt-[40px] md:pt-[40px] mobilescreen:pt-[40px]">
          <h2 className="text-start flex">
            {/* <Title text={t("COMMON.PERSONAL.INFO")} variant="default" /> */}
          </h2>
          <div className="border-b border-[#000]/20">
            <div
              className={`relative ${selectedLanguage === "ar"
                ? "2xl:right-[8%] lg:right-[4%] md:right-[2%] right-0"
                : "2xl:left-[8%] lg:left-[4%] md:left-[2%] left-0"
                } mobilescreen:items-center flex items-center pb-[40px] lg:pb-[70px] md:pb-[40px] px-[75px] md:px-[0px] lg:gap-[100px] md:gap-[60px] mobilescreen:flex-col mobilescreen:px-0 mobilescreen:gap-8`}
            >
              <div className="mobilescreen:w-full flex items-center gap-[50px] mobilescreen:flex-col mobilescreen:gap-8 mobilescreen:items-center">
                <div className="relative">
                  <img
                    src={profileData.profile_pic || getDefaultImage()}
                    alt="Profile"
                    className="w-[168px] h-[168px] rounded-full border-[5px] border-[#29246D] object-cover"
                  />
                </div>

                <div className="mobilescreen:w-full flex xsl:gap-10 xs:gap-12 xss:gap-4 extrasmall:gap-[22px]">
                  <div className="mobilescreen:w-full details">
                    <h3 className="text-primary-5 font-bold text-lg mobilescreen:text-[16px] xss:text-sm">
                      {t("COMMON.NICKNAME")}
                    </h3>
                    <p className="text-primary-5 font-normal xss:text-sm">
                      {profileData.nickname}
                    </p>
                    <h3 className="text-primary-5 font-bold pt-[40px] mobilescreen:pt-5">
                      {t("COMMON.ID")}
                    </h3>
                    <p
                      className={`text-primary-5 font-normal xss:text-xs xs:w-[120px] break-words ${selectedLanguage === "ar" ? "xss:pt-[3px]" : ""
                        }`}
                    >
                      {profileData.manual_id}
                    </p>
                  </div>
                  {badge_info?.name && (
                    <>
                      <div className="h-[120px] w-[2px] bg-[#000000]/20 hidden mobilescreen:flex xs:relative"></div>
                      <div className="mobilescreen:w-full flex flex-col items-center hidden mobilescreen:flex self-center">
                        {getBadgeComponent()}
                        {/* <p className="text-primary-5 font-bold pt-4 xss:text-xs">
                          {badge_info?.name
                            ? t(
                                `COMMON.${badge_info.name
                                  .replace(/ /g, "_")
                                  .toUpperCase()}`
                              )
                            : t("COMMON.BRONZE_BADGE")}
                        </p> */}
                      </div>
                    </>
                  )}
                </div>
              </div>

              {badge_info?.name && (
                <>
                  <div className="h-[176px] w-[1px] bg-[#000000]/20 mobilescreen:hidden"></div>

                  <div className="flex flex-col items-center mobilescreen:hidden">
                    <img
                      src={getBadgeImage() || ""}
                      alt={badge_info?.name || ""}
                      className="w-[90px] xss:w-[65px]"
                    />
                    {/* <p className="text-primary-5 font-bold pt-[26px]">
                      {badge_info?.name
                        ? t(
                          `COMMON.${badge_info.name
                            .replace(/ /g, "_")
                            .toUpperCase()}`
                        )
                        : t("COMMON.BRONZE_BADGE")}
                    </p> */}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
        <div className="STATISTICS 2xl:px-5 px-3 2xl:py-[70px] laptopmain:py-[50px] laptop:py-[40px] lg:py-[40px] py-[40px]">
          <h2 className="text-start flex">
            <Title text={t("COMMON.ACHIEVEMENT")} variant="default" />
          </h2>
          <div className="2xl:w-[85%] laptop:w-[85%] md:w-full laptopitm:w-full ">
            <div className="grid grid-cols-1  lg:grid-cols-4 md:grid-cols-2 sm:grid-cols-2 gap-4">
              <div className="border-[3px] border-primary-501  p-4 items-center flex flex-col shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)] rounded-tl-none rounded-tr-[40px] rounded-bl-[40px] rounded-br-[40px]">
                <img
                  className="h-[60px] mb-2"
                  src={clockicn}
                  alt="Volunteer hours"
                />
                <h3 className="text-[30px]  font-bold text-primary-501 ">
                  {convertDecimalHoursToDisplay(profileData?.total_volunteer_hours)}
                </h3>
                <p className="text-primary-501 font-semibold 2xl:text-base lg:text-sm pt-2">
                  {t("COMMON.VOLUNTEER_HOURS-")}
                </p>
              </div>

              <div className="shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)] border-[3px] border-primary-502 p-4 items-center flex flex-col rounded-tl-none rounded-tr-[40px] rounded-bl-[40px] rounded-br-[40px]">
                <div className="flex flex-col items-center">
                  <img
                    className="h-[60px] mb-2 ml-[12px]"
                    src={volunteeropportunities}
                    alt="Volunteer opportunities"
                  />
                  <h3 className="text-[30px]  font-bold text-primary-502 ">
                    {profileData?.total_opportunities || 0}
                  </h3>
                  <p className="text-primary-502 font-semibold 2xl:text-base lg:text-sm pt-2">
                    {t("COMMON.VOLUNTEER_OPPORTUNITIES-")}
                  </p>
                </div>
              </div>

              <div className=" border-[3px] border-primary-503 p-4 items-center flex flex-col shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)] rounded-tl-none rounded-tr-[40px] rounded-bl-[40px] rounded-br-[40px]">
                <div className="flex flex-col items-center">
                  <img
                    className="h-[60px] mb-2"
                    src={certificate}
                    alt="Certificate"
                  />{" "}
                  <h3 className="text-[30px]  font-bold text-primary-503 tesxt-center">
                    {profileData?.total_certificates || 0}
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
                    {profileData?.opportunities_organized || 0}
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
    </div>
  );
}

export default VolunteerPrivateProfile;
