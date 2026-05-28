// import React from "react";

import { useTranslation } from "react-i18next";
import VolunteerCard from "../../components/VolunteerCard";
import Title from "../../components/Title";
import { Link } from "react-router-dom";
import { useGetOpportunitiesListQuery } from "../../services/authService";
import { useSelector } from "react-redux";
import { RootState } from "../../store/store";

const Volunteer = () => {
  const { t } = useTranslation();
  const { user } = useSelector((state: RootState) => state.auth);
  const { data: opportunityData } = useGetOpportunitiesListQuery(
    {
      page: 1,
      limit: 6,
    },
    {
      refetchOnMountOrArgChange: true,
    }
  );

  // Check if there are no opportunities
  const hasNoOpportunities =
    !opportunityData?.data || opportunityData.data.length === 0;

  return (
    <div className="border-b border-b-[#000000]/20 relative">
      <div className="profilevolunteer 2xl:w-[75%] laptopmain:w-[83%] laptop:w-[78%] laptopitm:w-[85%] lg:w-[90%]  md:w-[85%]  w-[90%]  mx-auto 2xl:py-[70px] laptopmain:py-[50px] py-[40px] lg:py-[40px] mobilescreen:py-[40px] py-[40px] relative dotlist-white">
        <div className="2xl:px-5 px-3  mobilescreen:px-[13px] flex justify-between items-center">
          <h2>
            <Title
              text={t("COMMON.VOLUNTEER")}
              variant="blue"
              hasMargin={false}
            />
          </h2>
          {!hasNoOpportunities && (
            <Link
              to="/volunteer-opportunities-list"
              className="text-primary-802 font-bold lg:text-lg md:text-lg text-base 2xl:text-xl"
            >
              {t("COMMON.SHOW.ALL")}
            </Link>
          )}
        </div>
        <VolunteerCard
          isOpportunity
          currentUser={user}
          buttonText={undefined}
          is_homepage={true}
        />
      </div>
    </div>
  );
};

export default Volunteer;
