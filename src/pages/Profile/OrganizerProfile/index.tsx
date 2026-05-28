// import React from "react";
import ProfileInformation from "./ProfileInformation";
import BackgroundInformation from "./BackgroundInformation";
import DescriptionTab from "./DescriptionTab";
import {
  useGetAccountInfoQuery,
  useGetOrganizerProfileQuery,
} from "../../../services/authService";
import { useSelector } from "react-redux";
import { RootState } from "../../../store/store";
import Loader from "../../../components/UI/Loader";
import { useState } from "react";

function index() {
  const { user } = useSelector((state: RootState) => state.auth);
  const authToken = user?.auth_token;
  const [refresh, setRefresh] = useState(false);

  const { data: organizerProfileData, isLoading: isLoadingOrganizerProfile } =
    useGetOrganizerProfileQuery(undefined, {
      skip: !authToken,
      refetchOnMountOrArgChange: true, // Ensure data is refetched on mount
    });
  const { data: accountInfoData, isLoading: isLoadingAccountInfo } =
    useGetAccountInfoQuery(undefined, {
      skip: !authToken,
      refetchOnMountOrArgChange: true, // Ensure data is refetched on mount
    });

  const handleUpdateSuccess = () => {
    setRefresh(!refresh); // Toggle the refresh state to trigger re-fetch
  };

  if (isLoadingOrganizerProfile || isLoadingAccountInfo) return <Loader />;

  return (
    <>
      <div className=" border-t border-[#000] opp-itm-shadow">
        <div className="2xl:w-[75%] laptopmain:w-[83%] laptop:w-[78%] laptopitm:w-[85%] lg:w-[90%]  md:w-[85%]  w-[90%]  mx-auto relative ">
          <ProfileInformation
            profile_pic={accountInfoData?.data?.profile_pic}
            full_name={organizerProfileData?.data?.nickname}
            registration_number={organizerProfileData?.data?.license_number}
            onUpdateSuccess={handleUpdateSuccess}
            documents={organizerProfileData?.data?.documents}
            badge_info={organizerProfileData?.data?.badge_info}
          />
          <BackgroundInformation
            company_name={organizerProfileData?.data?.company_name}
            sector_display={organizerProfileData?.data?.sector_display}
            interests={organizerProfileData?.data?.interest_display}
            instagram_link={organizerProfileData?.data?.instagram_link}
            whatsapp_link={organizerProfileData?.data?.whatsapp_link}
            facebook_link={organizerProfileData?.data?.facebook_link}
            twitter_link={organizerProfileData?.data?.twitter_link}
            linkedin_link={organizerProfileData?.data?.linkedin_link}
            isVolunteerTeam={organizerProfileData?.data?.is_volunteer_team}
            organization_hours={organizerProfileData?.data?.organization_hours}
            learn_opportunity_organized={
              organizerProfileData?.data?.learn_opportunity_organized
            }
            vol_opportunity_organized={
              organizerProfileData?.data?.vol_opportunity_organized
            }
            sponsored_count={organizerProfileData?.data?.sponsored_count}
          />
          <DescriptionTab
            isVolunteerTeam={organizerProfileData?.data?.is_volunteer_team}
          />
        </div>
      </div>
    </>
  );
}

export default index;
