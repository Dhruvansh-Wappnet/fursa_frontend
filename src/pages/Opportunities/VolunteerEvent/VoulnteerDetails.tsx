import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
// import * as Yup from "yup";
import { Button } from "../../../components/Inputs/Button";
import { Modal } from "../../../components/Modal";
import LoginUserModal from "./LoginUserModal";
import NotLoginUserModal from "./NotLoginUserModal";
import rightarrow from "../../../assets/voluneteerevent/rightarrows.svg";
// import eventprofile from "../../../assets/voluneteerevent/eventprofile.png";
import Title from "../../../components/Title";
import { IoIosShareAlt } from "react-icons/io";
import label from "../../../assets/voluneteerevent/label.svg";
import dateicn from "../../../assets/homepage/dateicn.svg";
import timeicn from "../../../assets/homepage/timeicn.svg";
import person from "../../../assets/homepage/person.svg";
import location from "../../../assets/homepage/locations.svg";
import hours from "../../../assets/homepage/hours.svg";
import gender from "../../../assets/voluneteerevent/gender.svg";
import nationality from "../../../assets/voluneteerevent/nationality.svg";
import urgent from "../../../assets/voluneteerevent/urgent.svg";
import relief from "../../../assets/voluneteerevent/relief.svg";
import learn_type from "../../../assets/homepage/learn_type.svg";

import { IoIosArrowUp } from "react-icons/io";
import age from "../../../assets/voluneteerevent/age.svg";
import peoplewithdisabilities from "../../../assets/voluneteerevent/peoplewithdisabilities.svg";
import { IoIosArrowDown } from "react-icons/io";
import { useLanguage } from "../../../context/LanguageContext";
import { Link, useNavigate, useParams } from "react-router-dom";
import VolunteerRegisterRoleModal from "./Modal/VolunteerRegisterRoleModal";
import ConfirmVolunteerRegistrationModal from "./Modal/ConfirmVolunteerRegistrationModal";
import UnregisterConfirmationModal from "./Modal/UnregisterConfirmationModal";
import Loader from "../../../components/UI/Loader";
import AddToCalendar from "../../../components/AddToCalendar";

import {
  useGetOpportunityByIdQuery,
  useUpdateVolunteerOpportunityImagesMutation,
  useDeleteOpportunityImageMutation,
  // useLazyGetDownloadUrlQuery
} from "../../../services/authService";
import moment from "moment";
import { toast } from "sonner";
import SponsorsVolunteer from "./Sponsers";
import Sponsors from "../../Homepage/Sponsors";
import {
  formatSingleDate,
  getDefaultProfileImage,
  handleShare,
} from "../../../helpers/HelperFunctions";
import { useSelector } from "react-redux";
import { RootState } from "../../../store/store";
import facebook from "../../../assets/profile/facebook.svg";
import instagram from "../../../assets/profile/instagram.svg";
import linkdin from "../../../assets/profile/linkdin.svg";
import whtsapp from "../../../assets/profile/whatsapp.svg";
import twitter from "../../../assets/profile/twitter.svg";
import EmailVerification from "../../Auth/EmailVarification";
import VolunteerMandateDetails from "../../Auth/components/VolunteerMandateDetails";
import ForgotPassword from "../../Auth/ForgotPassword";
import ResetPassword from "../../Auth/ResetPassword";
import { VolunteerOpportunityData } from "../../../lib/Types/commonTypes";
import UploadImageWithSave from "../../../components/Inputs/UploadImageWithSave";
import dummyimg from "../../../assets/profile/female_profile.svg";
import dummyimg2 from "../../../assets/profile/org_profile.svg";
import dummyimg4 from "../../../assets/profile/male_profile.svg";
import { FiDownload } from "react-icons/fi";
import { MdDelete } from "react-icons/md";

