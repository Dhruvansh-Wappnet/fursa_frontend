import "react-multi-carousel/lib/styles.css";
import { useTranslation } from "react-i18next";
import Title from "../../components/Title";
import { Link } from "react-router-dom";
import Loader from "../../components/UI/Loader";
import { useGetCommunityPostQuery } from "../../services/authService";
import CommunityCard from "../Community/CommunityCard";
import { useState } from "react";

const Volunteercontributions = () => {
  const { t } = useTranslation();
  const [navigationVisibility, setNavigationVisibility] = useState(false);

  const {
    data: postsData,
    isLoading,
    refetch,
  } = useGetCommunityPostQuery(
    {
      page: 1,
      limit: 6,
    },
    {
      refetchOnMountOrArgChange: true,
    }
  );

  if (isLoading) {
    return <Loader />;
  }

  return (
    <div className=" bg-[#1A1A66]  mobilescreen:pb-[40px] pb-[40px] 2xl:py-[70px] laptopmain:py-[50px] laptop:py-[40px] lg:py-[40px] py-[40px] relative volunteercontributions dotlist">
      <div className="2xl:w-[75%] laptopmain:w-[83%] laptop:w-[78%] laptopitm:w-[85%] lg:w-[90%]  md:w-[85%]  w-[90%] mx-auto relative">
        {/* Heading */}
        <div className="flex justify-between items-center mb-[25px] 2xl:mb-[50px] laptop:mb-[40px] lg:mb-[24px] md:mb-[30px] 2xl:px-5 px-3  mobilescreen:px-[13px]">
          <h2>
            <Title
              text={t("COMMON.FORSA.COMMUNITY-")}
              variant="white"
              hasMargin={false}
            />
          </h2>

          {navigationVisibility && (
            <Link
              to="/Community-List"
              className="text-white font-bold lg:text-lg md:text-lg text-base 2xl:text-xl"
            >
              {t("COMMON.SHOW.ALL")}
            </Link>
          )}
        </div>
        <CommunityCard
          posts={postsData?.data || []}
          onNavigationVisibilityChange={(isVisible) =>
            setNavigationVisibility(isVisible)
          }
          refetch={refetch}
        />
      </div>
    </div>
  );
};
export default Volunteercontributions;
