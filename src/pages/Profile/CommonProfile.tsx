import { useNavigate, useParams } from "react-router-dom";
import { useGetProfileByIdQuery } from "../../services/authService";
import Loader from "../../components/UI/Loader";
import ProfileInformation from "./OrganizerProfile/ProfileInformation";
import BackgroundInformation from "./OrganizerProfile/BackgroundInformation";
import VolunteerBackgroundInformation from "./VolunteerProfile/BackgroundInformation";
import PersonalInformation from "./VolunteerProfile/PersonalInformation";
import DescriptionTab from "./OrganizerProfile/DescriptionTab";
import DescriptionTabs from "./VolunteerProfile/DescriptionTabs";
import { useEffect } from "react";

function CommonProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, isLoading, error } = useGetProfileByIdQuery(
    {
      id: id ?? "",
    },
    {
      skip: !id,
    }
  );

  useEffect(() => {
    if (!isLoading && data?.data?.user_type === "volunteer" && !data?.data?.is_public) {
      navigate(`/volunteer-private-profile/${id}`, { replace: true });
    }
  }, [isLoading, data, navigate, id]);
  if (isLoading) return <Loader />;
  if (!data) return null;
  const profileData = data?.data?.profile_data;

  let errorMessage = null;
  if (error) {
    if (error && typeof error === "object" && "status" in error) {
      errorMessage = `Error ${error.status}: ${JSON.stringify(
        (error as any).data
      )}`;
    } else {
      errorMessage = "An unexpected error occurred";
    }
  }

  const finalProfileData = {
    full_name: profileData?.full_name,
    manual_id: profileData?.manual_id,
    profile_pic: profileData?.profile_pic,
    badge_info: data?.data?.badge_info,
    ...profileData,
  };

  return (
    <div className="border-t border-[#000] opp-itm-shadow">
      <div className="2xl:w-[75%] laptopmain:w-[83%] laptop:w-[78%] laptopitm:w-[85%] lg:w-[90%] md:w-[85%] w-[90%] mx-auto relative">
        {data?.data?.user_type == "organization" && (
          <>
            <ProfileInformation
              profile_pic={profileData?.profile_pic}
              full_name={profileData?.nickname}
              registration_number={profileData?.registration_number}
              onUpdateSuccess={() => { }} // You can implement refresh logic if needed
              documents={profileData?.documents}
              isPublicProfile={true}
              badge_info={data?.data?.badge_info}
            />
            <BackgroundInformation
              company_name={profileData?.company_name}
              sector_display={profileData?.sector_display}
              interests={profileData?.interest_display}
              instagram_link={profileData?.instagram_link}
              whatsapp_link={profileData?.whatsapp_link}
              facebook_link={profileData?.facebook_link}
              twitter_link={profileData?.twitter_link}
              linkedin_link={profileData?.linkedin_link}
              isVolunteerTeam={data?.data?.is_volunteer_team}
              organization_hours={profileData?.organization_hours}
              learn_opportunity_organized={
                profileData?.learn_opportunity_organized
              }
              vol_opportunity_organized={profileData?.vol_opportunity_organized}
              sponsored_count={profileData?.sponsored}
            />
            <DescriptionTab
              isVolunteerTeam={data?.data?.is_volunteer_team}
              isPublicProfile={true}
              user_id={profileData?.id}
            />
          </>
        )}
        {data?.data?.user_type == "volunteer" && (
          <>
            <PersonalInformation
              profileData={finalProfileData}
              loading={isLoading}
              error={errorMessage}
              onUpdateSuccess={() => { }}
              isPublicProfile={true}
            />
            <VolunteerBackgroundInformation
              profileData={finalProfileData}
              loading={isLoading}
              error={errorMessage}
              isPublicProfile={true}
            />
            <DescriptionTabs isPublicProfile={true} user_id={profileData?.id} />
          </>
        )}
      </div>
    </div>
  );
}

export default CommonProfile;
