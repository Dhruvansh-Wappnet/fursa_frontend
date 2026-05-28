import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import gold_badge from "../../../assets/profile/badge.svg";
import bronze_badge from "../../../assets/profile/bronze_badge.svg";
import silver_badge from "../../../assets/profile/silver_badge.svg";
import super_gold_badge from "../../../assets/profile/super_gold_badge.svg";
import dummyimg2 from "../../../assets/profile/org_profile.svg";
import { useLanguage } from "../../../context/LanguageContext";
// use SVG assets for badges (components removed)

interface ProfileInformationProps {
  profile_pic: string;
  full_name: string;
  registration_number: string;
  documents: {
    document: string;
    id: string;
  }[];
  onUpdateSuccess: () => void;
  isPublicProfile?: boolean;
  badge_info?: {
    id: number;
    name: string;
  };
}

function ProfileInformation({
  profile_pic,
  full_name,
  registration_number,
  badge_info,
}: // onUpdateSuccess,
  // documents,
  // isPublicProfile = false,
  ProfileInformationProps) {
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
  const { t } = useTranslation();
  const [profilePic, setProfilePic] = useState(profile_pic);
  const { selectedLanguage } = useLanguage();

  useEffect(() => {
    setProfilePic(profile_pic);
  }, [profile_pic]);

  return (
    <div className="2xl:px-5 px-3 mobilescreen:px-0 2xl:pt-[70px] laptopmain:2xl:pt-[40px] lg:pt-[40px] md:pt-[40px] mobilescreen:pt-[40px]">
      <h2 className="text-start flex">
        {/* <Title text={t("COMMON.PERSONAL.INFO")} variant="default" /> */}
      </h2>
      <div className="border-b border-[#000]/20">
        <div
          className={`pb-[40px] lg:pb-[70px] md:pb-[40px] relative ${selectedLanguage === "ar"
            ? "2xl:right-[8%] lg:right-[4%] md:right-[2%] right-0"
            : "2xl:left-[8%] lg:left-[4%] md:left-[2%] left-0"
            } mobilescreen:items-center flex items-center px-[75px] md:px-[0px] lg:gap-[100px] md:gap-[60px] mobilescreen:flex-col mobilescreen:px-0 mobilescreen:gap-8`}
        >
          <div className="mobilescreen:w-full flex items-center gap-[50px] mobilescreen:flex-col mobilescreen:gap-8 mobilescreen:items-center">
            <div className="relative">
              <img
                src={profilePic || dummyimg2}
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
                  {full_name}
                </p>
                {registration_number && (
                  <>
                    <h3 className="text-primary-5 font-bold pt-[40px] mobilescreen:pt-5 xss:text-sm">
                      {t("COMMON.ENTER_LICENSE_NUMBER")}
                    </h3>
                    <p
                      className={`text-primary-5 font-normal xss:text-xs xs:w-[120px] break-words ${selectedLanguage === "ar" ? "xss:pt-[3px]" : ""
                        }`}
                    >
                      {registration_number}
                    </p>
                  </>
                )}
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
                      `COMMON.${badge_info.name.replace(/ /g, "_").toUpperCase()}`
                    )
                    : t("COMMON.BRONZE_BADGE")}
                </p> */}
              </div>
            </>
          )}
        </div>
        {/* <div className="relative pb-6 2xl:pl-[330px] laptop:pl-[315px] laptopmain:pl-[319px] miniscreen5:pl-[269px] lg:pl-[260px]">
          {" "}
          <h3 className="text-primary-5 font-bold pt-4 pb-9 mobilescreen:pt-5 xss:text-sm">
            {t("COMMON.DOCUMENTS")}
          </h3>
          <div className="flex bg-primary-5/10 p-4 rounded-[20px] overflow-x-auto gap-[10px]">
            {documents.map((_, index) => (
              <div
                key={index}
                className="flex items-center space-x-2 bg-white px-4 py-3"
              >
                <img src={pdficn} alt="PDF Icon" />
                <span className="text-primary-5 text-sm font-medium">
                  Certificate
                </span>
              </div>
            ))}
          </div>
          {uploadedFiles.length > 0 && (
            <div className="pt-4">
              <h3 className="text-primary-5 font-bold text-lg mobilescreen:text-[16px] xss:text-sm mb-4">
                {t("COMMON.DOCUMENTS")}
              </h3>
              <div className="flex flex-wrap gap-3 bg-primary-5/10 p-4 rounded-[20px]">
                {uploadedFiles.map((file, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-2 bg-white px-4 py-2 relative"
                  >
                    <div>
                      <img src={pdf} alt="PDF Preview" />
                    </div>
                    <span className="text-primary-5">{file.name}</span>
                    <button
                      className="ml-2 text-red-500 text-sm font-bold"
                      onClick={() => handleFileRemove(index)}
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div> */}
      </div>
    </div>
  );
}

export default ProfileInformation;
