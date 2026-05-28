import { useSelector } from "react-redux";
import { useState } from "react";
import PersonalInformation from "./PersonalInformation";
import BackgroundInformation from "./BackgroundInformation";
import DescriptionTabs from "./DescriptionTabs";
import { RootState } from "../../../store/store";
import {
  useGetAccountInfoQuery,
  useGetVolunteerProfileQuery,
} from "../../../services/authService";

function Index() {
  const { user } = useSelector((state: RootState) => state.auth);
  const authToken = user?.auth_token;
  const [refresh, setRefresh] = useState(false);

  const {
    data: accountData,
    isLoading: isAccountLoading,
    error: accountError,
  } = useGetAccountInfoQuery(undefined, {
    skip: !authToken,
    refetchOnMountOrArgChange: true, // Ensure data is refetched on mount
  });

  const {
    data: volunteerData,
    isLoading: isVolunteerLoading,
    error: volunteerError,
  } = useGetVolunteerProfileQuery(undefined, {
    skip: !authToken,
    refetchOnMountOrArgChange: true, // Ensure data is refetched on mount
  });

  // if (!authToken) {
  //   return <div>Please login to view this page</div>;
  // }

  // Prepare profile data using the API responses
  const profileData = {
    full_name:
      accountData?.data?.full_name || `${user?.first_name} ${user?.last_name}`,
    manual_id: accountData?.data?.manual_id || user?.id,
    profile_pic: accountData?.data?.profile_pic || user?.profile_pic,
    ...volunteerData?.data,
  };

  const isLoading = isAccountLoading || isVolunteerLoading;
  const error = accountError || volunteerError;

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

  const handleUpdateSuccess = () => {
    setRefresh(!refresh); // Toggle the refresh state to trigger re-fetch
  };

  return (
    <>
      <div className=" border-t border-[#000] opp-itm-shadow">
        <div className="2xl:w-[75%] laptopmain:w-[83%] laptop:w-[78%] laptopitm:w-[85%] lg:w-[90%]  md:w-[85%]  w-[90%]  mx-auto relative">
          <PersonalInformation
            profileData={profileData}
            loading={isLoading}
            error={errorMessage}
            onUpdateSuccess={handleUpdateSuccess} // Pass the callback
          />
          <BackgroundInformation
            profileData={profileData}
            loading={isLoading}
            error={errorMessage}
          />
          <DescriptionTabs />
        </div>
      </div>
    </>
  );
}

export default Index;
