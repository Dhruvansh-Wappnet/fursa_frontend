import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "../../components/Inputs/Button";
import Sponsors from "../Homepage/Sponsors";
import { Modal } from "../../components/Modal";
import LoginUserModal from "../Opportunities/VolunteerEvent/LoginUserModal";
import NotLoginUserModal from "../Opportunities/VolunteerEvent/NotLoginUserModal";
import rightarrow from "../../assets/voluneteerevent/rightarrows.svg";
import Title from "../../components/Title";
import SponsorsVolunteer from "../Opportunities/VolunteerEvent/Sponsers";
import label from "../../assets/voluneteerevent/label.svg";
import AddToCalendar from "../../components/AddToCalendar";

import dateicn from "../../assets/homepage/dateicn.svg";
import timeicn from "../../assets/homepage/timeicn.svg";
import location from "../../assets/homepage/locations.svg";
import age from "../../assets/voluneteerevent/age.svg";
import gender from "../../assets/voluneteerevent/gender.svg";
import learn_type from "../../assets/homepage/learn_type.svg";

import { useLanguage } from "../../context/LanguageContext";
import { Link, useNavigate, useParams } from "react-router-dom";
import RegisterFeeModal from "./RegistrationFeeModal";
import { useSelector } from "react-redux";
import { RootState } from "../../store/store";
import facebook from "../../assets/profile/facebook.svg";
import instagram from "../../assets/profile/instagram.svg";
import linkdin from "../../assets/profile/linkdin.svg";
import whtsapp from "../../assets/profile/whatsapp.svg";
import twitter from "../../assets/profile/twitter.svg";
import dummyimg2 from "../../assets/profile/org_profile.svg";
import { useGetEventByIdQuery } from "../../services/authService";
import { formatSingleDate } from "../../helpers/HelperFunctions";
import Loader from "../../components/UI/Loader";
import moment from "moment";
import { toast } from "sonner";
import EmailVerification from "../Auth/EmailVarification";
import ForgotPassword from "../Auth/ForgotPassword";
import ResetPassword from "../Auth/ResetPassword";
import VolunteerMandateDetails from "../Auth/components/VolunteerMandateDetails";
import { EventData } from "../../lib/Types/commonTypes";
import EventRegistrationModal from "./Modal/EventRegistrationModal";
import { IoIosArrowUp, IoIosArrowDown } from "react-icons/io";
import EventFeedback from "./EventFeedback";
import TimeSlotRegistrationModal from "./Modal/TimeSlotRegistrationModal";
import EventUnregisterConfirmationModal from "./Modal/EventUnregisterConfirmationModal";