export default function VoulnteerDetails() {
  const { selectedLanguage } = useLanguage();
  const { opportunityId, organizationId } = useParams();
  const { t } = useTranslation();
  const navigate = useNavigate();
  if (!opportunityId) {
    throw new Error("opportunityId is undefined");
  }
  const id = opportunityId;
  const [showMoreDescription, setShowMoreDescription] = useState(false);
  const { user } = useSelector((state: RootState) => state.auth);
  const authToken = user?.auth_token;
  const [open, setOpen] = useState(false);
  const [modalState, setModalState] = useState(3);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [updateVolunteerOpportunity] = useUpdateVolunteerOpportunityImagesMutation();
  const {
    data: apiResponse,
    isLoading,
    refetch,
    error,
  } = useGetOpportunityByIdQuery(
    { id, passToken: !!authToken }, // Pass id and passToken as an object
    { skip: !id } // Optional: Skip the query if id is falsy
  ) as {
    data: { data: VolunteerOpportunityData };
    isLoading: boolean;
    refetch: () => void;
    error: any;
  };
  const opportunityData = apiResponse?.data;
  const remainingParticipants = Math.max(
    0,
    (Number(opportunityData?.participants_needed) || 0) -
    (Number(opportunityData?.registered_volunteers_count) || 0)
  );
  const [showEmailVerification, setShowEmailVerification] = useState(false);
  const [verificationEmail, setVerificationEmail] = useState("");
  const [showVolunteerMandateDetails, setShowVolunteerMandateDetails] =
    useState(false);
  const [mandateDetailsData, setMandateDetailsData] = useState<any>(null);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [otp_type, setOtp_type] = useState("");
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [resetPasswordData, setResetPasswordData] = useState<{
    email: string;
    token: string;
  } | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingImageId, setDeletingImageId] = useState<number | null>(null);
  const [deleteOpportunityImage, { isLoading: deleteLoading }] =
    useDeleteOpportunityImageMutation();
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  // const [triggerDownloadUrl] = useLazyGetDownloadUrlQuery();

  useEffect(() => {
    refetch();
  }, [authToken]);

  // Check for LinkedIn new user data in session storage
  useEffect(() => {
    const linkedinNewUserData = sessionStorage.getItem(
      "linkedin_new_user_data"
    );
    if (linkedinNewUserData) {
      try {
        const userData = JSON.parse(linkedinNewUserData);
        // Clear the session storage to prevent showing the modal again on page refresh
        sessionStorage.removeItem("linkedin_new_user_data");
        // Show the mandate details modal with the user data
        handleShowVolunteerMandateDetails(userData);
      } catch (error) {
        console.error(
          "Error parsing LinkedIn user data from session storage:",
          error
        );
      }
    }
  }, []);

  // Handle 404 errors
  useEffect(() => {
    if (error && error.status === 404) {
      const errorData = error.data;
      // Show toast message based on selected language
      const errorMessage = selectedLanguage === "ar"
        ? errorData?.message_ar || t("COMMON.OPPORTUNITY_NOT_FOUND")
        : errorData?.message_en || t("COMMON.OPPORTUNITY_NOT_FOUND");

      toast.error(errorMessage);

      // Redirect to 404 page
      navigate("/404", { replace: true });
    }
  }, [error, selectedLanguage, t, navigate]);

  // const validationSchema = Yup.object({
  //   documents: Yup.array()
  //     .min(1, t("COMMON.AT_LEAST_ONE_DOCUMENT"))
  //     .test("max-files", t("COMMON.MAX_FILES_EXCEEDED"), (value) => {
  //       const currentCount = opportunityData?.after_completed_images_count || 0;
  //       const maxAllowed = 10 - currentCount;
  //       return value && value.length <= maxAllowed;
  //     }),
  // });

  const handleFileUpload = async (
    files: File[],
    setFieldValue: (field: string, value: any) => void
  ) => {
    const currentCount = opportunityData?.after_completed_images_count || 0;
    const maxAllowed = 10 - currentCount;

    if (files.length > maxAllowed) {
      toast.error(t("COMMON.MAX_FILES_EXCEEDED"));
      setFieldValue("documents", []);
      return;
    }

    const formData = new FormData();
    files.forEach((file, index) => {
      formData.append(`new_opportunity_images_${index}`, file);
      formData.append(
        `new_opportunity_images_is_after_completed_${index}`,
        "true"
      );
    });

    try {
      await updateVolunteerOpportunity({ id, formData }).unwrap();
      toast.success(t("COMMON.TOAST.OPPORTUNITY_IMAGE_UPLOAD_SUCCESS"));
      setFieldValue("documents", []);
      refetch(); // Refetch the opportunity data to get updated images
    } catch (error) {
      console.error("Upload failed:", error);
      toast.error(t("COMMON.TOAST.OPPORTUNITY_IMAGE_UPLOAD_FAILED"));
    }
  };

  const handleShowEmailVerification = (email: string, otp_type: string) => {
    setVerificationEmail(email);
    setShowEmailVerification(true);
    setOtp_type(otp_type);
  };

  const handleShowVolunteerMandateDetails = (userData: any) => {
    setMandateDetailsData(userData);
    setShowVolunteerMandateDetails(true);
  };

  const handleShowLogin = () => {
    setModalState(1);
    setOpen(true);
  };

  const handleShowPassword = () => {
    setShowForgotPassword(true);
    setOpen(false);
  };

  const handleShowResetPassword = (email: string, token: string) => {
    setResetPasswordData({ email, token });
    setShowResetPassword(true);
    setShowEmailVerification(false);
  };

  const openGoogleMaps = (latitude: number, longitude: number) => {
    // Use latitude and longitude for precise location, fallback to address
    const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;

    window.open(googleMapsUrl, "_blank");
  };

  // Sample opportunity data
  // const opportunity = {
  //   title: "Tree planting drive",
  //   dueDate: "December 10, 2024",
  //   type: "volunteer",
  //   startDate: "December 22, 2024",
  //   endDate: "December 22, 2024",
  //   time: "10:00 AM - 12:15 PM",
  //   location: "Central park, green avenue, riyadh",
  //   gender: "both",
  //   needed: 20,
  //   hoursPerDay: 2.15,
  //   age: "20+",
  //   urgent: true,
  //   requiresInterview: true,
  //   supportsDisabilities: true,
  //   description: `Join us in creating a greener and healthier future by participating in our tree-planting drive at the community park.
  //   This meaningful initiative aims to enhance the environmental quality of our community, creating a vibrant green space and fostering a sense of community. Volunteers will play an essential role in transforming the park by planting trees, setting up protective fencing to ensure their safety and growth. This event is designed to be family-friendly, welcoming individuals of all ages to come together for a day of teamwork and environmental stewardship. Whether you're a seasoned gardener or simply eager to make a difference, your contribution matters! This tree-planting initiative is not just about creating a beautiful park; it represents our shared commitment to a sustainable future. Together, we can have a lasting impact on the environment and inspire others to take action for the planet. Join us and help grow a greener tomorrow!`,
  //   prerequisites:
  //     "This opportunity is open to individuals aged above 18 and below 75. While there are no gender restrictions, we prefer volunteers with skills in communication, teamwork, etc. This opportunity is open to individuals aged above 18 and below 75. While there are no gender restrictions, we prefer volunteers with skills in communication, teamwork, etc.",
  //   organizer: {
  //     name: "Omar Al-Farouqi",
  //     role: "Project Manager",
  //     image: eventprofile,
  //     organization: "EcoSave Foundation",
  //     description:
  //       "EcoSave Foundation is a leading non-profit organization dedicated to advancing environmental sustainability and promoting the health of the planet through a variety of impactful programs. With more than a decade of experience in environmental conservation, the foundation has successfully ",
  //   },
  //   categories: ["Health", "Health", "Health", "Health"],
  // };

  const getTitle = () => {
    switch (modalState) {
      case 1:
        return t("COMMON.JOINUS");
      case 2:
        return t("COMMON.SIGN.UP");
      case 3:
        return t("COMMON.ROLE");
      case 4:
        return t("COMMON.CONFIRM_REGISTRATION");
      case 5:
        return t("COMMON.CONFIRM_UNREGISTRATION");
    }
  };

  const handleRegisterClick = () => {
    if (!opportunityData?.is_creator) {
      if (authToken) {
        if (user.is_banned === true && !opportunityData?.is_registered) {
          toast.error(t("COMMON.BANNED_USER_CANNOT_REGISTER"));
          return;
        }
        if (opportunityData?.is_registered) {
          // Show unregister confirmation modal
          setModalState(5);
        } else {
          // Check if the opportunity has roles
          if (opportunityData?.total_roles > 0) {
            setModalState(3); // Show role selection modal for authenticated user
          } else {
            setModalState(4); // Show confirmation modal without roles
          }
        }
      } else {
        setModalState(1); // Not authenticated
      }
      setOpen(true); // Open the modal
    } else {
      navigate("/volunteer-form", { state: { id } });
    }
  };

  const handleRepublishClick = () => {
    // Navigate to the volunteer form with the opportunity data but set isRepublish to true
    // This will signal to create a new opportunity instead of updating the existing one
    navigate("/volunteer-form", {
      state: {
        id,
        isRepublish: true,
      },
    });
  };

  const opportunityDetails = {
    title_ar: opportunityData?.title_ar,
    title_en: opportunityData?.title_en,
    start_date: opportunityData?.start_date,
  };

  const openDeleteModal = (imageId: number) => {
    setDeletingImageId(imageId);
    setShowDeleteModal(true);
  };
  const handleConfirmDelete = async () => {
    if (!deletingImageId) return;
    try {
      await deleteOpportunityImage({
        image_ids: [deletingImageId],
        type: "volunteer",
      }).unwrap();
      toast.success(t("COMMON.TOAST.DELETE_IMAGE_SUCCESS"));
      setShowDeleteModal(false);
      setDeletingImageId(null);
      refetch();
    } catch (err: any) {
      toast.error(t("COMMON.TOAST.DELETE_IMAGE_FAILED"));
    }
  };

  const handleImageClick = (imageUrl: string) => {
    // Open the image in a new tab/window
    window.open(imageUrl, "_blank");
  };

  // const handleDownloadImage = async (imageUrl: string, imageName: string = 'opportunity_image') => {
  //   try {
  //     // Fetch the image as a blob
  //     const response = await fetch(imageUrl);
  //     if (!response.ok) throw new Error('Network response was not ok');

  //     const blob = await response.blob();

  //     // Create a blob URL
  //     const blobUrl = window.URL.createObjectURL(blob);

  //     // Create a temporary anchor element
  //     const link = document.createElement('a');
  //     link.href = blobUrl;
  //     link.download = `${imageName}_${new Date().getTime()}.jpg`;
  //     document.body.appendChild(link);
  //     link.click();

  //     // Clean up
  //     document.body.removeChild(link);
  //     window.URL.revokeObjectURL(blobUrl);

  //     toast.success(t("COMMON.TOAST.DOWNLOAD_IMAGE_SUCCESS") || "Image downloaded successfully");
  //   } catch (error) {
  //     console.error("Error downloading image:", error);
  //     toast.error(t("COMMON.TOAST.DOWNLOAD_IMAGE_FAILED") || "Failed to download image");
  //   }
  // };

  //   const handleDownloadImage = async (imageId: number, imageName = "opportunity_image") => {
  //   try {
  //     const res = await triggerDownloadUrl(imageId).unwrap(); // Unwrap to get raw data

  //     if (!res.url) {
  //       throw new Error("Download URL not found");
  //     }

  //     // Create a temporary anchor element to trigger download
  //     const link = document.createElement("a");
  //     link.href = res.url;
  //     link.download = `${imageName}_${Date.now()}.jpg`; // Unique filename
  //     document.body.appendChild(link);
  //     link.click();
  //     document.body.removeChild(link);

  //     toast.success(t("COMMON.DOWNLOAD_SUCCESS"));
  //   } catch (err) {
  //     console.error("Download error:", err);
  //     toast.error(t("COMMON.DOWNLOAD_FAILURE"));
  //   }
  // };

  const handleDownloadImage = async (
    imageId: number,
    imageName = "opportunity_image"
  ) => {
    try {
      // Trigger the API call to get the image file
      const response = await fetch(
        `${import.meta.env.VITE_APP_BACKEND_URL
        }/api/download-url/?image_id=${imageId}`,
        {
          method: "GET",
          headers: {
            // Add any necessary headers, e.g., for authentication
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch image: ${response.statusText}`);
      }

      // Get the filename from the Content-Disposition header, if available
      let filename = `${imageName}_${Date.now()}.jpg`; // Default filename
      const contentDisposition = response.headers.get("Content-Disposition");
      if (contentDisposition) {
        const match = contentDisposition.match(/filename="(.+)"/);
        if (match && match[1]) {
          filename = match[1]; // Use the filename from the backend
        }
      }

      // Convert the response to a blob
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);

      // Create a temporary anchor element to trigger download
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = filename; // Use the backend-provided filename or fallback
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Clean up the blob URL
      window.URL.revokeObjectURL(blobUrl);

      toast.success(t("COMMON.DOWNLOAD_SUCCESS"));
    } catch (err) {
      console.error("Download error:", err);
      toast.error(t("COMMON.DOWNLOAD_FAILURE"));
    }
  };

  const handleRemovePendingFile = (index: number) => {
    setPendingFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSaveUpload = async () => {
    if (pendingFiles.length === 0) return;
    await handleFileUpload(pendingFiles, () => setPendingFiles([]));
  };

  if (isLoading) {
    return <Loader />; // Show loading message
  }

  return (
    <div className={`w-full ${selectedLanguage === "ar" ? "rlt" : "ltr"}`}>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={getTitle()}
        size={modalState === 2 ? "md" : "sm"}
        disableFilterModalClass={true}
        footer={
          modalState === 3 ? (
            <div className="flex justify-center w-full gap-5 ">
              <Button
                variant="primary"
                size="medium"
                className="xss:!w-full"
                onClick={() => {
                  const form = document.querySelector(
                    "form"
                  ) as HTMLFormElement;
                  if (form) form.requestSubmit();
                }}
                disabled={isSubmitting}
              >
                {t("COMMON.CONFIRM")}
              </Button>
            </div>
          ) : null
        }
      >
        {modalState === 1 ? (
          <LoginUserModal
            onClose={() => {
              setOpen(false);
            }}
            onShowEmailVerification={(email: string) => {
              setOpen(false);
              setVerificationEmail(email);
              setShowEmailVerification(true);
            }}
            onShowRegistration={() => {
              setOpen(false);
              setModalState(2);
              setOpen(true);
            }}
            onShowVolunteerMandateDetails={handleShowVolunteerMandateDetails}
            onShowLogin={handleShowLogin}
            onshowForgotPassword={handleShowPassword}
          />
        ) : modalState === 2 ? (
          <NotLoginUserModal
            onClose={() => setOpen(false)}
            onShowEmailVerification={handleShowEmailVerification}
            onShowVolunteerMandateDetails={handleShowVolunteerMandateDetails}
          />
        ) : modalState === 4 ? (
          <ConfirmVolunteerRegistrationModal
            opportunityId={id}
            onClose={() => setOpen(false)}
            refetch={refetch}
            orgnizationId={organizationId}
            opportunityDetails={opportunityDetails}
          />
        ) : modalState === 5 ? (
          <UnregisterConfirmationModal
            opportunityId={id}
            onClose={() => setOpen(false)}
            refetch={refetch}
          />
        ) : organizationId ? (
          <VolunteerRegisterRoleModal
            opportunityId={id}
            onLoadingChange={(loading) => setIsSubmitting(loading)}
            onClose={() => setOpen(false)}
            orgnizationId={organizationId}
            opportunityDetails={opportunityDetails}
          />
        ) : (
          <VolunteerRegisterRoleModal
            opportunityId={id}
            onLoadingChange={(loading) => setIsSubmitting(loading)}
            onClose={() => setOpen(false)}
            opportunityDetails={opportunityDetails}
          />
        )}
      </Modal>

      {/* Email Verification Modal */}
      <Modal
        open={showEmailVerification}
        onClose={() => setShowEmailVerification(false)}
        title={t("COMMON.EMAIL_VERIFICATION")}
        size="md"
      >
        <EmailVerification
          email={verificationEmail}
          otp_type={otp_type}
          onClose={() => setShowEmailVerification(false)}
          onShowLogin={handleShowLogin}
          onShowResetPassword={handleShowResetPassword}
          isModal={true}
        />
      </Modal>

      {/* Forgot password modal */}
      <Modal
        open={showForgotPassword}
        onClose={() => setShowForgotPassword(false)}
        title={t("COMMON.FORGOT_PASSWORD")}
        size="sm"
      >
        <ForgotPassword
          onShowEmailVerification={handleShowEmailVerification}
          onClose={() => setShowForgotPassword(false)}
          isModal={true}
        />
      </Modal>

      {/* Reset Password Modal */}
      <Modal
        open={showResetPassword}
        onClose={() => setShowResetPassword(false)}
        title={t("COMMON.RESET_PASSWORD")}
        size="md"
      >
        <ResetPassword
          email={resetPasswordData?.email || ""}
          token={resetPasswordData?.token || ""}
          onClose={() => setShowResetPassword(false)}
          onShowLogin={handleShowLogin}
          isModal={true}
        />
      </Modal>

      {/* Volunteer Mandate Details Modal */}
      <Modal
        open={showVolunteerMandateDetails}
        onClose={() => setShowVolunteerMandateDetails(false)}
        title={t("COMMON.COMPLETEYOURDETAILS")}
        size="md"
      >
        <VolunteerMandateDetails
          userData={mandateDetailsData}
          onClose={() => setShowVolunteerMandateDetails(false)}
          isModal={true}
        />
      </Modal>

      <div className="relative w-full">
        <img
          className="w-full xss2:h-[320px] object-cover"
          src={opportunityData?.opportunity_images[0]?.image}
        />
      </div>
      <div className="w-[90%] mobilescreen:w-[100%] py-[40px]  2xl:py-[70px] laptopmain:py-[50px] laptop:py-[40px] lg:py-[40px] lg:mx-0 md:mx-auto mx-auto">
        <div className="grid grid-cols-1 2xl:grid-cols-[470px_auto] xl:grid-cols-[435px_auto] lg:grid-cols-[380px_auto]  2xl:gap-[69px] gap-0 lg:gap-[30px] md:gap-6  ">
          {/* Left Column - Organizer Info */}
          <div>
            <div className="">
              <div className="flex flex-col items-center">
                <Link
                  to={
                    !opportunityData?.created_by?.is_public
                      ? `/volunteer-private-profile/${opportunityData?.created_by?.id}`
                      : `/public-profile/${opportunityData?.created_by?.id}`
                  }
                >
                  <img
                    src={
                      opportunityData?.created_by?.profile_pic ||
                      getDefaultProfileImage(
                        opportunityData?.created_by?.gender_display?.value_en,
                        dummyimg4, // male image
                        dummyimg, // female image
                        dummyimg2 // default image
                      )
                    }
                    alt={opportunityData?.created_by?.full_name}
                    className="bg-white object-cover relative z-10 2xl:w-[300px] lg:w-[200px] w-[200px] xss:w-[130px] 2xl:h-[300px] lg:h-[200px] h-[200px] xss:h-[130px] object-cover rounded-full border-2 border-primary-5"
                  />
                </Link>

                <div className="w-[100%] flex flex-col items-center relative bg-[#E5E5E5] md:bottom-[50px] bottom-[50px] lg:pt-[137px] md:pt-[80px] pt-[80px] lg:bottom-[100px] px-[20px] 2xl:pb-[70px] lg:pb-[40px] pb-[40px]">
                  <Link
                    to={
                      !opportunityData?.created_by?.is_public
                        ? `/volunteer-private-profile/${opportunityData?.created_by?.id}`
                        : `/public-profile/${opportunityData?.created_by?.id}`
                    }
                  >
                    <div className="w-[252px] text-center shadow-[0px_4px_4px_0px_#00000040] bg-primary-5 rounded-[20px] text-white p-[24px]">
                      <h3 className="2xl:text-xl lg:text-base text-base  font-bold text-white">
                        {opportunityData?.created_by?.full_name}
                      </h3>
                      {/* <p className="2xl:text-xl lg:text-base text-base  font-normal text-white ">
                        {t("COMMON.ORGANIZER")}
                      </p> */}
                    </div>
                  </Link>
                  <div className="w-full pt-8  text-center">
                    {/* <h4 className="2xl:text-[40px] lg:text-[32px]  text-[32px] font-bold text-primary-5 mb-5">
                      {t("COMMON.ORGANIZER")}
                    </h4> */}
                    {(opportunityData?.created_by.facebook_link ||
                      opportunityData?.created_by.twitter_link ||
                      opportunityData?.created_by.whatsapp_link ||
                      opportunityData?.created_by.instagram_link ||
                      opportunityData?.created_by.linkedin_link) && (
                        <div>
                          {/* <h3 className="font-bold inline-block mr-2 text-primary-5">
                          {t("COMMON.SOCIAL_MEDIA")} :
                        </h3> */}
                          <div className="mt-3  flex gap-3 justify-center">
                            {opportunityData?.created_by.facebook_link && (
                              <a
                                target="_blank"
                                href={opportunityData?.created_by.facebook_link}
                              >
                                <img
                                  className="w-[31px] h-[31px]"
                                  src={facebook}
                                />
                              </a>
                            )}
                            {opportunityData?.created_by.twitter_link && (
                              <a
                                target="_blank"
                                href={opportunityData?.created_by.twitter_link}
                              >
                                <img
                                  className="w-[31px] h-[31px]"
                                  src={twitter}
                                />
                              </a>
                            )}
                            {opportunityData?.created_by.whatsapp_link && (
                              <a
                                target="_blank"
                                href={opportunityData?.created_by.whatsapp_link}
                              >
                                <img
                                  className="w-[31px] h-[31px]"
                                  src={whtsapp}
                                />
                              </a>
                            )}
                            {opportunityData?.created_by.instagram_link && (
                              <a
                                target="_blank"
                                href={opportunityData?.created_by.instagram_link}
                              >
                                <img
                                  className="w-[31px] h-[31px]"
                                  src={instagram}
                                />
                              </a>
                            )}
                            {opportunityData?.created_by.linkedin_link && (
                              <a
                                target="_blank"
                                href={opportunityData?.created_by.linkedin_link}
                              >
                                <img
                                  className="w-[31px] h-[31px]"
                                  src={linkdin}
                                />
                              </a>
                            )}
                          </div>
                        </div>
                      )}
                  </div>
                  {opportunityData?.is_creator &&
                    !opportunityData?.is_public && (
                      <button
                        onClick={() =>
                          handleShare(opportunityData?.registration_link, t)
                        }
                        className="mt-[50px] mobilescreen:mt-[30px] flex items-center text-primary-200 font-medium"
                      >
                        <span className="mr-1 flex gap-2 text-primary-5 items-center 2xl:text-xl lg:text-base text-base  font-bold">
                          <IoIosShareAlt className="w-6 h-6" />
                          {t("COMMON.SHARE")}
                        </span>
                      </button>
                    )}
                </div>
              </div>
              <div
                className={`mobilescreen:bottom-[50px] sponseritm bg-[#DBDBDB] 2xl:bottom-[100px] lg:bottom-[100px] md:bottom-[60px] relative 2xl:p-[50px] laptopmain:px-12 laptops:px-10  lg:p-[30px] p-[30px] ${!opportunityData?.opportunity_sponsor_images ||
                  opportunityData.opportunity_sponsor_images.length === 0
                  ? "hidden"
                  : ""
                  }`}
              >
                <SponsorsVolunteer
                  sponsors={
                    opportunityData?.opportunity_sponsor_images?.map((img) => ({
                      id: Number(img.id),
                      image: img.image,
                      organization: img.organization,
                      position: img.position,
                    })) || []
                  }
                />
              </div>
              {/* Only render the action buttons div if at least one button would be shown */}
              {(() => {
                // Logic for all three button types
                const isCreator = opportunityData?.is_creator;
                const canShowList = isCreator;
                const canShowScanQR = (isCreator &&
                  !opportunityData?.manual_tracking &&
                  moment().isSameOrAfter(
                    moment(opportunityData?.start_date).startOf("day")
                  ) &&
                  moment().isBefore(
                    moment(opportunityData?.end_date)
                      .add(1, "day")
                      .endOf("day")
                  )) ||
                  (!isCreator &&
                    opportunityData?.has_scan_permission &&
                    !opportunityData?.manual_tracking &&
                    moment().isSameOrAfter(
                      moment(opportunityData?.start_date).startOf("day")
                    ) &&
                    moment().isBefore(
                      moment(opportunityData?.end_date)
                        .add(1, "day")
                        .endOf("day")
                    ));
                const canShowScanPermission =
                  isCreator && !opportunityData?.manual_tracking;
                // Only render if any button is visible
                // For non-creator with only scan permission: show only on mobile
                // For creator: show on all screens
                const shouldShowOnlyMobile = !isCreator && canShowScanQR && !canShowList && !canShowScanPermission;

                if (canShowList || canShowScanPermission || canShowScanQR) {
                  return (
                    <div className={`w-[100%] flex flex-col items-center relative bg-[#E5E5E5] md:bottom-[50px] msscreen1:bottom-[70px] mdscreen:bottom-[75px] bottom-[50px] pt-[50px]  lg:bottom-[100px] px-5 2xl:pb-[70px] lg:pb-[40px] pb-[40px] ${shouldShowOnlyMobile ? 'hidden miniscreen9:flex' : ''}`}>
                      {/* Action Buttons (Left Column) - No Scan QR for desktop/tablet */}
                      {isCreator && (
                        <div className=" flex gap-5 items-center extrasmall:gap-[10px] miniscreen9:hidden">
                          <Button
                            variant="primary"
                            size="medium"
                            onClick={() => {
                              navigate("/volunteerlist", {
                                state: {
                                  id: opportunityData?.id,
                                  opportunity_status:
                                    opportunityData?.opportunity_status,
                                  manual_tracking:
                                    opportunityData?.manual_tracking
                                      ? moment().isSameOrAfter(
                                        moment(opportunityData?.start_date).startOf("day")
                                      ) &&
                                      moment().isSameOrBefore(
                                        moment(opportunityData?.end_date)
                                          .endOf("day")
                                          .add(48, "hours")
                                      )
                                      : false,
                                  // new flag: true after start_date begins
                                  disableDeleteAfterPeriod: moment().isAfter(
                                    moment(opportunityData?.start_date)
                                      .startOf("day")
                                  ),
                                  start_date: opportunityData?.start_date,
                                  end_date: opportunityData?.end_date,
                                  start_time: opportunityData?.start_time,
                                  end_time: opportunityData?.end_time,
                                  participants_needed: opportunityData?.participants_needed,
                                },
                              });
                            }}
                            className="xs4:w-[125px]   2xl:!text-lg  xss:w-auto laptop:!w-full  text-sm px-1  font-bold text-primary-5 border-b border-primary-5 xsmall:text-xs !rounded-[20px] md:h-[60px]"
                          >
                            <span className="xl:w-[140px] 2xl:w-[200px] lg:w-[95px] xsl:w-[150px] xss:w-[90px]  smallscreen1:w-full smallscreen1:text-sm ">
                              {t("COMMON.LIST_OF_VOLUNTEERS")}
                            </span>
                          </Button>
                          {!opportunityData?.manual_tracking && (
                            <Button
                              variant="primary"
                              size="medium"
                              onClick={() => {
                                navigate("/scan-permission", {
                                  state: {
                                    id: opportunityData?.id,
                                    opportunity_status:
                                      opportunityData?.opportunity_status,
                                  },
                                });
                              }}
                              className=" xss:w-auto xs4:w-[125px] 2xl:!text-lg   laptop:!w-full  text-sm px-1  font-bold text-primary-5 border-b border-primary-5 xsmall:text-xs !rounded-[20px] md:h-[60px]"
                            >
                              <span className="xl:w-[140px] 2xl:w-[200px] lg:w-[95px] xsl:w-[150px] xss:w-[90px]  smallscreen1:w-full smallscreen1:text-sm ">
                                {t("COMMON.SCAN_PERMISSION")}
                              </span>
                            </Button>
                          )}
                        </div>
                      )}
                      {/* Mobile: two rows, two columns each */}
                      {isCreator && (
                        <div className="hidden smallscreen1:!flex-col miniscreen9:flex miniscreen9:flex-row flex-col gap-2  w-fit min-w-[0] relative">
                          {/* Row 1: List of Volunteers */}
                          <div className="flex miniscreen9:block items-start justify-start gap-x-2 smallscreen:gap-x-2 pb-2 smallscreen1:pb-0">
                            <Button
                              variant="primary"
                              size="medium"
                              onClick={() => {
                                navigate("/volunteerlist", {
                                  state: {
                                    id: opportunityData?.id,
                                    opportunity_status:
                                      opportunityData?.opportunity_status,
                                    manual_tracking:
                                      opportunityData?.manual_tracking
                                        ? moment().isSameOrAfter(
                                          moment(opportunityData?.start_date).startOf("day")
                                        ) &&
                                        moment().isSameOrBefore(
                                          moment(opportunityData?.end_date)
                                            .endOf("day")
                                            .add(48, "hours")
                                        )
                                        : false,
                                    // new flag: true after start_date begins
                                    disableDeleteAfterPeriod: moment().isAfter(
                                      moment(opportunityData?.start_date)
                                        .startOf("day")
                                    ),
                                    start_date: opportunityData?.start_date,
                                    end_date: opportunityData?.end_date,
                                    start_time: opportunityData?.start_time,
                                    end_time: opportunityData?.end_time,
                                    participants_needed: opportunityData?.participants_needed,
                                  },
                                });
                              }}
                              className="xs4:w-[125px] 2xl:!text-lg xss:w-auto smallscreen1:w-full smallscreen1:text-sm  laptop:!w-full  text-sm px-1  font-bold text-primary-5 border-b border-primary-5 xsmall:text-xs !rounded-[20px] md:h-[60px]  md:h-[60px]"
                            >
                              <span className="xl:w-[140px] 2xl:w-[200px] lg:w-[95px] xsl:w-[150px] xss:w-[90px]   smallscreen1:w-full smallscreen1:text-sm">
                                {t("COMMON.LIST_OF_VOLUNTEERS")}
                              </span>
                            </Button>
                          </div>
                          {/* Row 2: Scan Permission | Scan QR Code */}
                          {!opportunityData?.manual_tracking && (
                            <div className="smallscreen1:flex-col smallscreen1:gap-2 flex items-start justify-start w-full gap-x-2 smallscreen:gap-x-2">
                              <Button
                                variant="primary"
                                size="medium"
                                onClick={() => {
                                  navigate("/scan-permission", {
                                    state: {
                                      id: opportunityData?.id,
                                      opportunity_status:
                                        opportunityData?.opportunity_status,
                                    },
                                  });
                                }}
                                className="xs4:w-[125px] 2xl:!text-lg xss:w-auto smallscreen1:w-full smallscreen1:text-sm laptop:!w-full  text-sm px-1  font-bold text-primary-5 border-b border-primary-5 xsmall:text-xs !rounded-[20px] md:h-[60px]"
                              >
                                <span className="xl:w-[140px] 2xl:w-[200px] lg:w-[95px] xsl:w-[150px] xss:w-[90px]  smallscreen1:w-full smallscreen1:text-sm ">
                                  {t("COMMON.SCAN_PERMISSION")}
                                </span>
                              </Button>
                              {/* Show Scan QR Code only from start date to end date + 2 days */}
                              {moment().isSameOrAfter(
                                moment(opportunityData?.start_date).startOf(
                                  "day"
                                )
                              ) &&
                                moment().isBefore(
                                  moment(opportunityData?.end_date)
                                    .add(2, "day")
                                    .endOf("day")
                                ) && (
                                  <Button
                                    variant="primary"
                                    size="medium"
                                    onClick={() => {
                                      navigate(
                                        `/scan-qr?opportunity_id=${opportunityId}`
                                      );
                                    }}
                                    className="xs4:w-[125px] 2xl:!text-lg xss:w-auto smallscreen1:w-full smallscreen1:text-sm laptop:!w-full  text-sm px-1  font-bold text-primary-5 border-b border-primary-5 xsmall:text-xs !rounded-[20px] md:h-[60px]"
                                  >
                                    <span className="xl:w-[150px] lg:w-[95px] xsl:w-[150px] xss:w-[90px]  smallscreen1:w-full smallscreen1:text-sm ">
                                      {t("COMMON.SCAN_QR_CODE")}
                                    </span>
                                  </Button>
                                )}
                            </div>
                          )}
                        </div>
                      )}
                      {/* Scan QR: for users with scan permission but not creator, only on mobilescreen */}
                      {!isCreator &&
                        opportunityData?.has_scan_permission &&
                        !opportunityData?.manual_tracking &&
                        moment().isSameOrAfter(
                          moment(opportunityData?.start_date).startOf("day")
                        ) &&
                        moment().isBefore(
                          moment(opportunityData?.end_date)
                            .add(2, "day")
                            .endOf("day")
                        ) && (
                          <div className="hidden miniscreen9:flex flex-col gap-2 w-full min-w-[0] relative items-center">
                            <Button
                              variant="primary"
                              size="medium"
                              onClick={() => {
                                navigate(
                                  `/scan-qr?opportunity_id=${opportunityId}`
                                );
                              }}
                              className="w-full 2xl:!text-lg smallscreen1:text-sm text-sm px-4 font-bold text-primary-5 border-b border-primary-5 !rounded-[20px] md:h-[60px]"
                            >
                              <span className="w-full text-center smallscreen1:text-sm">
                                {t("COMMON.SCAN_QR_CODE")}
                              </span>
                            </Button>
                          </div>
                        )}
                    </div>
                  );
                }
                return null;
              })()}
            </div>
          </div>

          {/* Right Column - Opportunity Details */}
          <div className="lg:pt-[70px] md:pt-0 mobilescreen:pt-0">
            <div className=" mobilescreen:w-[90%] mobilescreen:mx-auto ">
              <div className="flex justify-between items-start ">
                <h2 className="lg:w-[75%] md:w-[75%] pb-5 mediumscreen1:w-[70%] xsl:w-[80%] xss:w-full">
                  <Title
                    text={
                      opportunityData?.[
                      opportunityData?.primary_language === "ar" ? "title_ar" : "title_en"
                      ]
                    }
                    variant="default"
                    hasMargin={false}
                    className="2xl:leading-[50px] lg:leading-[40px] md:leading-[42px] mediumscreen1:leading-[44px] mobilescreen:leading-[32px] text-start"
                  />
                </h2>

                {/* Show button based on conditions */}

                {(user
                  ? user.is_verified === true
                  : true) &&
                  (opportunityData?.is_creator || // Always show for creator
                    (moment.utc().isSameOrBefore(
                      moment.utc(opportunityData?.due_date),
                      "day"
                    ) && // ⛔ Hide for non-creators after due date
                      ((opportunityData?.is_registered &&
                        opportunityData?.opportunity_status !== "completed") || // Show for registered users unless opportunity is completed
                        (user?.user_type !== "organization" && // Non-organization users
                          !(
                            (
                              !opportunityData?.is_creator && // Not the creator AND:
                              (moment().isAfter(
                                moment(opportunityData?.start_date).subtract(
                                  1,
                                  "days"
                                ).endOf("day")
                              ) || // Past start date
                                opportunityData?.registered_volunteers_count >=
                                opportunityData?.participants_needed)
                            ) // Opportunity is full
                          ))))) && (
                    <Button
                      variant="primary"
                      size="medium"
                      className="whitespace-nowrap block xss:hidden"
                      onClick={
                        opportunityData?.is_creator &&
                          (opportunityData?.opportunity_status === "completed" ||
                            opportunityData?.opportunity_status ===
                            "inprogress" ||
                            moment().isAfter(
                              moment(opportunityData?.start_date).startOf("day")
                            ))
                          ? handleRepublishClick
                          : handleRegisterClick
                      }
                    >
                      {opportunityData?.is_creator && (
                        opportunityData?.opportunity_status === "completed" ||
                        opportunityData?.opportunity_status === "inprogress" ||
                        moment().isAfter(
                          moment(opportunityData?.start_date).startOf("day")
                        )
                      )
                        ? t("COMMON.REPOST")
                        : opportunityData?.is_creator
                          ? t("COMMON.EDIT_TEXT")
                          : opportunityData?.is_registered
                            ? t("COMMON.UNREGISTER")
                            : authToken
                              ? t("COMMON.REGISTER")
                              : t("COMMON.REGISTER_NOW")}
                    </Button>
                  )}
              </div>

              <div className="flex items-center text-gray-600 text-sm  pb-5 mobilescreen:pb-3.5">
                <p className="text-primary-5 2xl:text-xl lg:text-base text-base  font-bold">
                  {t("COMMON.DUE_DATE")} :
                  <span className="text-secondary-102 font-bold">
                    {" "}
                    {formatSingleDate(
                      opportunityData?.due_date?.split("T")[0],
                      selectedLanguage,
                      t
                    )}
                  </span>
                </p>
              </div>
              <div className="flex items-center text-gray-600 text-sm  pb-5 mobilescreen:pb-3.5 gap-2">
                <img
                  src={learn_type}
                  className={`${selectedLanguage == "ar" ? "ml-3" : "mr-3"
                    } w-5 h-5 object-contain`}
                  alt="Learning Type"
                />
                <p className="text-primary-5 2xl:text-xl lg:text-base text-base  font-bold">
                  {" "}
                  {t("COMMON.TYPE")} :
                  <span className="text-secondary-102 font-bold">
                    {" "}
                    {opportunityData?.opportunity_type ===
                      "volunteer_opportunity"
                      ? t("COMMON.VOLUNTEER")
                      : t("COMMON.ORGANIZATION")}
                  </span>
                </p>
              </div>

              <div
                className={`grid grid-cols-1 md:grid-cols-2 ${opportunityData?.is_creator ||
                  opportunityData?.has_scan_permission
                  ? ""
                  : ""
                  }`}
              >
                <div className="flex items-center pb-5 mobilescreen:pb-3.5 gap-2">
                  <img
                    className={`${selectedLanguage == "ar" ? "ml-3" : "mr-3"
                      } w-5 h-5 object-contain`}
                    src={dateicn}
                  />
                  <p className="2xl:text-xl lg:text-base text-base  font-bold text-primary-5">
                    {t("COMMON.START.DATE")} :
                  </p>
                  <p className="font-bold text-secondary-102 2xl:text-xl lg:text-base text-base ">
                    {formatSingleDate(
                      opportunityData?.start_date,
                      selectedLanguage,
                      t
                    )}
                  </p>
                </div>
                <div className="flex items-center  pb-5 mobilescreen:pb-3.5  gap-2">
                  <img
                    className={`${selectedLanguage == "ar" ? "ml-3" : "mr-3"
                      } w-5 h-5 object-contain`}
                    src={dateicn}
                  />

                  <p className="2xl:text-xl lg:text-base text-base  font-bold text-primary-5">
                    {t("COMMON.END.DATE")} :
                  </p>
                  <p className="font-bold text-secondary-102 2xl:text-xl lg:text-base text-base ">
                    {formatSingleDate(
                      opportunityData?.end_date,
                      selectedLanguage,
                      t
                    )}
                  </p>
                </div>
                <div className="flex items-center font-bold 2xl:text-xl lg:text-base text-base  gap-2">
                  <img
                    className={`${selectedLanguage == "ar" ? "ml-3" : "mr-3"
                      } w-5 h-5 object-contain`}
                    src={timeicn}
                  />
                  <p className="text-secondary-102 font-bold">
                    {moment(opportunityData?.start_time, "HH:mm:ss").format(
                      "hh:mm"
                    )}
                  </p>
                  <p className=" text-primary-5">
                    {moment(opportunityData?.start_time, "HH:mm:ss").format(
                      "a"
                    ) === "am"
                      ? t("COMMON.AM")
                      : t("COMMON.PM")}{" "}
                  </p>
                  <p className="text-secondary-102 font-bold">
                    -{" "}
                    {moment(opportunityData?.end_time, "HH:mm:ss").format(
                      "hh:mm"
                    )}
                  </p>
                  <p className=" text-primary-5">
                    {moment(opportunityData?.end_time, "HH:mm:ss").format(
                      "a"
                    ) === "am"
                      ? t("COMMON.AM")
                      : t("COMMON.PM")}
                  </p>
                </div>
              </div>
              {/* need to change the logic that any user who is authenticated can add to calendar */}

              <div className="flex gap-[20px] items-center extrasmall:gap-[10px]">
                {/* Only show AddToCalendar for authenticated users, all devices */}
                {authToken && (
                  <div className="pt-5 mobilescreen:pt-3.5">
                    <AddToCalendar payload={opportunityData} />
                  </div>
                )}
              </div>
              <div className=" border-b mb-6">
                <div className="flex mt-5 mobilescreen:mt-3.5 xss:flex-col">
                  <div className="w-1/2 xss:w-full">
                    {" "}
                    <div className="flex items-center gap-2 mb-5 mobilescreen:mb-3.5">
                      <img
                        className={`${selectedLanguage == "ar" ? "ml-3" : "mr-3"
                          } w-5 h-5 object-contain`}
                        src={hours}
                      />
                      {(() => {
                        // Calculate hours per day from start_time and end_time
                        const dailyDuration = moment.duration(
                          moment(opportunityData?.end_time, "HH:mm:ss").diff(
                            moment(opportunityData?.start_time, "HH:mm:ss")
                          )
                        );
                        const hoursPerDay = dailyDuration.asHours();

                        // Calculate number of days between start_date and end_date (inclusive)
                        const startDate = moment(opportunityData?.start_date);
                        const endDate = moment(opportunityData?.end_date);
                        const numberOfDays = endDate.diff(startDate, 'days') + 1; // +1 to include both start and end dates

                        // Calculate total hours
                        const totalHours = hoursPerDay * numberOfDays;
                        const hrs = Math.floor(totalHours);
                        const mins = Math.round((totalHours - hrs) * 60);

                        return (
                          <>
                            {hrs > 0 && (
                              <>
                                <p className="2xl:text-xl lg:text-base text-base font-bold text-primary-5">
                                  {hrs}
                                </p>
                                <p className="text-secondary-102 2xl:text-xl lg:text-base text-base font-bold">
                                  {t("COMMON.HR")}
                                </p>
                              </>
                            )}
                            {mins > 0 && (
                              <>
                                <p className="2xl:text-xl lg:text-base text-base font-bold text-primary-5">
                                  {mins}
                                </p>
                                <p className="text-secondary-102 2xl:text-xl lg:text-base text-base font-bold">
                                  {t("COMMON.MIN")}
                                </p>
                              </>
                            )}
                            {hrs === 0 && mins === 0 && (
                              <>
                                <p className="2xl:text-xl lg:text-base text-base font-bold text-primary-5">
                                  0
                                </p>
                                <p className="text-secondary-102 2xl:text-xl lg:text-base text-base font-bold">
                                  {t("COMMON.MIN")}
                                </p>
                              </>
                            )}
                          </>
                        );
                      })()}
                    </div>
                    <div className="flex items-center gap-2  mb-5 mobilescreen:mb-3.5">
                      <img
                        className={`${selectedLanguage == "ar" ? "ml-3" : "mr-3"
                          } w-5 h-5 object-contain`}
                        src={age}
                      />
                      <p className="text-secondary-102 2xl:text-xl lg:text-base text-base  font-bold">
                        {t("COMMON.AGE")} :
                      </p>
                      <p className="2xl:text-xl lg:text-base text-base font-bold text-primary-5">
                        {opportunityData?.from_age}
                        {opportunityData?.to_age ? (
                          <>
                            <span className="text-secondary-102 font-bold ">
                              {" "}
                              -{" "}
                            </span>
                            {opportunityData?.to_age}
                          </>
                        ) : (
                          <span className="text-primary-5 font-bold "> + </span>
                        )}
                      </p>
                    </div>
                    <div className="flex items-center gap-2  mb-5 mobilescreen:mb-3.5">
                      <img
                        className={`${selectedLanguage == "ar" ? "ml-3" : "mr-3"
                          } w-5 h-5 object-contain`}
                        src={person}
                      />
                      <p className="2xl:text-xl lg:text-base text-base  font-bold text-primary-5">
                        {remainingParticipants}
                      </p>
                      <p className="text-secondary-102 2xl:text-xl lg:text-base text-base  font-bold">
                        {t("COMMON.NEEDED")}
                      </p>
                    </div>
                    {/* if not relief then display urgent */}
                    <div className="flex items-center gap-2  mb-5 mobilescreen:mb-3.5">
                      <img
                        className={`${selectedLanguage == "ar" ? "ml-3" : "mr-3"
                          } w-5 h-5 object-contain`}
                        src={gender}
                      />
                      <p className="2xl:text-xl lg:text-base text-base  font-bold text-primary-5">
                        {t("COMMON.GENDER")} :
                      </p>
                      <p className="text-secondary-102 2xl:text-xl lg:text-base text-base  font-bold">
                        {
                          opportunityData?.gender_display?.[
                          selectedLanguage == "ar" ? "value_ar" : "value_en"
                          ]
                        }
                      </p>
                    </div>
                    <div className="flex items-center gap-2  mb-5 mobilescreen:mb-3.5">
                      <img
                        className={`${selectedLanguage == "ar"
                          ? "ml-3 right-[3px]"
                          : "mr-3 left-[3px]"
                          } w-5 h-5 object-contain relative`}
                        src={location}
                      />
                      <div>
                        <p
                          onClick={() =>
                            openGoogleMaps(
                              Number(opportunityData?.latitude),
                              Number(opportunityData?.longitude)
                            )
                          }
                          className="text-secondary-102 2xl:text-xl lg:text-base text-base font-bold cursor-pointer hover:underline"
                          title={
                            (selectedLanguage == "ar"
                              ? opportunityData?.location_ar
                              : opportunityData?.location_en) ||
                            t("COMMON.ADDRESS_NOT_FOUND")
                          }
                        >
                          {/* {(() => {
                          const text =
                            (selectedLanguage == "ar"
                              ? opportunityData?.location_ar
                              : opportunityData?.location_en) || "";
                          if (!text || typeof text !== "string") {
                            return t("COMMON.ADDRESS_NOT_FOUND");
                          }
                          const words = text.split(/[\s,;.]+/).filter(Boolean);
                          if (words.length > 3) {
                            return words.slice(0, 3).join(" ") + " ...";
                          }
                          return text;
                        })()} */}
                          {(
                            opportunityData?.[
                            selectedLanguage === "ar"
                              ? "location_ar"
                              : "location_en"
                            ] || ""
                          )
                            .slice(0, 18)
                            .concat("...")}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="w-1/2 xss:w-full">
                    {" "}
                    <div className="flex items-center gap-2  mb-5 mobilescreen:mb-3.5">
                      <img
                        className={`${selectedLanguage == "ar" ? "ml-3" : "mr-3"
                          } w-5 h-5 object-contain`}
                        src={nationality}
                      />

                      <p className="2xl:text-xl lg:text-base text-base  font-bold text-primary-5">
                        {opportunityData?.is_kuwaitis == true
                          ? t("COMMON.KUWAITIS.ONLY")
                          : t("COMMON.ALL.NATIONALITY")}
                      </p>
                    </div>
                    <div className="flex items-center gap-2  mb-5 mobilescreen:mb-3.5">
                      <img
                        className={`${selectedLanguage == "ar" ? "ml-3" : "mr-3"
                          } w-5 h-5 object-contain`}
                        src={peoplewithdisabilities}
                      />
                      <p className="2xl:text-xl lg:text-base text-base  font-bold text-primary-5">
                        {t("COMMON.SUPPORTS_PEOPLE_WITH_DISABILITIES")}
                      </p>
                      <p className="text-secondary-102 2xl:text-xl lg:text-base text-base  font-bold">
                        {opportunityData?.is_supports_disabled == true
                          ? t("COMMON.YES")
                          : t("COMMON.NO")}
                      </p>
                    </div>
                    {opportunityData?.is_relief ? (
                      <div className="flex items-center gap-2  mb-5 mobilescreen:mb-3.5">
                        <img
                          className={`${selectedLanguage == "ar" ? "ml-3" : "mr-3"
                            } w-5 h-5 object-contain`}
                          src={relief}
                        />
                        <p className="2xl:text-xl lg:text-base text-base  font-bold text-primary-5">
                          {t("COMMON.RELIEF.DETAILS")}
                        </p>
                        <p className="text-secondary-102 2xl:text-xl lg:text-base text-base  font-bold">
                          {t("COMMON.YES")}
                        </p>
                      </div>
                    ) : opportunityData?.is_urgent ? (
                      <div className="flex items-center mb-5 mobilescreen:mb-3.5 gap-2">
                        <img
                          className={`${selectedLanguage == "ar" ? "ml-3" : "mr-3"
                            } w-5 h-5 object-contain`}
                          src={urgent}
                        />
                        <p className="2xl:text-xl lg:text-base text-base  font-bold text-primary-5">
                          {t("COMMON.URGENT")}
                        </p>
                        <p className="text-secondary-102 2xl:text-xl lg:text-base text-base  font-bold">
                          {t("COMMON.YES")}
                        </p>
                      </div>
                    ) : (
                      <></>
                    )}
                    {/* if not relief then display urgent */}
                    {opportunityData?.is_relief &&
                      opportunityData?.is_urgent ? (
                      <div className="flex items-center mb-5 mobilescreen:mb-3.5 gap-2">
                        <img
                          className={`${selectedLanguage == "ar" ? "ml-3" : "mr-3"
                            } w-5 h-5 object-contain`}
                          src={urgent}
                        />
                        <p className="2xl:text-xl lg:text-base text-base  font-bold text-primary-5">
                          {t("COMMON.URGENT")}
                        </p>
                        <p className="text-secondary-102 2xl:text-xl lg:text-base text-base  font-bold">
                          {t("COMMON.YES")}
                        </p>
                      </div>
                    ) : (
                      <div className=""></div>
                    )}
                  </div>
                </div>

                <div className="hidden xss:block">
                  {(user
                    ? user.is_verified === true
                    : true) &&
                    (opportunityData?.is_creator || // Always show for creator
                      (moment.utc().isSameOrBefore(
                        moment.utc(opportunityData?.due_date),
                        "day"
                      ) && // ⛔ hide for non-creators after due date
                        ((opportunityData?.is_registered &&
                          opportunityData?.opportunity_status !==
                          "completed") || // Show for registered users unless opportunity is completed
                          (user?.user_type !== "organization" && // Non-organization users
                            !(
                              (
                                !opportunityData?.is_creator && // Not the creator AND:
                                (moment().isAfter(
                                  moment(opportunityData?.start_date).subtract(
                                    1,
                                    "days"
                                  ).endOf("day")
                                ) || // Past start date
                                  opportunityData?.registered_volunteers_count >=
                                  opportunityData?.participants_needed)
                              ) // Opportunity is full
                            ))))) && (
                      <Button
                        variant="primary"
                        size="medium"
                        className="whitespace-nowrap mb-9 w-full !h-14 mt-6"
                        onClick={
                          opportunityData?.is_creator &&
                            (opportunityData?.opportunity_status ===
                              "completed" ||
                              opportunityData?.opportunity_status ===
                              "inprogress" ||
                              moment().isAfter(
                                moment(opportunityData?.start_date).startOf("day")
                              ))
                            ? handleRepublishClick
                            : handleRegisterClick
                        }
                      >
                        {opportunityData?.is_creator && (
                          opportunityData?.opportunity_status ===
                          "completed" ||
                          opportunityData?.opportunity_status === "inprogress" ||
                          moment().isAfter(
                            moment(opportunityData?.start_date).startOf("day")
                          )
                        )
                          ? t("COMMON.REPOST")
                          : opportunityData?.is_creator
                            ? t("COMMON.EDIT_TEXT")
                            : opportunityData?.is_registered
                              ? t("COMMON.UNREGISTER")
                              : authToken
                                ? t("COMMON.REGISTER")
                                : t("COMMON.REGISTER_NOW")}
                      </Button>
                    )}
                </div>
              </div>

              <div className="mb-6">
                <div className="flex justify-between items-center mb-3">
                  <h3 className="2xl:text-xl lg:text-base text-base font-bold text-primary-5 flex gap-2 items-center">
                    <img
                      src={rightarrow}
                      className={`${selectedLanguage === "ar" ? "rotate-rtl" : ""
                        }`}
                    />
                    {t("COMMON.DESCRIPTION")}
                  </h3>
                  {((opportunityData?.primary_language === "ar" &&
                    opportunityData?.description_ar &&
                    opportunityData.description_ar.length > 300) ||
                    (opportunityData?.primary_language !== "ar" &&
                      opportunityData?.description_en &&
                      opportunityData.description_en.length > 300)) && (
                      <button
                        onClick={() => setShowMoreDescription((prev) => !prev)}
                        className="text-secondary-102 2xl:text-xl lg:text-base text-sm font-bold flex items-center gap-1 xsmall:text-xs"
                      >
                        {t("COMMON.VIEW")}{" "}
                        {showMoreDescription
                          ? t("COMMON.LESS")
                          : t("COMMON.MORE")}{" "}
                        {showMoreDescription ? (
                          <IoIosArrowUp />
                        ) : (
                          <IoIosArrowDown />
                        )}
                      </button>
                    )}
                </div>
                <div
                  className="2xl:text-lg lg:text-sm text-sm font-semibold text-secondary-102"
                  dangerouslySetInnerHTML={{
                    __html:
                      opportunityData?.primary_language === "ar"
                        ? opportunityData?.description_ar &&
                          opportunityData.description_ar.length > 300
                          ? showMoreDescription
                            ? opportunityData.description_ar
                            : opportunityData.description_ar.substring(0, 300) +
                            "..."
                          : opportunityData?.description_ar || ""
                        : opportunityData?.description_en &&
                          opportunityData.description_en.length > 300
                          ? showMoreDescription
                            ? opportunityData.description_en
                            : opportunityData.description_en.substring(0, 300) +
                            "..."
                          : opportunityData?.description_en || "",
                  }}
                />
              </div>
              {opportunityData?.interest_display?.length > 0 && (
                <div className="flex flex-wrap gap-6 mt-6 xss:gap-2 items-center">
                  <img src={label} />
                  {opportunityData?.interest_display?.map(
                    (
                      interest: {
                        id: string;
                        value_en: string;
                        value_ar: string;
                      },
                      index: number
                    ) => {
                      const bgColors = [
                        "#70B4C2",
                        "#FC9555",
                        "#D9EF61",
                        "#5271FF",
                      ];
                      const textColors = [
                        "text-primary-5",
                        "text-primary-5",
                        "text-primary-5",
                        "text-white",
                      ];

                      const bgColor = bgColors[index % bgColors.length];
                      const textColor = textColors[index % textColors.length];

                      return (
                        <span
                          key={index}
                          style={{ backgroundColor: bgColor }}
                          className={`text-sm py-[13px] rounded-[20px] xss:py-2 xss:px-4 xss:text-xs px-8 ${textColor} cursor-pointer hover:opacity-80 transition-opacity`}
                          onClick={() => navigate(`/volunteer-opportunities-list?tags=${encodeURIComponent(selectedLanguage === "ar" ? interest.value_ar : interest.value_en)}`)}
                        >
                          {selectedLanguage === "ar"
                            ? interest.value_ar
                            : interest.value_en}
                        </span>
                      );
                    }
                  )}
                </div>
              )}
              {/* upload images after completion */}

              {((opportunityData?.opportunity_status === "completed" &&
                opportunityData?.is_creator) ||
                opportunityData?.opportunity_images?.some(
                  (img) => img.is_after_completed
                )) && (
                  <div className="pt-[50px]">
                    {/* Title */}
                    {((opportunityData?.opportunity_status === "completed" &&
                      opportunityData?.is_creator &&
                      opportunityData?.opportunity_images?.filter(
                        (img) => img.is_after_completed
                      ).length < 10) ||
                      opportunityData?.opportunity_images?.some(
                        (img) => img.is_after_completed
                      )) && (
                        <h3 className="2xl:text-xl lg:text-base text-base font-bold text-primary-5 mb-3 flex gap-2 items-center">
                          <div dir="rtl">
                            <img
                              src={rightarrow}
                              className={`${selectedLanguage === "ar" ? "rotate-rtl" : ""
                                }`}
                            />
                          </div>
                          {t("COMMON.OPPORTUNITY_IMAGE")}
                        </h3>
                      )}

                    {/* Upload section */}
                    {opportunityData?.opportunity_status === "completed" &&
                      opportunityData?.is_creator &&
                      opportunityData?.opportunity_images?.filter(
                        (img) => img.is_after_completed
                      ).length < 10 && (
                        <div>
                          <UploadImageWithSave
                            label={t("COMMON.UPLOAD_IMAGE")}
                            instructions={[t("COMMON.MAX_FILE_SIZE")]}
                            multiple={true}
                            accept="image/jpeg, image/png"
                            value={pendingFiles}
                            onChange={(files) => {
                              const currentImages =
                                opportunityData?.opportunity_images?.filter(
                                  (img) => img.is_after_completed
                                ).length || 0;
                              const remainingSlots = 10 - currentImages;
                              if (files.length > remainingSlots) {
                                toast.error(t("COMMON.MAX_FILES_EXCEEDED"));
                                return;
                              }
                              setPendingFiles(files);
                            }}
                            onRemove={handleRemovePendingFile}
                            onSave={handleSaveUpload}
                          />
                        </div>
                      )}
                  </div>
                )}

              <div className="relative mt-6">
                <div className="w-full overflow-hidden">
                  <div className="flex overflow-x-auto pb-4 gap-4" id="style-1">
                    {opportunityData?.opportunity_images
                      ?.filter((img) => img.is_after_completed)
                      .map((img) => (
                        <div
                          key={img.id}
                          className="relative group flex-shrink-0 min-w-[20px]"
                        >
                          <img
                            src={img.image}
                            alt="Completed opportunity"
                            className="w-48 h-48 object-cover rounded-lg cursor-pointer"
                            onClick={() => handleImageClick(img.image)}
                            title={t("COMMON.CLICK_TO_VIEW")}
                          />
                          <div
                            className={`absolute top-2 right-2 ${opportunityData?.is_creator ? "flex gap-2" : ""
                              }`}
                          >
                            <button
                              type="button"
                              className="w-6 h-6 flex items-center justify-center rounded-full border border-blue-400 bg-white text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity shadow hover:bg-blue-100"
                              onClick={() =>
                                handleDownloadImage(
                                  img.id,
                                  `opportunity_${opportunityData?.id}`
                                )
                              }
                              title={t("COMMON.DOWNLOAD_IMAGE")}
                            >
                              <FiDownload size={14} />
                            </button>
                            {opportunityData?.is_creator && (
                              <button
                                type="button"
                                className="w-6 h-6 flex items-center justify-center rounded-full border border-red-400 bg-white text-red-500 opacity-0 group-hover:opacity-100 transition-opacity shadow hover:bg-red-100"
                                onClick={() => openDeleteModal(img.id)}
                                title={t("COMMON.DELETE_IMAGE")}
                              >
                                <MdDelete size={14} />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sponsors Section */}

      <div className="border-t border pt-[40px]  2xl:pt-[70px] laptopmain:pt-[50px] laptop:pt-[40px] lg:pt-[40px] ">
        <Sponsors />
      </div>

      <Modal
        open={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title={t("COMMON.DELETE_IMAGE")}
        size="sm"
      >
        <div className="text-center pb-6 text-lg">
          {t("COMMON.ARE_YOU_SURE_DELETE_IMAGE")}
        </div>
        <div className="flex justify-center w-full gap-5">
          <Button
            variant="primary"
            type="button"
            size="medium"
            onClick={handleConfirmDelete}
            disabled={deleteLoading}
            className="xss:!w-full"
          >
            {t("COMMON.CONFIRM")}
          </Button>
          <Button
            variant="secondary"
            size="medium"
            type="button"
            onClick={() => setShowDeleteModal(false)}
            disabled={deleteLoading}
            className="xss:!w-full"
          >
            {t("COMMON.CANCEL")}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
