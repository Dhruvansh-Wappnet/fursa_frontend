import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "../../../components/Inputs/Button";
// import mapimg from "../../../assets/voluneteerevent/mapimg.png";
import { Modal } from "../../../components/Modal";
import LoginUserModal from "../VolunteerEvent/LoginUserModal";
import NotLoginUserModal from "../VolunteerEvent/NotLoginUserModal";
// import bannerimg from "../../../assets/voluneteerevent/eventbaner.svg";
import rightarrow from "../../../assets/voluneteerevent/rightarrows.svg";
// import eventprofile from "../../../assets/voluneteerevent/eventprofile.png";
import Title from "../../../components/Title";
// import { IoIosShareAlt } from "react-icons/io";
import SponsersHome from "../../Homepage/Sponsors";
import label from "../../../assets/voluneteerevent/label.svg";
import UploadImageWithSave from "../../../components/Inputs/UploadImageWithSave";
import dateicn from "../../../assets/homepage/dateicn.svg";
import timeicn from "../../../assets/homepage/timeicn.svg";
import person from "../../../assets/homepage/person.svg";
import location from "../../../assets/homepage/locations.svg";
import hours from "../../../assets/homepage/hours.svg";
import linkinfo from "../../../assets/voluneteerevent/linkinfo.svg";
import inperson from "../../../assets/voluneteerevent/inperson.svg";
import online from "../../../assets/voluneteerevent/online.svg";
import gender from "../../../assets/voluneteerevent/gender.svg";
import nationality from "../../../assets/voluneteerevent/nationality.svg";
import learn_type from "../../../assets/homepage/learn_type.svg";

import onlinelink from "../../../assets/voluneteerevent/onlinelink.svg";
import { IoIosArrowUp } from "react-icons/io";
import age from "../../../assets/voluneteerevent/age.svg";
import certificate from "../../../assets/voluneteerevent/certificate.svg";
// import dummyimg from "../../../assets/voluneteerevent/dummyimg.png";
import { IoIosArrowDown } from "react-icons/io";
import { useLanguage } from "../../../context/LanguageContext";
import RegisterOnline from "./Modal/RegisterOnline";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { RootState } from "../../../store/store";
import AddToCalendar from "../../../components/AddToCalendar";
import {
  useGetLearnServeOpportunityByIdQuery,
  useRegisterForLearnServeOpportunityMutation,
  useUpdateLearnServeOpportunityImagesMutation,
  useDeleteOpportunityImageMutation,
} from "../../../services/authService";
import moment from "moment";
import { formatSingleDate } from "../../../helpers/HelperFunctions";
import Loader from "../../../components/UI/Loader";
import { LearnServeOpportunityData } from "../../../lib/Types/commonTypes";
import facebook from "../../../assets/profile/facebook.svg";
import instagram from "../../../assets/profile/instagram.svg";
import linkdin from "../../../assets/profile/linkdin.svg";
import whtsapp from "../../../assets/profile/whatsapp.svg";
import twitter from "../../../assets/profile/twitter.svg";
import SponsorsVolunteer from "../VolunteerEvent/Sponsers";
import { toast } from "sonner";
import EmailVerification from "../../Auth/EmailVarification";
import ForgotPassword from "../../Auth/ForgotPassword";
import ResetPassword from "../../Auth/ResetPassword";
import VolunteerMandateDetails from "../../Auth/components/VolunteerMandateDetails";
import UserFeedback from "./UserFeedback";
import ConfirmRegistrationModal from "./Modal/ConfirmRegistrationModal";
import dummyimg from "../../../assets/profile/female_profile.svg";
import dummyimg2 from "../../../assets/profile/org_profile.svg";
import dummyimg4 from "../../../assets/profile/male_profile.svg";
import { getDefaultProfileImage } from "../../../helpers/HelperFunctions";
import UnregisterLearnServeConfirmationModal from "./Modal/UnregisterLearnServeConfirmationModal";
import { MdDelete } from "react-icons/md";
import { FiDownload } from "react-icons/fi";

