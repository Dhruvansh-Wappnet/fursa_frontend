import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../store/store';
import { useGetAccountInfoQuery } from '../services/authService';
import { getDefaultProfileImage } from '../helpers/HelperFunctions';
import dummyimg from '../assets/profile/female_profile.svg';
import dummyimg2 from '../assets/profile/org_profile.svg';
import dummyimg4 from '../assets/profile/male_profile.svg';

const PROFILE_IMAGE_REFRESH_INTERVAL = 10 * 60 * 1000; // 10 minutes

export const useProfileImage = () => {
  const user = useSelector((state: RootState) => state.auth.user);
  const [imageError, setImageError] = useState(false);
  
  // Fetch account info with polling to keep profile pic fresh
  const { data: accountData } = useGetAccountInfoQuery(undefined, {
    skip: !user?.auth_token,
    pollingInterval: PROFILE_IMAGE_REFRESH_INTERVAL,
    refetchOnMountOrArgChange: true,
  });

  // Get the freshest profile pic URL
  const profilePicUrl = accountData?.data?.profile_pic || user?.profile_pic;

  // Default image logic
  const defaultImage = getDefaultProfileImage(
    user?.gender_display?.value_en,
    dummyimg4, // male image
    dummyimg, // female image
    dummyimg2 // default image
  );

  const handleImageError = () => {
    setImageError(true);
  };

  const resetImageError = () => {
    setImageError(false);
  };

  useEffect(() => {
    // Reset error when URL changes
    setImageError(false);
  }, [profilePicUrl]);

  return {
    profilePicUrl: imageError ? defaultImage : (profilePicUrl || defaultImage),
    defaultImage,
    handleImageError,
    resetImageError,
    hasCustomImage: !!profilePicUrl && !imageError,
  };
};