export default function EventDetails() {
  const { selectedLanguage } = useLanguage();
  const { eventId } = useParams();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [modalState, setModalState] = useState(3);
  const getTitle = () => {
    switch (modalState) {
      case 1:
        return t("COMMON.JOINUS");
      case 2:
        return t("COMMON.SIGN.UP");
      case 3:
        return t("COMMON.REGISTARTION.FEE");
      case 4:
        return t("COMMON.CONFIRM_REGISTRATION");
      case 5:
        return t("COMMON.TIME");
      case 6:
        return t("COMMON.CONFIRM_UNREGISTRATION");
    }
  };

  if (!eventId) {
    throw new Error("eventId is undefined");
  }
  const id = eventId;
  const { user } = useSelector((state: RootState) => state.auth);
  const authToken = user?.auth_token;
  const [showEmailVerification, setShowEmailVerification] = useState(false);
  const [verificationEmail, setVerificationEmail] = useState("");
  const [showVolunteerMandateDetails, setShowVolunteerMandateDetails] =
    useState(false);
  const [mandateDetailsData, setMandateDetailsData] = useState<any>(null);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [otp_type, setOtp_type] = useState("");
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [showMoreDescription, setShowMoreDescription] = useState(false);
  const [resetPasswordData, setResetPasswordData] = useState<{
    email: string;
    token: string;
  } | null>(null);
  const {
    data: apiResponse,
    isLoading,
    refetch,
    error,
  } = useGetEventByIdQuery(
    { id, passToken: !!authToken }, // Pass id and passToken as an object
    { skip: !id } // Optional: Skip the query if id is falsy
  ) as {
    data: { data: EventData };
    isLoading: boolean;
    refetch: () => void;
    error: any;
  };
  const eventData = apiResponse?.data;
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
        ? errorData?.message_ar || t("COMMON.EVENT_NOT_FOUND")
        : errorData?.message_en || t("COMMON.EVENT_NOT_FOUND");

      toast.error(errorMessage);

      // Redirect to 404 page
      navigate("/404", { replace: true });
    }
  }, [error, selectedLanguage, t, navigate]);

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

  const handleRegisterClick = () => {
    if (!eventData?.is_creator) {
      if (authToken) {
        if (eventData.paid_registration) {
          if (eventData?.is_registered) {
            return;
          } else {
            if (
              eventData?.attendance_type_display?.value_en == "Fixed Date Entry"
            ) {
              setModalState(5);
            } else {
              setModalState(3); // Authenticated user
            }
          }
        } else {
          if (eventData?.is_registered) {
            setModalState(6);
          } else {
            setModalState(4);
          }
        }
      } else {
        setModalState(1); // Not authenticated
      }
      setOpen(true); // Open the modal
    } else {
      navigate("/event-form", { state: { id } });
    }
  };

  const handleRepublishClick = () => {
    // Navigate to the event form with the opportunity data but set isRepublish to true
    // This will signal to create a new event instead of updating the existing one
    navigate("/event-form", {
      state: {
        id,
        isRepublish: true,
      },
    });
  };

  const opportunityDetails = {
    title_ar: eventData?.title_ar,
    title_en: eventData?.title_en,
    start_date: eventData?.start_date,
    isInPerson: true,
  };
  if (isLoading) {
    return <Loader />; // Show loading message
  }

  return (
    <div className={`w-full ${selectedLanguage === "ar" ? "rlt" : "ltr"}`}>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={getTitle()} // Change title dynamically
        size={modalState === 2 ? "md" : modalState === 5 ? "md" : "sm"} // Change size dynamically
        footer={
          modalState === 3 ? (
            <div className="flex justify-center w-full gap-5 ">
              <Button variant="primary" size="medium" className="xss:!w-full">
                {t("COMMON.PAY_NOW")}
              </Button>
            </div>
          ) : null
        } // Properly handle footer dynamically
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
        ) : modalState == 3 ? (
          <RegisterFeeModal />
        ) : modalState == 4 ? (
          <EventRegistrationModal
            eventId={String(eventData?.id)}
            setOpenForm={() => setOpen(false)}
            refetch={refetch}
            opportunityDetails={opportunityDetails}
          />
        ) : modalState === 5 ? (
          <TimeSlotRegistrationModal
            onClose={() => setOpen(false)}
            eventId={String(eventData?.id)}
            eventDetails={opportunityDetails}
          />
        ) : modalState === 6 ? (
          <EventUnregisterConfirmationModal
            eventId={String(eventData?.id)}
            onClose={() => setOpen(false)}
            refetch={refetch}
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
          src={eventData?.event_images[0]?.image}
        />
      </div>
      <div className="w-[90%] mobilescreen:w-[100%] py-[40px]  2xl:py-[70px] laptopmain:py-[50px] laptop:py-[40px] lg:py-[40px] lg:mx-0 md:mx-auto mx-auto">
        <div className="grid grid-cols-1 2xl:grid-cols-[470px_auto] xl:grid-cols-[435px_auto] lg:grid-cols-[380px_auto]  2xl:gap-[69px] gap-0 lg:gap-[30px] md:gap-6  ">
          {/* Left Column - Organizer Info */}
          <div className="">
            <div className="">
              <div className="flex flex-col items-center">
                <Link
                  to={
                    !eventData?.created_by?.is_public
                      ? `/volunteer-private-profile/${eventData?.created_by?.id}`
                      : `/public-profile/${eventData?.created_by?.id}`
                  }
                >
                  <img
                    src={eventData?.created_by?.profile_pic || dummyimg2}
                    alt={eventData?.created_by?.full_name}
                    className="bg-white object-cover relative z-10 2xl:w-[300px] lg:w-[200px] w-[200px] xss:w-[130px] 2xl:h-[300px] lg:h-[200px] h-[200px] xss:h-[130px] object-cover rounded-full border-2 border-primary-5"
                  />
                </Link>

                <div className="w-[100%] flex flex-col items-center relative bg-[#E5E5E5] md:bottom-[50px] bottom-[50px] lg:pt-[137px] md:pt-[80px] pt-[80px] lg:bottom-[100px] 2xl:px-[44px] lg:px-[20px] px-[20px] 2xl:pb-[70px] lg:pb-[40px] pb-[40px]">
                  <Link
                    to={
                      !eventData?.created_by?.is_public
                        ? `/volunteer-private-profile/${eventData?.created_by?.id}`
                        : `/public-profile/${eventData?.created_by?.id}`
                    }
                  >
                    <div className="text-center shadow-[0px_4px_4px_0px_#00000040] bg-primary-5 rounded-[20px] text-white p-[24px] w-[252px]">
                      <h3 className="2xl:text-xl lg:text-base text-base  font-bold text-white">
                        {eventData?.created_by?.full_name}
                      </h3>
                      {/* <p className="2xl:text-xl lg:text-base text-base  font-normal text-white ">
                        {t("COMMON.ORGANIZER")}
                      </p> */}
                    </div>
                  </Link>
                  <div className="w-full pt-5  text-center">
                    {/* <h4 className="2xl:text-[40px] lg:text-[32px]  text-[32px] font-bold text-primary-5 mb-5 mobilescreen:mb-3.5">
                      {t("COMMON.ORGANIZER")}
                    </h4> */}
                    {(eventData?.created_by.facebook_link ||
                      eventData?.created_by.twitter_link ||
                      eventData?.created_by.whatsapp_link ||
                      eventData?.created_by.instagram_link ||
                      eventData?.created_by.linkedin_link) && (
                        <div>
                          {/* <h3 className="font-bold inline-block mr-2 text-primary-5">
                          {t("COMMON.SOCIAL_MEDIA")} :
                        </h3> */}
                          <div className="mt-3  flex gap-3 justify-center">
                            {eventData?.created_by.facebook_link && (
                              <a
                                target="_blank"
                                href={eventData?.created_by.facebook_link}
                              >
                                <img
                                  className="w-[31px] h-[31px]"
                                  src={facebook}
                                />
                              </a>
                            )}
                            {eventData?.created_by.twitter_link && (
                              <a
                                target="_blank"
                                href={eventData?.created_by.twitter_link}
                              >
                                <img
                                  className="w-[31px] h-[31px]"
                                  src={twitter}
                                />
                              </a>
                            )}
                            {eventData?.created_by.whatsapp_link && (
                              <a
                                target="_blank"
                                href={eventData?.created_by.whatsapp_link}
                              >
                                <img
                                  className="w-[31px] h-[31px]"
                                  src={whtsapp}
                                />
                              </a>
                            )}
                            {eventData?.created_by.instagram_link && (
                              <a
                                target="_blank"
                                href={eventData?.created_by.instagram_link}
                              >
                                <img
                                  className="w-[31px] h-[31px]"
                                  src={instagram}
                                />
                              </a>
                            )}
                            {eventData?.created_by.linkedin_link && (
                              <a
                                target="_blank"
                                href={eventData?.created_by.linkedin_link}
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
                </div>
              </div>
              <div
                className={`mobilescreen:bottom-[50px] sponseritm bg-[#DBDBDB] 2xl:bottom-[100px] lg:bottom-[100px] md:bottom-[60px] relative 2xl:p-[50px] laptopmain:px-12 laptops:px-10  lg:p-[30px] p-[30px] ${!eventData?.event_sponsor_images ||
                  eventData.event_sponsor_images.length === 0
                  ? "hidden"
                  : ""
                  }`}
              >
                <SponsorsVolunteer
                  sponsors={eventData?.event_sponsor_images || []}
                  isEvent={true}
                />
              </div>
            </div>
          </div>

          {/* Right Column - Opportunity Details */}
          <div className=" lg:pt-[70px] md:pt-0 mobilescreen:pt-0">
            <div className=" mobilescreen:w-[90%] mobilescreen:mx-auto">
              <div className="flex justify-between items-start ">
                <h2 className="lg:w-[75%] md:w-[75%] pb-5 mediumscreen1:w-[70%] xsl:w-[80%] xss:w-full mobilescreen:pb-3.5">
                  <Title
                    text={
                      eventData?.[
                      eventData?.primary_language === "ar" ? "title_ar" : "title_en"
                      ]
                    }
                    variant="default"
                    hasMargin={false}
                    className="2xl:leading-[50px] lg:leading-[40px] md:leading-[42px] mediumscreen1:leading-[44px] mobilescreen:leading-[32px] text-start"
                  />
                </h2>

                {(() => {
                  const isCreator = eventData?.is_creator;
                  const eventStatus = eventData?.event_status;

                  // ✅ Creator block (check user verified + not banned)
                  if (
                    isCreator &&
                    user &&
                    user.is_verified === true &&
                    user.is_banned !== true
                  ) {
                    return (
                      <Button
                        variant="primary"
                        size="medium"
                        className="whitespace-nowrap block xss:hidden"
                        onClick={
                          eventStatus === "completed" ||
                            eventStatus === "inprogress"
                            ? handleRepublishClick
                            : handleRegisterClick
                        }
                      >
                        {eventStatus === "completed" ||
                          eventStatus === "inprogress"
                          ? t("COMMON.REPOST")
                          : t("COMMON.EDIT_TEXT")}
                      </Button>
                    );
                  }

                  // ✅ Non-creator block - show Event Link button for upcoming and inprogress status (exclude Free Event)
                  if (
                    !isCreator &&
                    eventData?.registration_link &&
                    eventData?.participation_type_display?.value_en !== "Free Event" &&
                    (eventStatus === "upcoming" ||
                      eventStatus === "inprogress")
                  ) {
                    return (
                      <Button
                        variant="primary"
                        size="medium"
                        className="whitespace-nowrap block xss:hidden"
                        onClick={() => window.open(eventData.registration_link, "_blank")}
                      >
                        {t("COMMON.REGISTRATION_LINK")}
                      </Button>
                    );
                  }

                  return null;
                })()}
              </div>

              <div className="flex items-center text-gray-600 text-sm  pb-5 mobilescreen:pb-3.5">
              </div>
              <div className="flex items-center text-gray-600 text-sm  pb-5 mobilescreen:pb-3.5 gap-2">
                <img
                  src={learn_type}
                  className={`${selectedLanguage == "ar" ? "ml-2" : "mr-2"
                    } w-5 h-5 object-contain`}
                  alt="Learning Type"
                />
                <p className="text-primary-5 2xl:text-xl lg:text-base text-base  font-bold">
                  {" "}
                  {t("COMMON.TYPE")} :
                  <span className="text-secondary-102 font-bold">
                    {" "}
                    {
                      eventData?.event_type_display?.[
                      selectedLanguage == "ar" ? "value_ar" : "value_en"
                      ]
                    }
                  </span>
                </p>
              </div>

              <div
                className={`grid grid-cols-1 md:grid-cols-2 ${eventData?.is_creator || eventData?.has_scan_permission
                  ? ""
                  : ""
                  }`}
              >
                <div className="flex items-center pb-5 mobilescreen:pb-3.5 gap-2">
                  <img
                    className={`${selectedLanguage == "ar" ? "ml-2" : "mr-2"
                      } w-5 h-5 object-contain`}
                    src={dateicn}
                  />
                  <p className="2xl:text-xl lg:text-base text-base  font-bold text-primary-5">
                    {t("COMMON.START.DATE")} :
                  </p>
                  <p className="font-bold text-secondary-102 2xl:text-xl lg:text-base text-base ">
                    {formatSingleDate(
                      eventData?.start_date,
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
                    {formatSingleDate(eventData?.end_date, selectedLanguage, t)}
                  </p>
                </div>
                <div className="flex items-center font-bold 2xl:text-xl lg:text-base text-base gap-2">
                  <img
                    className={`${selectedLanguage == "ar" ? "ml-3" : "mr-3"
                      } w-5 h-5 object-contain`}
                    src={timeicn}
                  />
                  <p className="text-secondary-102 font-bold">
                    {moment(eventData?.start_time, "HH:mm:ss").format("hh:mm")}
                  </p>
                  <p className=" text-primary-5">
                    {moment(eventData?.start_time, "HH:mm:ss").format("a") ===
                      "am"
                      ? t("COMMON.AM")
                      : t("COMMON.PM")}
                  </p>
                  <p className=" text-secondary-102 font-bold">-</p>
                  <p className="text-secondary-102 font-bold">
                    {moment(eventData?.end_time, "HH:mm:ss").format("hh:mm")}
                  </p>
                  <p className=" text-primary-5">
                    {moment(eventData?.end_time, "HH:mm:ss").format("a") ===
                      "am"
                      ? t("COMMON.AM")
                      : t("COMMON.PM")}
                  </p>
                </div>
              </div>
              {/* <div
                className={`flex gap-7 xsmall:gap-2 items-center ${authToken && eventData ? "pt-5 mobilescreen:pt-3.5" : ""
                  }`}
              > */}
              <div className="flex gap-[20px] items-center extrasmall:gap-[10px]">
                {authToken && (
                  <div className="pt-5 mobilescreen:pt-3.5">
                    <AddToCalendar payload={eventData} />
                  </div>
                )}
              </div>

              <div className="border-b mb-6">
                <div className="flex xss:flex-col">
                  <div className="w-1/2 xss:w-full pt-5 mobilescreen:pt-3.5">
                    {" "}
                    <div className="flex items-center mb-5 mobilescreen:mb-3.5 gap-2">
                      <img
                        className={`${selectedLanguage == "ar" ? "ml-3" : "mr-3"
                          } w-5 h-5 object-contain`}
                        src={location}
                      />
                      <div className="hover:underline">
                        <p
                          onClick={() =>
                            openGoogleMaps(
                              Number(eventData?.latitude),
                              Number(eventData?.longitude)
                            )
                          }
                          title={
                            eventData?.location_ar ||
                              eventData?.location_en !== t("COMMON.LOADING")
                              ? selectedLanguage == "ar"
                                ? eventData?.location_ar
                                : eventData?.location_en
                              : t("COMMON.ADDRESS_NOT_FOUND")
                          }
                          className="text-secondary-102 2xl:text-xl lg:text-base text-base line-clamp-1 font-bold cursor-pointer"
                        >
                          {(
                            eventData?.[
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
                    {eventData?.from_age && (
                      <div className="flex items-center gap-2  mb-5 mobilescreen:mb-3.5">
                        <img
                          className={`${selectedLanguage == "ar" ? "ml-3" : "mr-3"
                            } w-5 h-5 object-contain`}
                          src={age}
                        />
                        <p className="text-secondary-102 2xl:text-xl lg:text-base text-base font-bold">
                          {t("COMMON.AGE")} :
                        </p>
                        <p className="2xl:text-xl lg:text-base text-base font-bold text-primary-5">
                          {eventData?.from_age}
                          {eventData?.to_age ? (
                            <>
                              <span className="text-secondary-102 font-bold">
                                {" "}
                                -{" "}
                              </span>
                              {eventData?.to_age}
                            </>
                          ) : (
                            <span className="text-primary-5 font-bold">
                              {" "}
                              +{" "}
                            </span>
                          )}
                        </p>
                      </div>
                    )}
                    {eventData?.gender_display?.value_en && (
                      <div className="flex items-center gap-2 mb-5 mobilescreen:mb-3.5">
                        <img
                          className={`${selectedLanguage == "ar" ? "ml-3" : "mr-3"
                            } w-5 h-5 object-contain`}
                          src={gender}
                        />
                        <p className="text-primary-5 2xl:text-xl lg:text-base text-base font-bold">
                          {t("COMMON.GENDER")} :
                        </p>
                        <p className="text-secondary-102 2xl:text-xl lg:text-base text-base font-bold">
                          {
                            eventData?.gender_display?.[
                            selectedLanguage === "ar"
                              ? "value_ar"
                              : "value_en"
                            ]
                          }
                        </p>
                      </div>
                    )}
                  </div>
                  <div className="w-1/2 xss:w-full pt-5 xss:pt-0 xsl:pt-3.5">
                    {" "}
                  </div>
                  <div className="hidden xss:block">
                    {(() => {
                      const isCreator = eventData?.is_creator;
                      const eventStatus = eventData?.event_status;

                      // ✅ Creator block (check user verified + not banned)
                      if (
                        isCreator &&
                        user &&
                        user.is_verified === true &&
                        user.is_banned !== true
                      ) {
                        return (
                          <Button
                            variant="primary"
                            size="medium"
                            className="whitespace-nowrap my-6 w-full !h-14"
                            onClick={
                              eventStatus === "completed" ||
                                eventStatus === "inprogress"
                                ? handleRepublishClick
                                : handleRegisterClick
                            }
                          >
                            {eventStatus === "completed" ||
                              eventStatus === "inprogress"
                              ? t("COMMON.REPOST")
                              : t("COMMON.EDIT_TEXT")}
                          </Button>
                        );
                      }

                      // ✅ Non-creator block - show Event Link button for upcoming and inprogress status (exclude Free Event)
                      if (
                        !isCreator &&
                        eventData?.registration_link &&
                        eventData?.participation_type_display?.value_en !== "Free Event" &&
                        (eventStatus === "upcoming" ||
                          eventStatus === "inprogress")
                      ) {
                        return (
                          <Button
                            variant="primary"
                            size="medium"
                            className="whitespace-nowrap my-6 w-full !h-14"
                            onClick={() => window.open(eventData.registration_link, "_blank")}
                          >
                            {t("COMMON.REGISTRATION_LINK")}
                          </Button>
                        );
                      }

                      return null;
                    })()}
                  </div>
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
                  {((eventData?.primary_language === "ar" &&
                    eventData?.description_ar &&
                    eventData.description_ar.length > 300) ||
                    (eventData?.primary_language !== "ar" &&
                      eventData?.description_en &&
                      eventData.description_en.length > 300)) && (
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
                      eventData?.primary_language === "ar"
                        ? eventData?.description_ar &&
                          eventData.description_ar.length > 300
                          ? showMoreDescription
                            ? eventData.description_ar
                            : eventData.description_ar.substring(0, 300) + "..."
                          : eventData?.description_ar || ""
                        : eventData?.description_en &&
                          eventData.description_en.length > 300
                          ? showMoreDescription
                            ? eventData.description_en
                            : eventData.description_en.substring(0, 300) + "..."
                          : eventData?.description_en || "",
                  }}
                />
              </div>
              {eventData?.interest_display?.length > 0 && (
                <div className="flex flex-wrap gap-6 mt-6 mb-6 xss:gap-2 items-center">
                  <img src={label} />
                  {eventData?.interest_display?.map(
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
                          className={`text-sm py-[13px] xss:py-2 xss:px-4 xss:text-xs px-8 rounded-[20px] ${textColor} cursor-pointer hover:opacity-80 transition-opacity`}
                          onClick={() => navigate(`/events-and-activities?tags=${encodeURIComponent(selectedLanguage === "ar" ? interest.value_ar : interest.value_en)}`)}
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
            </div>
            {eventData?.event_status === "completed" && (
              <EventFeedback
                eventId={eventData?.id}
              // isAttended={eventData?.is_registered}
              />
            )}
          </div>
        </div>
      </div>

      {/* Sponsors Section */}

      <div className="border-t border pt-[40px]  2xl:pt-[70px] laptopmain:pt-[50px] laptop:pt-[40px] lg:pt-[40px] ">
        <Sponsors />
      </div>
    </div>
  );
}