export default function LearnServeDetails() {
  const { selectedLanguage } = useLanguage();
  const { t } = useTranslation();
  const params = useParams<{ opportunityId?: string }>();
  const navigate = useNavigate();

  // Get ID from either route params or location state
  const idFromParams = params.opportunityId;
  if (!idFromParams) {
    throw new Error("opportunityId is undefined");
  }
  const id = idFromParams;

  const [flag, _setFlag] = useState(1); // 1 for online, 0 for in-person
  const [showMoreDescription, setShowMoreDescription] = useState(false);
  const { user } = useSelector((state: RootState) => state.auth);
  const authToken = user?.auth_token;
  const [updateLearnServeOpportunity] =
    useUpdateLearnServeOpportunityImagesMutation();
  const [_registerForLearnServeOpportunity, { isLoading: isRegistering }] =
    useRegisterForLearnServeOpportunityMutation();
  const [showConsultationModal, setShowConsultationModal] = useState(false);
  const [modalType, setModalType] = useState<"auth" | "consultation">("auth");
  const [showUnregisterModal, setShowUnregisterModal] = useState(false);
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingImageId, setDeletingImageId] = useState<number | null>(null);
  const [deleteOpportunityImage, { isLoading: deleteLoading }] =
    useDeleteOpportunityImageMutation();

  // Add check to ensure ID is available
  useEffect(() => {
    if (!id) {
      console.error(
        "No opportunity ID found in route params or location state"
      );
      navigate("/learn-serve-opportunities");
      toast.error(t("COMMON.NO_OPPORTUNITY_ID_FOUND"));
      return;
    }
  }, [id, navigate, t]);

  // API call to get learn serve opportunity data
  const {
    data: apiResponse,
    isLoading,
    refetch,
    error,
  } = useGetLearnServeOpportunityByIdQuery(
    { id, passToken: !!authToken }, // Pass id and passToken as an object
    {
      skip: !id, // Skip the query if id is falsy
      refetchOnMountOrArgChange: true, // Force refetch on mount
    }
  ) as {
    data: { data: LearnServeOpportunityData };
    isLoading: boolean;
    refetch: () => void;
    error: any;
  };

  // Handle API errors
  useEffect(() => {
    if (error) {
      // Handle 404 errors specifically
      if (error.status === 404) {
        const errorData = error.data;
        // Show toast message based on selected language
        const errorMessage = selectedLanguage === "ar"
          ? errorData?.message_ar || t("COMMON.LEARN_SERVE_OPPORTUNITY_NOT_FOUND")
          : errorData?.message_en || t("COMMON.LEARN_SERVE_OPPORTUNITY_NOT_FOUND");

        toast.error(errorMessage);

        // Redirect to 404 page
        navigate("/404", { replace: true });
      } else {
        console.error("Error fetching opportunity details:", error);
        toast.error(t("COMMON.ERROR_FETCHING_OPPORTUNITY"));
      }
    }
  }, [error, selectedLanguage, t, navigate]);

  // Refetch data when component mounts or id/authToken changes
  useEffect(() => {
    if (id) {
      refetch();
    }
  }, [id, authToken, refetch]);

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

  const opportunityData = apiResponse?.data;
  const remainingParticipants = Math.max(
    0,
    (Number(opportunityData?.participants_needed) || 0) -
    (Number(opportunityData?.registered_volunteers_count) || 0)
  );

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
      const adjustedIndex = currentCount + index;
      formData.append(`new_opportunity_images_${adjustedIndex}`, file);
      formData.append(
        `new_opportunity_images_is_after_completed_${adjustedIndex}`,
        "true"
      );
    });

    try {
      await updateLearnServeOpportunity({ id, formData }).unwrap();
      toast.success(t("COMMON.TOAST.OPPORTUNITY_IMAGE_UPLOAD_SUCCESS"));
      setFieldValue("documents", []);
      refetch(); // Refetch the opportunity data to get updated images
    } catch (error) {
      console.error("Upload failed:", error);
      toast.error(t("COMMON.TOAST.OPPORTUNITY_IMAGE_UPLOAD_FAILED"));
    }
  };

  // const handleEditClick = () => {
  //   if (opportunityData?.is_creator) {
  //     navigate("/learn-and-share-form", {
  //       state: {
  //         id: opportunityData?.id,
  //         data: opportunityData  // Pass the entire data object
  //       }
  //     });
  //   }
  // };

  // Sample opportunity data for fallback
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

  const [open, setOpen] = useState(false);
  const [modalState, setModalState] = useState(1); // 1 for login, 2 for signup, 3 for role
  const [showEmailVerification, setShowEmailVerification] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [showVolunteerMandateDetails, setShowVolunteerMandateDetails] =
    useState(false);
  const [verificationEmail, setVerificationEmail] = useState("");
  const [mandateDetailsData, setMandateDetailsData] = useState<any>(null);
  const [otp_type, setOtp_type] = useState("");
  const [resetPasswordData, setResetPasswordData] = useState<{
    email: string;
    token: string;
  } | null>(null);
  const [isSubmitting, _setIsSubmitting] = useState(false);
  const [showConfirmRegistrationModal, setShowConfirmRegistrationModal] =
    useState(false);

  // const getTitle = () => {
  //   switch (modalState) {
  //     case 1:
  //       return t("COMMON.JOINUS");
  //     case 2:
  //       return t("COMMON.SIGN_UP");
  //     case 3:
  //       return t("COMMON.TIME");
  //   }
  // };

  const handleRegisterClick = async () => {
    if (!opportunityData?.is_creator) {
      if (authToken) {
        // if (user.is_banned === true && opportunityData?.is_registered) {
        //   toast.error(t("COMMON.BANNED_USER_CANNOT_UNREGISTER"));
        //   return;
        // }
        if (user.is_banned === true && !opportunityData?.is_registered) {
          toast.error(t("COMMON.BANNED_USER_CANNOT_REGISTER"));
          return;
        }
        // Check if user is already registered
        if (opportunityData?.is_registered) {
          setShowUnregisterModal(true);
          return;
        }

        // Check if it's consultation hours type
        const isConsultationHours =
          opportunityData?.learning_type_display &&
          (opportunityData.learning_type_display?.value_en.toLowerCase() ===
            "consultationss" ||
            opportunityData.learning_type_display?.value_ar === "استشارات");

        if (isConsultationHours) {
          setModalType("consultation");
          setShowConsultationModal(true);
        } else {
          // For non-consultation hours, open confirmation modal instead of direct registration
          setShowConfirmRegistrationModal(true);
        }
      } else {
        setModalState(1); // Login modal for unauthenticated user
        setModalType("auth");
        setOpen(true);
      }
    } else {
      navigate("/learn-and-share-form", { state: { id } });
    }
  };

  const handleRepublishClick = () => {
    // Navigate to the learn-and-serve form with the opportunity data but set isRepublish to true
    navigate("/learn-and-share-form", {
      state: {
        id,
        isRepublish: true,
      },
    });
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

  const opportunityDetails = {
    title_ar: opportunityData?.title_ar,
    title_en: opportunityData?.title_en,
    start_date: opportunityData?.start_date,
    isInPerson:
      opportunityData?.format_display?.value_en === "IN PERSON" ? true : false,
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
        type: "learnserve",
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
    return <Loader />; // Show loading message while data is being fetched
  }

  return (
    <div className={`w-full ${selectedLanguage === "ar" ? "rlt" : "ltr"}`}>
      {/* Auth Modal */}
      <Modal
        open={modalType === "auth" && open}
        onClose={() => setOpen(false)}
        disableFilterModalClass={true}
        title={
          modalState === 1
            ? t("COMMON.JOINUS")
            : modalState === 2
              ? t("COMMON.SIGN.UP")
              : t("COMMON.ROLE")
        }
        size={modalState === 2 ? "md" : "sm"}
        footer={
          modalState === 3 ? (
            <div className="flex justify-center w-full gap-5">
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
            onClose={() => setOpen(false)}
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
        ) : null}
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

      {/* Forgot Password Modal */}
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

      {/* Consultation Hours Modal */}
      <Modal
        open={modalType === "consultation" && showConsultationModal}
        onClose={() => setShowConsultationModal(false)}
        title={t("COMMON.CONFIRM_REGISTRATION")}
        size="md"
      >
        <RegisterOnline
          onClose={() => setShowConsultationModal(false)}
          opportunityId={String(opportunityData?.id)}
          opportunityDetails={opportunityDetails}
        />
      </Modal>

      {/* Confirmation Registration Modal */}
      <Modal
        open={showConfirmRegistrationModal}
        onClose={() => setShowConfirmRegistrationModal(false)}
        title={t("COMMON.CONFIRM_REGISTRATION")}
        size="sm"
      >
        <ConfirmRegistrationModal
          opportunityId={String(opportunityData?.id)}
          setOpenForm={() => setShowConfirmRegistrationModal(false)}
          refetch={refetch}
          opportunityDetails={opportunityDetails}
        />
      </Modal>

      {/* Unregister Modal */}

      <Modal
        open={showUnregisterModal}
        onClose={() => setShowUnregisterModal(false)}
        title={t("COMMON.CONFIRM_UNREGISTRATION")}
        size="sm"
      >
        <UnregisterLearnServeConfirmationModal
          opportunityId={id}
          onClose={() => setShowUnregisterModal(false)}
          refetch={refetch}
        />
      </Modal>

      <div className="relative w-full">
        <img
          className="w-full xss2:h-[320px] object-cover"
          src={opportunityData?.opportunity_images?.[0]?.image}
        />
      </div>
      <div className="w-[90%] mobilescreen:w-[100%] py-[40px]  2xl:py-[70px] laptopmain:py-[50px] laptop:py-[40px] lg:py-[40px] lg:mx-0 md:mx-auto mx-auto">
        <div className="grid grid-cols-1 2xl:grid-cols-[470px_auto] xl:grid-cols-[435px_auto] lg:grid-cols-[380px_auto]  2xl:gap-[69px] gap-0 lg:gap-[30px] md:gap-6  ">
          {/* Left Column - Organizer Info */}
          <div className=" ">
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

                <div className="w-[100%] flex flex-col items-center relative bg-[#E5E5E5] md:bottom-[50px] bottom-[50px] lg:pt-[137px] md:pt-[80px] pt-[80px] lg:bottom-[100px] 2xl:px-[44px] lg:px-[20px] px-[20px] 2xl:pb-[70px] lg:pb-[40px] pb-[40px]">
                  <Link
                    to={
                      !opportunityData?.created_by?.is_public
                        ? `/volunteer-private-profile/${opportunityData?.created_by?.id}`
                        : `/public-profile/${opportunityData?.created_by?.id}`
                    }
                  >
                    <div className="text-center shadow-[0px_4px_4px_0px_#00000040] bg-primary-5 rounded-[20px] text-white p-[24px] w-[252px]">
                      <h3 className="2xl:text-xl lg:text-base text-base  font-bold text-white">
                        {opportunityData?.created_by?.full_name}
                      </h3>
                      {/* <p className="2xl:text-xl lg:text-base text-base  font-normal text-white ">
                        {t("COMMON.ORGANIZER")}
                      </p> */}
                      {/* <p className="2xl:text-xl lg:text-base text-base  font-normal text-white ">
                      {/* {opportunityData?.created_by?.user_type === "organization" ? t("COMMON.ORGANIZER") : opportunity.organizer.role} */}
                      {/* {opportunity.organizer.role} */}
                      {/* </p> */}
                    </div>
                  </Link>
                  <div className="w-full pt-5 text-center">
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
                  {/* <button className="mt-[50px] mobilescreen:mt-8 flex items-center text-primary-200 font-medium">
                    <span className="mr-1 flex gap-2 text-primary-5 items-center 2xl:text-xl lg:text-base text-base  font-bold">
                      <IoIosShareAlt className="w-6 h-6" />
                      {t("COMMON.SHARE")}
                    </span>
                  </button> */}
                </div>
              </div>
            </div>
            <div
              className={`mobilescreen:bottom-[50px] sponseritm bg-[#DBDBDB] 2xl:bottom-[100px] lg:bottom-[100px] md:bottom-[60px] relative 2xl:p-[50px] lg:p-[30px] p-[30px] ${!opportunityData?.opportunity_sponsor_images ||
                opportunityData.opportunity_sponsor_images.length === 0
                ? "hidden"
                : ""
                }`}
            >
              <SponsorsVolunteer
                sponsors={opportunityData?.opportunity_sponsor_images || []}
              />
            </div>
            {/* Registered List Button (Left Column, below sponsors) */}
            {opportunityData?.is_creator && (
              <div className="w-[100%] flex flex-col items-center relative bg-[#E5E5E5] md:bottom-[50px] msscreen1:bottom-[70px] mdscreen:bottom-[75px] bottom-[50px] pt-[50px]  lg:bottom-[100px] px-5 2xl:pb-[70px] lg:pb-[40px] pb-[40px]">
                <Button
                  variant="primary"
                  size="medium"
                  onClick={() => {
                    navigate(
                      opportunityData?.learning_type_display?.value_en ===
                        "Course" ||
                        opportunityData?.learning_type_display?.value_en ===
                        "Internship"
                        ? "/leran-share-register-list"
                        : "/learn-share-register-list",
                      { state: { id: opportunityData?.id, start_date: opportunityData?.start_date, end_date: opportunityData?.end_date } }
                    );
                  }}
                  className="xs4:w-[125px]   2xl:!text-lg  xss:w-auto laptop:!w-full  text-sm px-1  font-bold text-primary-5 border-b border-primary-5 xsmall:text-xs !rounded-[20px] md:h-[60px]"
                >
                  <span className="xl:w-[140px] 2xl:w-[200px] lg:w-[95px] xsl:w-[150px] xss:w-[90px] smallscreen1:w-full smallscreen1:text-sm ">
                    {t("COMMON.REGISTERED_LIST")}
                  </span>
                </Button>
              </div>
            )}
          </div>

          {/* Right Column - Opportunity Details */}
          <div className=" lg:pt-[70px] md:pt-0 mobilescreen:pt-0">
            <div className=" mobilescreen:w-[90%] mobilescreen:mx-auto">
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
                {(user
                  ? user.is_verified === true
                  : true) &&
                  (opportunityData?.is_creator || // Always show for creator
                    (moment.utc().isSameOrBefore(
                      moment.utc(opportunityData?.due_date),
                      "day"
                    ) && // ⛔ hide for non-creators after due date
                      ((opportunityData?.is_registered &&
                        opportunityData?.opportunity_status !== "completed") || // Show for registered users unless completed
                        (user?.user_type !== "organization" &&
                          !(
                            (
                              !opportunityData?.is_creator &&
                              (moment().isAfter(
                                moment(opportunityData?.start_date).subtract(
                                  1,
                                  "days"
                                ).endOf("day")
                              ) || // past start date
                                opportunityData?.registered_volunteers_count >=
                                opportunityData?.participants_needed)
                            ) // full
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
                      disabled={isRegistering}
                    >
                      {opportunityData?.is_creator &&
                        (opportunityData?.opportunity_status === "completed" ||
                          opportunityData?.opportunity_status === "inprogress" ||
                          moment().isAfter(
                            moment(opportunityData?.start_date).startOf("day")
                          ))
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
                    {
                      opportunityData?.learning_type_display?.[
                      selectedLanguage == "ar" ? "value_ar" : "value_en"
                      ]
                    }
                  </span>
                </p>
              </div>

              <div
                className={`grid grid-cols-1 md:grid-cols-2 ${opportunityData?.is_creator ? "" : ""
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
                  <p className="text-secondary-102 2xl:text-xl lg:text-base text-base font-bold">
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
                  <p className="text-secondary-102 2xl:text-xl lg:text-base text-base font-bold">
                    {formatSingleDate(
                      opportunityData?.end_date,
                      selectedLanguage,
                      t
                    )}
                  </p>
                </div>
                <div className="flex items-center  font-bold  2xl:text-xl lg:text-base text-base  gap-2">
                  <img
                    className={`${selectedLanguage == "ar" ? "ml-3" : "mr-3"
                      } w-5 h-5 object-contain`}
                    src={timeicn}
                  />
                  <p className="font-bold text-secondary-102">
                    {moment(opportunityData?.start_time, "HH:mm:ss").format(
                      "hh:mm"
                    )}
                  </p>
                  <p className=" text-primary-5 font-bold ">
                    {moment(opportunityData?.start_time, "HH:mm:ss").format(
                      "a"
                    ) === "am"
                      ? t("COMMON.AM")
                      : t("COMMON.PM")}{" "}
                  </p>
                  <p className="text-secondary-102 font-bold ">
                    -{" "}
                    {moment(opportunityData?.end_time, "HH:mm:ss").format(
                      "hh:mm"
                    )}
                  </p>
                  <p className=" text-primary-5 font-bold ">
                    {moment(opportunityData?.end_time, "HH:mm:ss").format(
                      "a"
                    ) === "am"
                      ? t("COMMON.AM")
                      : t("COMMON.PM")}
                  </p>
                </div>
              </div>
              <div className="flex gap-7 items-center ">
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
                    <div className="flex items-center gap-2  mb-5 mobilescreen:mb-3.5">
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
                  </div>
                  <div className="w-1/2 xss:w-full">
                    {" "}
                    <div className="flex items-center gap-2 mb-5 mobilescreen:mb-3.5">
                      {opportunityData?.format_display ? (
                        <>
                          <img
                            className={`${selectedLanguage == "ar" ? "ml-3" : "mr-3"
                              } w-5 h-5 object-contain`}
                            src={
                              opportunityData.format_display.value_en ===
                                "IN PERSON"
                                ? inperson
                                : online
                            }
                            alt="Format Icon"
                          />
                          <p className="text-secondary-102 2xl:text-xl lg:text-base text-base font-bold">
                            {selectedLanguage === "ar"
                              ? opportunityData.format_display.value_ar
                              : opportunityData.format_display.value_en}
                          </p>
                        </>
                      ) : (
                        <>
                          <img
                            className={`${selectedLanguage == "ar" ? "ml-3" : "mr-3"
                              } w-5 h-5 object-contain`}
                            src={flag === 0 ? inperson : online}
                            alt="Format Icon"
                          />
                          <p className="text-secondary-102 2xl:text-xl lg:text-base text-base font-bold">
                            {flag === 0 ? "IN PERSON" : t("COMMON.ONLINE")}
                          </p>
                        </>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mb-5 mobilescreen:mb-3.5">
                      {opportunityData?.format_display?.value_en ===
                        "IN PERSON" ? (
                        <>
                          <img
                            className={`${selectedLanguage == "ar"
                              ? "ml-3 right-[3px]"
                              : "mr-3 left-[3px]"
                              } w-5 h-5 object-contain relative`}
                            src={location}
                          />
                          <div className="">
                            <p
                              className="text-secondary-102 2xl:text-xl lg:text-base text-base font-bold line-clamp-1 cursor-pointer hover:underline"
                              onClick={() =>
                                openGoogleMaps(
                                  Number(opportunityData?.latitude),
                                  Number(opportunityData?.longitude)
                                )
                              }
                              title={
                                opportunityData?.location_ar ||
                                  opportunityData?.location_en !==
                                  t("COMMON.LOADING")
                                  ? selectedLanguage == "ar"
                                    ? opportunityData?.location_ar
                                    : opportunityData?.location_en
                                  : t("COMMON.ADDRESS_NOT_FOUND")
                              }
                            >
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
                        </>
                      ) : opportunityData?.format_display?.value_en ===
                        "ONLINE" ? (
                        <>
                          <img
                            className={`${selectedLanguage == "ar" ? "ml-3" : "mr-3"
                              } w-5 h-5 object-contain`}
                            src={onlinelink}
                          />
                          <div className=" flex gap-3 items-center">
                            {opportunityData?.is_creator ||
                              opportunityData?.is_registered ? (
                              <a
                                href={
                                  opportunityData?.link
                                    ? opportunityData.link
                                    : "#"
                                }
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-secondary-102 2xl:text-xl lg:text-base text-base font-bold cursor-pointer hover:underline"
                              >
                                {t("COMMON.ONLINELINK")}
                              </a>
                            ) : (
                              <>
                                <p className="text-secondary-102 2xl:text-xl lg:text-base text-base font-bold">
                                  {t("COMMON.ONLINELINK")}
                                </p>
                                <div className="relative inline-block group">
                                  <img
                                    src={linkinfo}
                                    className="cursor-pointer"
                                  />
                                  <div className="absolute left-full top-1/2 transform -translate-y-1/2 ml-2 bg-white rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 w-[200px] z-50 p-3 xsl:w-[220px] xss:w-[150px] xsl:left-auto xsl:right-[100%] xss:left-[100%] xss:right-auto">
                                    {t("COMMON.LINK_AFTER_REGISTRATION")}
                                  </div>
                                </div>
                              </>
                            )}
                          </div>
                        </>
                      ) : (
                        // Fallback to the original code using flag
                        <>
                          {flag === 0 ? (
                            <>
                              <img
                                className={`${selectedLanguage == "ar" ? "ml-3" : "mr-3"
                                  } w-5 h-5 object-contain`}
                                src={location}
                              />
                              <div className="">
                                <p className=" text-secondary-102 2xl:text-xl lg:text-base text-base  font-bold">
                                  {opportunityData?.location_ar ||
                                    opportunityData?.location_en
                                    ? opportunityData?.[
                                    selectedLanguage == "ar"
                                      ? "location_ar"
                                      : "location_en"
                                    ]
                                    : t("COMMON.ADDRESS_NOT_FOUND")}
                                </p>
                              </div>
                            </>
                          ) : (
                            <>
                              <img
                                className={`${selectedLanguage == "ar" ? "ml-3" : "mr-3"
                                  } w-5 h-5 object-contain`}
                                src={onlinelink}
                              />
                              <div className="flex gap-3 items-center">
                                {opportunityData?.is_creator ? (
                                  <a
                                    href={
                                      opportunityData?.link
                                        ? opportunityData.link
                                        : "#"
                                    }
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-secondary-102 2xl:text-xl lg:text-base text-base font-bold cursor-pointer hover:underline"
                                  >
                                    {t("COMMON.ONLINELINK")}
                                  </a>
                                ) : (
                                  <>
                                    <p className="text-secondary-102 2xl:text-xl lg:text-base text-base font-bold">
                                      {t("COMMON.ONLINELINK")}
                                    </p>
                                    <div className="relative inline-block group">
                                      <img
                                        src={linkinfo}
                                        className="cursor-pointer"
                                      />
                                      <div className="absolute left-full top-1/2 transform -translate-y-1/2 ml-2 bg-white rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 w-[250px] z-50 p-3">
                                        {t("COMMON.LINK_AFTER_REGISTRATION")}
                                      </div>
                                    </div>
                                  </>
                                )}
                              </div>
                            </>
                          )}
                        </>
                      )}
                    </div>
                    {(opportunityData?.learning_type_display?.value_en ===
                      "Course" ||
                      opportunityData?.learning_type_display?.value_en ===
                      "Internship") && (
                        <div className="flex items-center gap-2  mb-5 mobilescreen:mb-3.5">
                          <img
                            className={`${selectedLanguage == "ar" ? "ml-3" : "mr-3"
                              } w-5 h-5 object-contain`}
                            src={certificate}
                          />
                          <p className="2xl:text-xl lg:text-base text-base  font-bold text-primary-5">
                            {opportunityData?.certificate_type_display
                              ? selectedLanguage === "ar"
                                ? opportunityData.certificate_type_display.value_ar
                                : opportunityData.certificate_type_display.value_en
                              : t("COMMON.CERTIFICATE_ATTENDANCE")}
                          </p>
                        </div>
                      )}
                    <div className="flex items-center gap-2  mb-5 mobilescreen:mb-3.5">
                      <img
                        className={`${selectedLanguage == "ar" ? "ml-3" : "mr-3"
                          } w-5 h-5 object-contain`}
                        src={nationality}
                      />
                      {/* <p className="2xl:text-xl lg:text-base text-base  font-bold text-primary-5">
                                        {t("COMMON.NATIONALITY")}
                                      </p> */}
                      <p className="2xl:text-xl lg:text-base text-base  font-bold text-primary-5">
                        {opportunityData?.is_kuwaitis == true
                          ? t("COMMON.KUWAITIS.ONLY")
                          : t("COMMON.ALL.NATIONALITY")}
                      </p>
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
                            "completed") || // Show for registered users unless completed
                            (user?.user_type !== "organization" &&
                              !(
                                (
                                  !opportunityData?.is_creator &&
                                  (moment().isAfter(
                                    moment(
                                      opportunityData?.start_date
                                    ).subtract(1, "days").endOf("day")
                                  ) || // past start date
                                    opportunityData?.registered_volunteers_count >=
                                    opportunityData?.participants_needed)
                                ) // full
                              ))))) && (
                        <Button
                          variant="primary"
                          size="medium"
                          className="whitespace-nowrap my-6 w-full !h-14"
                          onClick={
                            opportunityData?.is_creator &&
                              (opportunityData?.opportunity_status ===
                                "completed" ||
                                opportunityData?.opportunity_status ===
                                "inprogress" ||
                                moment().isAfter(
                                  moment(opportunityData?.start_date).startOf(
                                    "day"
                                  )
                                ))
                              ? handleRepublishClick
                              : handleRegisterClick
                          }
                          disabled={isRegistering}
                        >
                          {opportunityData?.is_creator &&
                            (opportunityData?.opportunity_status ===
                              "completed" ||
                              opportunityData?.opportunity_status ===
                              "inprogress" ||
                              moment().isAfter(
                                moment(opportunityData?.start_date).startOf("day")
                              ))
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
              </div>
              {/* Description */}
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
                  className="2xl:text-lg lg:text-sm text-sm font-normal text-secondary-102"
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
                <div className="flex flex-wrap gap-6 mt-6 xss:gap-2 items-center mb-6">
                  <img src={label} />
                  {opportunityData.interest_display.map(
                    (
                      interest: {
                        id: string | number;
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
                          className={`text-sm py-[13px] xss:py-2 xss:px-4 xss:text-xs px-8 rounded-[20px] ${textColor} cursor-pointer hover:opacity-80 transition-opacity`}
                          onClick={() => navigate(`/learn-and-share-list?tags=${encodeURIComponent(selectedLanguage === "ar" ? interest.value_ar : interest.value_en)}`)}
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
                  <div className="pt-[50px] pb-2">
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
              {(() => {
                const afterCompletedImages =
                  opportunityData?.opportunity_images?.filter(
                    (img) => img.is_after_completed
                  );

                return afterCompletedImages?.length > 0 ? (
                  <div className="relative mt-6 pb-4">
                    <div className="w-full overflow-hidden">
                      <div
                        className="flex overflow-x-auto pb-4 gap-4"
                        id="style-1"
                      >
                        {afterCompletedImages.map((img) => (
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
                ) : null;
              })()}
            </div>

            {opportunityData?.opportunity_status === "completed" && (
              <UserFeedback
                opportunityId={opportunityData?.id}
                isAttended={opportunityData?.is_attended ?? false}
              />
            )}
          </div>
        </div>
      </div>

      {/* Sponsors Section */}
      <div className="border-t border pt-[40px]  2xl:pt-[70px] laptopmain:pt-[50px] laptop:pt-[40px] lg:pt-[40px]">
        <SponsersHome />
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
