import dummyimg from "../../../assets/profile/female_profile.svg";
import dummyimg2 from "../../../assets/profile/org_profile.svg";
import dummyimg4 from "../../../assets/profile/male_profile.svg";
import gold_badge from "../../../assets/profile/badge.svg";
import bronze_badge from "../../../assets/profile/bronze_badge.svg";
import silver_badge from "../../../assets/profile/silver_badge.svg";
import super_gold_badge from "../../../assets/profile/super_gold_badge.svg";
import { useTranslation } from "react-i18next";
import { useState, useEffect } from "react";
import Loader from "../../../components/UI/Loader";
import { getDefaultProfileImage } from "../../../helpers/HelperFunctions";
import { useLanguage } from "../../../context/LanguageContext";
// use SVG assets for badges (components removed)
interface PersonalInformationProps {
  profileData: {
    nickname: string;
    manual_id: string;
    profile_pic: string;
    gender_display?: {
      id: number;
      choice_type: string;
      value_en: string;
      value_ar: string;
    };
    badge_info?: {
      id: number;
      name: string;
    };
  };
  loading: boolean;
  error: string | null;
  onUpdateSuccess: () => void;
  isPublicProfile?: boolean;
}

function PersonalInformation({
  profileData,
  loading,
}: // onUpdateSuccess,
  // isPublicProfile = false,
  PersonalInformationProps) {
  const { t } = useTranslation();
  const [profilePic, setProfilePic] = useState(profileData.profile_pic);

  useEffect(() => {
    setProfilePic(profileData.profile_pic);
  }, [profileData.profile_pic]);

  // Get the appropriate default profile image based on gender
  const getDefaultImage = () => {
    return getDefaultProfileImage(
      profileData.gender_display?.value_en,
      dummyimg4, // male image
      dummyimg, // female image
      dummyimg2 // default image
    );
  };
  // Get the badge image based on badge_info.name
  const getBadgeImage = () => {
    const badgeName = profileData.badge_info?.name;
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
    className = "mobilescreen:w-[70px] mobilescreen:h-[70px]"
    const badgeName = profileData.badge_info?.name;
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
  const { selectedLanguage } = useLanguage();

  if (loading) return <Loader />;

  return (
    <div className="2xl:px-5 px-3 mobilescreen:px-[13px] 2xl:pt-[70px] laptopmain:2xl:pt-[40px] lg:pt-[40px] md:pt-[40px] mobilescreen:pt-[40px]">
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
                src={profilePic || getDefaultImage()}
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
              {profileData.badge_info?.name && (
                <>
                  <div className="h-[120px] w-[2px] bg-[#000000]/20 hidden mobilescreen:flex xs:relative"></div>
                  <div className="mobilescreen:w-full flex flex-col items-center hidden mobilescreen:flex self-center">
                    {getBadgeComponent()}

                    {/* <p className="text-primary-5 font-bold pt-4 xss:text-xs">
                      {profileData.badge_info?.name
                        ? t(
                          `COMMON.${profileData.badge_info.name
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

          {profileData.badge_info?.name && (
            <>
              <div className="h-[176px] w-[1px] bg-[#000000]/20 mobilescreen:hidden"></div>

              <div className="flex flex-col items-center mobilescreen:hidden">
                <img
                  src={getBadgeImage() || ""}
                  alt={profileData.badge_info?.name || ""}
                  className="w-[90px] xss:w-[65px]"
                />
                {/* <p className="text-primary-5 font-bold pt-[26px]">
                  {profileData.badge_info?.name
                    ? t(
                      `COMMON.${profileData.badge_info.name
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
  );
}

export default PersonalInformation;
