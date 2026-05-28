import { useEffect, useState } from "react";
import menuicn from "../assets/auth/lucide-menu.svg";
import LanguageSelection from "../components/LanguageSelection";
import logo from "../assets/auth/logo.svg";
import { Button } from "../components/Inputs/Button";
import profileicn from "../assets/auth/profileimg.svg";
import partner from "../assets/auth/partners.svg";
import aboutus from "../assets/auth/aboutus.svg";
import contactus from "../assets/auth/contactus.svg";
import { RiCloseFill } from "react-icons/ri";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../store/store";
import accountsetting from "../assets/auth/accountsetting.svg";
import volunteerprofile from "../assets/auth/volunteerprofile.svg";
import qrcode from "../assets/auth/qrcode.svg";
import mycalander from "../assets/auth/mycalander.svg";
import logout from "../assets/auth/logout.svg";
import { useTranslation } from "react-i18next";
import { logoutUser } from "../store/authSlice";
import notificationiccn from "../assets/homepage/notification.svg";
import FileText from "../assets/auth/file-text.svg";
import {
  MdOutlineKeyboardArrowUp,
  MdOutlineKeyboardArrowDown,
} from "react-icons/md";
import { useNotification } from "../context/NotificationContext";
import { useLanguage } from "../context/LanguageContext";
import { useProfileImage } from "../hooks/useProfileImage";

const Header = () => {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState<string | null>(null);
  const { t } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { selectedLanguage } = useLanguage();

  const user = useSelector((state: RootState) => state.auth.user);
  const isLoggedIn = !!user;
  const isVolunteer = isLoggedIn && user?.user_type === "volunteer";
  const isOrganizer = isLoggedIn && user?.user_type === "organization";
  const handleLogout = () => {
    dispatch(logoutUser()); // Dispatch the logoutUser action
    navigate("/");
    setMenuOpen(false);
    setDropdownOpen(null);
  };

  // Use the notification context instead of direct API call
  const { unreadCount } = useNotification();

  // Use the profile image hook for automatic refresh and error handling
  const { profilePicUrl, handleImageError } = useProfileImage();

  useEffect(() => {
    if (menuOpen) {
      document.body.classList.add("body-no-scroll");
    } else {
      document.body.classList.remove("body-no-scroll");
    }
    return () => {
      document.body.classList.remove("body-no-scroll"); // Cleanup on unmount
    };
  }, [menuOpen]);

  return (
    <nav
      className="bg-white w-full z50 sticky top-0"
      onMouseLeave={() => setDropdownOpen(null)}
    >
      <div className="2xl:w-[83%] laptopmain:w-[88%] laptop:w-[87%] lg:w-[90%] laptopitm:w-[90%]  w-[90%] container-fluid mx-auto flex justify-between items-center 2xl:py-10 2xl:pb-[30px]  laptop:py-5 laptopmain:py-4 lg:py-5 py-5 mobilescreen:py-3 mobilescreen:pb-1 ">
        {/* Logo */}
        <div>
          <Link
            to="/"
            onClick={() => {
              setMenuOpen(false);
              setDropdownOpen(null);
            }}
          >
            <img
              src={logo}
              className="2xl:w-[148px] laptopmain:w-[100px] h-[69px] mobilescreen:h-[44px] mediumscreen1:w-[100px] laptop:w-[100px] lg:w-[100px] extrasmall:!w-[80px] mobilescreen:w-[100px]"
            />
          </Link>
        </div>

        {/* Desktop Menu */}
        <ul className="hidden mediumscreen:flex 2xl:gap-[30px]  lg:gap-5 md:gap-4 mediumscreen1:gap-2 items-center laptopitm:gap-[13px]">
          <li
            className={`flex text-primary-5 2xl:text-lg lg:text-base sm:text-base items-center laptopitm:text-sm ${location.pathname === "/" ? "font-bold " : ""
              }`}
          >
            <Link
              to="/"
              onClick={() => {
                setMenuOpen(false);
                setDropdownOpen(null);
              }}
            >
              {" "}
              {t("COMMON.HOME")}
            </Link>
          </li>

          <li className="cursor-pointer flex text-primary-5 relative">
            {/* Link for redirection */}
            <Link
              to="/opportunities"
              onClick={() => {
                setMenuOpen(false);
                setDropdownOpen(null);
              }}
              className={`flex text-primary-5 2xl:text-lg lg:text-base sm:text-base items-center laptopitm:text-sm ${location.pathname === "/opportunities" ||
                location.pathname === "/volunteer-opportunities-list" ||
                location.pathname === "/learn-and-share-list"
                ? "font-bold "
                : ""
                }`}
            >
              {t("COMMON.OPPORTUNITIES")}
            </Link>

            {/* Arrow button for toggling dropdown */}
            <span
              className="flex items-center ml-1 cursor-pointer"
              onClick={() =>
                setDropdownOpen(
                  dropdownOpen === "opportunities" ? null : "opportunities"
                )
              }
            >
              {dropdownOpen === "opportunities" ? (
                <MdOutlineKeyboardArrowUp className="text-primary-5 font-bold text-[30px] position top-[1px]" />
              ) : (
                <MdOutlineKeyboardArrowDown className="text-primary-5 font-bold text-[30px] position top-[1px]" />
              )}
            </span>

            {/* Dropdown menu */}
            {dropdownOpen === "opportunities" && (
              <div className="absolute left-0 mt-2 w-[182px] rtl:w-[225px] bg-white shadow-[0px_4px_8px_3px_#00000026] rounded-[15px] py-2 top-[36px] dropdown-menu">
                <ul>
                  <li className="px-4 py-2 hover:bg-[#F5F5F5] mx-2 rounded-xl flex items-center gap-2 h-12 text-lg font-bold text-secondary-101">
                    <Link
                      to="/volunteer-opportunities-list"
                      className="w-full"
                      onClick={() => setDropdownOpen(null)}
                    >
                      {t("COMMON.VOLUNTEER")}
                    </Link>
                  </li>
                  <li className="px-4 py-2 hover:bg-[#F5F5F5] mx-2 rounded-xl flex items-center gap-2 h-12 text-lg font-bold text-secondary-101">
                    <Link
                      to="/learn-and-share-list"
                      className="w-full"
                      onClick={() => setDropdownOpen(null)}
                    >
                      {t("COMMON.LEARN_SHARE")}
                    </Link>
                  </li>
                </ul>
              </div>
            )}
          </li>
          <Link
            to="/events-and-activities"
            onClick={() => {
              setMenuOpen(false);
              setDropdownOpen(null);
            }}
          >
            <li
              className={`flex text-primary-5 2xl:text-lg lg:text-base laptopitm:text-sm sm:text-base items-center ${location.pathname === "/events-and-activities" ||
                location.pathname === "/event-exhibition-list" ||
                location.pathname === "/event-sports-list" ||
                location.pathname === "/event-camps-list" ||
                location.pathname === "/event-thankyoupage"
                ? "font-bold "
                : ""
                }`}
            >
              {t("COMMON.EVENTS_ACTIVITIES")}
            </li>
          </Link>
          <Link
            to="/achievements"
            onClick={() => {
              setMenuOpen(false);
              setDropdownOpen(null);
            }}
          >
            <li
              className={`flex text-primary-5 2xl:text-lg lg:text-base laptopitm:text-sm sm:text-base items-center ${location.pathname === "/achievements" ? "font-bold " : ""
                }`}
            >
              {t("COMMON.ACHIEVEMENTS")}
            </li>
          </Link>
          <Link
            to="/community"
            onClick={() => {
              setMenuOpen(false);
              setDropdownOpen(null);
            }}
          >
            <li
              className={`flex text-primary-5 2xl:text-lg laptopitm:text-sm lg:text-base sm:text-base items-center ${location.pathname === "/community" ? "font-bold " : ""
                }`}
            >
              {t("COMMON.FORSA.COMMUNITY-")}
            </li>
          </Link>
          {/* Dropdown - More */}
          <li
            className={` cursor-pointer flex text-primary-5 2xl:text-lg laptopitm:text-sm lg:text-base sm:text-base relative ${location.pathname === "/more-profile" ||
              location.pathname === "/partner" ||
              location.pathname === "/about-us" ||
              location.pathname === "/contact-us" ||
              location.pathname === "/privacy-policy" ||
              location.pathname === "/terms-of-use" ||
              location.pathname === "/faq"
              ? "font-bold "
              : ""
              }`}
            onClick={() =>
              setDropdownOpen(dropdownOpen === "more" ? null : "more")
            }
          >
            <span className="text-primary-5 2xl:text-lg laptopitm:text-sm lg:text-base sm:text-base flex gap-1 items-center">
              {t("COMMON.MORE")}{" "}
              {dropdownOpen === "more" ? (
                <MdOutlineKeyboardArrowUp className="text-primary-5 font-bold text-[30px]  position top-[1px]" />
              ) : (
                <MdOutlineKeyboardArrowDown className="text-primary-5 font-bold text-[30px]  position top-[1px]" />
              )}
            </span>
            {dropdownOpen === "more" && (
              <ul className="absolute left-0 mt-2 bg-white shadow-[0px_4px_8px_3px_#00000026] rounded-[15px] py-2 top-[36px] w-[190px]  rtl:w-[235px] dropdown-menu">
                <Link
                  to="/more-profile"
                  onClick={() => {
                    setMenuOpen(false);
                    setDropdownOpen(null);
                  }}
                >
                  <li className="px-4 py-2 hover:bg-[#F5F5F5] mx-2 rounded-xl flex items-center gap-3  h-12 text-lg font-bold text-secondary-101">
                    <img className="w-6 h-6 object-contain" src={profileicn} />{" "}
                    {t("COMMON.PROFILES")}
                  </li>
                </Link>
                <Link
                  to="/partner"
                  onClick={() => {
                    setMenuOpen(false);
                    setDropdownOpen(null);
                  }}
                >
                  <li className="px-4 py-2 hover:bg-[#F5F5F5] mx-2 rounded-xl flex items-center gap-3 h-12  text-lg font-bold text-secondary-101">
                    <img className="w-6 h-6 object-contain" src={partner} />{" "}
                    {t("COMMON.PARTNERS")}
                  </li>
                </Link>
                <Link
                  to="/about-us"
                  onClick={() => {
                    setMenuOpen(false);
                    setDropdownOpen(null);
                  }}
                >
                  {" "}
                  <li className="px-4 py-2 hover:bg-[#F5F5F5] mx-2 rounded-xl flex items-center gap-3 h-12  text-lg font-bold text-secondary-101">
                    <img className="w-6 h-6 object-contain" src={aboutus} />{" "}
                    {t("COMMON.ABOUT_US")}
                  </li>
                </Link>
                <Link
                  to="/contact-us"
                  onClick={() => {
                    setMenuOpen(false);
                    setDropdownOpen(null);
                  }}
                >
                  <li className="px-4 py-2 hover:bg-[#F5F5F5] mx-2 rounded-xl flex items-center gap-3 h-12  text-lg font-bold text-secondary-101">
                    <img className="w-6 h-6 object-contain" src={contactus} />{" "}
                    {t("COMMON.CONTACT_US")}
                  </li>
                </Link>
              </ul>
            )}
          </li>
        </ul>

        {/* Buttons */}
        <div
          className={`hidden mediumscreen:flex items-center ${selectedLanguage === "ar" ? "gap-4" : "space-x-4"
            }`}
        >
          {/* Conditionally render the notification div */}
          {isVolunteer && (
            <Link
              to="/notification"
              onClick={() => {
                setMenuOpen(false);
                setDropdownOpen(null);
              }}
            >
              <div className="relative">
                <img src={notificationiccn} className="w-10 h-10 " />
                {/* Notification Badge */}
                {unreadCount > 0 && (
                  <span
                    className={`absolute top-[14px] left-[10px] p-2 transform translate-x-1/2 -translate-y-1/2 bg-orange-500 text-white text-[10px] leading-[1rem] font-bold ${unreadCount > 99 ? "w-5 h-3" : "w-3 h-3"
                      } flex items-center justify-center rounded-full`}
                  >
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </div>
            </Link>
          )}
          {isOrganizer && (
            <Link
              to="/notification"
              onClick={() => {
                setMenuOpen(false);
                setDropdownOpen(null);
              }}
            >
              <div className="relative">
                <img src={notificationiccn} className="w-10 h-10 " />
                {/* Notification Badge */}
                {unreadCount > 0 && (
                  <span
                    className={`absolute top-[14px] left-[10px] p-2 transform translate-x-1/2 -translate-y-1/2 bg-orange-500 text-white text-[10px] leading-[1rem] font-bold ${unreadCount > 99 ? "w-5 h-3" : "w-3 h-3"
                      } flex items-center justify-center rounded-full`}
                  >
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </div>
            </Link>
          )}
          <LanguageSelection />

          {!isVolunteer && !isOrganizer ? (
            <Link
              to="/login"
              onClick={() => {
                setMenuOpen(false);
                setDropdownOpen(null);
              }}
            >
              <Button
                className="xss:w-[105px] xss:h-[40px]"
                size="medium"
                variant="primary"
              >
                {t("COMMON.SIGN_IN")}
              </Button>
            </Link>
          ) : isVolunteer ? (
            <li className="flex text-primary-5 relative">
              <span className="text-primary-5 2xl:text-lg lg:text-base sm:text-base flex gap-3 items-center">
                <Link
                  to="/volunteer-profile"
                  onClick={() => {
                    setMenuOpen(false);
                    setDropdownOpen(null);
                  }}
                >
                  {" "}
                  <img
                    src={profilePicUrl}
                    className="w-12 h-12 object-cover rounded-full border border-primary-5"
                    onError={handleImageError}
                    alt="Profile"
                  />
                </Link>

                <span
                  className="cursor-pointer"
                  onClick={() =>
                    setDropdownOpen(
                      dropdownOpen === "profile" ? null : "profile"
                    )
                  }
                >
                  {dropdownOpen === "profile" ? (
                    <MdOutlineKeyboardArrowUp className="text-primary-5 font-bold text-[30px]" />
                  ) : (
                    <MdOutlineKeyboardArrowDown className="text-primary-5 font-bold text-[30px]" />
                  )}
                </span>
              </span>
              {dropdownOpen === "profile" && (
                <ul className="absolute cursor-pointer right-0 rtl:left-0 rtl:right-auto mt-2 bg-white shadow-[0px_4px_8px_3px_#00000026] rounded-[15px] py-2 top-[75px] laptop:top-[58px] lg:top-[60px] w-[245px] rtl:w-[260px] dropdown-menu">
                  <li
                    className="px-4 py-2 hover:bg-[#F5F5F5] mx-2 rounded-xl flex items-center gap-3  h-12 text-lg font-bold text-secondary-101"
                    onClick={() => {
                      navigate("/account-information");
                      setDropdownOpen(null);
                    }}
                  >
                    <img
                      className="w-6 h-6 object-contain"
                      src={accountsetting}
                    />{" "}
                    {t("COMMON.ACCOUNT.SETTINGS")}
                  </li>
                  <li
                    className="px-4 py-2 hover:bg-[#F5F5F5] mx-2 rounded-xl flex items-center gap-3 h-12  text-lg font-bold text-secondary-101"
                    onClick={() => {
                      navigate("/volunteer-profile");
                      setDropdownOpen(null);
                    }}
                  >
                    <img
                      className="w-6 h-6 object-contain"
                      src={volunteerprofile}
                    />{" "}
                    {t("COMMON.VOLUNTEER.PROFILE")}
                  </li>
                  <li
                    className="px-4 py-2 hover:bg-[#F5F5F5] mx-2 rounded-xl flex items-center gap-3 h-12  text-lg font-bold text-secondary-101"
                    onClick={() => {
                      navigate("/volunteer-qr-code");
                      setDropdownOpen(null);
                    }}
                  >
                    <img className="w-6 h-6 object-contain" src={qrcode} />{" "}
                    {t("COMMON.QRCODE")}
                  </li>
                  <li
                    className="px-4 py-2 hover:bg-[#F5F5F5] mx-2 rounded-xl flex items-center gap-3 h-12  text-lg font-bold text-secondary-101"
                    onClick={() => {
                      navigate("/calendar");
                      setDropdownOpen(null);
                    }}
                  >
                    <img src={mycalander} /> {t("COMMON.MY.CALENDAR")}
                  </li>

                  <li
                    className="px-4 py-2 hover:bg-[#F5F5F5] mx-2 rounded-xl flex items-center gap-3 h-12  text-lg font-bold text-secondary-101"
                    onClick={() => {
                      navigate("/achievement-reports");
                      setDropdownOpen(null);
                    }}
                  >
                    <img className="w-6 h-6 object-contain" src={FileText} />{" "}
                    {t("COMMON.REPORT")}
                  </li>
                  <li
                    className="px-4 py-2 hover:bg-[#F5F5F5] mx-2 rounded-xl flex items-center gap-3 h-12 text-lg font-bold text-secondary-101"
                    onClick={() => {
                      handleLogout();
                    }}
                  >
                    <img className="w-6 h-6 object-contain" src={logout} />{" "}
                    {t("COMMON.LOGOUT")}
                  </li>
                </ul>
              )}
            </li>
          ) : (
            <li className="flex text-primary-5 relative">
              <span className="text-primary-5 2xl:text-lg lg:text-base sm:text-base flex gap-3 items-center">
                <Link
                  to="/entities-profile"
                  onClick={() => {
                    setMenuOpen(false);
                    setDropdownOpen(null);
                  }}
                >
                  <img
                    src={profilePicUrl}
                    className="w-12 h-12 object-cover rounded-full border border-primary-5"
                    onError={handleImageError}
                    alt="Profile"
                  />
                </Link>
                <span
                  className="cursor-pointer"
                  onClick={() =>
                    setDropdownOpen(
                      dropdownOpen === "profile" ? null : "profile"
                    )
                  }
                >
                  {dropdownOpen === "profile" ? (
                    <MdOutlineKeyboardArrowUp className="text-primary-5 font-bold text-[30px]" />
                  ) : (
                    <MdOutlineKeyboardArrowDown className="text-primary-5 font-bold text-[30px]" />
                  )}
                </span>
              </span>
              {dropdownOpen === "profile" && (
                <ul className="absolute cursor-pointer right-0 rtl:left-0 rtl:right-auto mt-2 bg-white shadow-lg rounded-md py-2 top-[75px] laptop:top-[58px] lg:top-[60px] w-[290px] dropdown-menu">
                  <li
                    className="px-4 py-2  hover:bg-[#F5F5F5] mx-2 rounded-xl flex items-center gap-3  h-12 text-lg font-bold text-secondary-101"
                    onClick={() => {
                      navigate("/account-information");
                      setDropdownOpen(null);
                    }}
                  >
                    <img src={accountsetting} /> {t("COMMON.ACCOUNT.SETTINGS")}
                  </li>
                  <li
                    className="px-4 py-2 hover:bg-[#F5F5F5] mx-2 rounded-xl flex items-center gap-3 h-12  text-lg font-bold text-secondary-101"
                    onClick={() => {
                      navigate("/entities-profile");
                      setDropdownOpen(null);
                    }}
                  >
                    <img src={volunteerprofile} />
                    {t("COMMON.ORGANIZATION.PROFILE")}
                  </li>
                  <li
                    className="px-4 py-2 hover:bg-[#F5F5F5] mx-2 rounded-xl flex items-center gap-3 h-12  text-lg font-bold text-secondary-101"
                    onClick={() => {
                      navigate("/calendar");
                      setDropdownOpen(null);
                    }}
                  >
                    <img src={mycalander} /> {t("COMMON.MY.CALENDAR")}
                  </li>

                  {/* <li
                    className="px-4 py-2 hover:bg-[#F5F5F5] mx-2 rounded-xl flex items-center gap-3 h-12  text-lg font-bold text-secondary-101"
                    onClick={() => navigate("/notification")}
                  >
                    <img src={notification} /> {t("COMMON.NOTIFICATIONS")}
                  </li> */}
                  <li
                    className="px-4 py-2 hover:bg-[#F5F5F5] mx-2 rounded-xl flex items-center gap-3 h-12 text-lg font-bold text-secondary-101"
                    onClick={() => {
                      handleLogout();
                    }}
                  >
                    <img src={logout} /> {t("COMMON.LOGOUT")}
                  </li>
                </ul>
              )}
            </li>
          )}
        </div>

        {/* Mobile Menu Button */}
        <div className="mediumscreen:hidden flex gap-5 items-center">
          {/* Conditionally render the notification div */}
          {isVolunteer && (
            <Link
              to="/notification"
              onClick={() => {
                setMenuOpen(false);
                setDropdownOpen(null);
              }}
            >
              <div className="relative">
                <img
                  src={notificationiccn}
                  className="w-10 h-10 xss:w-[35px] xss:h-[35px]"
                />
                {/* Notification Badge */}
                {unreadCount > 0 && (
                  <span
                    className={`absolute xss:top-[11px] xss:left-[6px] top-[14px] left-[10px] p-2 transform translate-x-1/2 -translate-y-1/2 bg-orange-500 text-white text-[10px] leading-[1rem] font-bold ${unreadCount > 99 ? "xss:w-6 w-5" : "xss:w-4 w-3"
                      } ${unreadCount > 99 ? "xss:h-4 h-3" : "xss:h-4 h-3"
                      } flex items-center justify-center rounded-full`}
                  >
                    <span className="font-[Inter] ltr isolate">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  </span>
                )}
              </div>
            </Link>
          )}
          {isOrganizer && (
            <Link
              to="/notification"
              onClick={() => {
                setMenuOpen(false);
                setDropdownOpen(null);
              }}
            >
              <div className="relative">
                <img
                  src={notificationiccn}
                  className="w-10 h-10 xss:w-[35px] xss:h-[35px]"
                />
                {/* Notification Badge */}
                {unreadCount > 0 && (
                  <span
                    className={`absolute xss:top-[11px] xss:left-[6px] top-[14px] left-[10px] p-2 transform translate-x-1/2 -translate-y-1/2 bg-orange-500 text-white text-[10px] leading-[1rem] font-bold ${unreadCount > 99 ? "xss:w-6 w-5" : "xss:w-4 w-3"
                      } ${unreadCount > 99 ? "xss:h-4 h-3" : "xss:h-4 h-3"
                      } flex items-center justify-center rounded-full`}
                  >
                    <span className="font-[Inter] ltr isolate">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  </span>
                )}
              </div>
            </Link>
          )}
          <LanguageSelection />
          <button
            onClick={() => {
              setMenuOpen(!menuOpen);
              setDropdownOpen(null);
            }}
          >
            {menuOpen ? (
              <RiCloseFill className="text-primary-5 font-bold text-[30px]" />
            ) : (
              <img className="w-8 xss:w-[36px]" src={menuicn} />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <ul className="mediumscreen:hidden bg-white shadow-md mobile-menu">
          <Link to="/">
            {" "}
            <li
              onClick={() => {
                setMenuOpen(false);
                setDropdownOpen(null);
              }}
              className={`px-4 py-3 border-b text-primary-5 text-sm ${location.pathname === "/" ? "font-bold " : ""
                }`}
            >
              {" "}
              {t("COMMON.HOME")}
            </li>
          </Link>{" "}
          <li
            onClick={() => {
              setMenuOpen(false);
              setDropdownOpen(null);
            }}
            className={`px-4 py-3 border-b cursor-pointer flex text-primary-5 gap-3  text-sm ${location.pathname.startsWith("/opportunities") ||
              location.pathname.startsWith("/volunteer-opportunities-list") ||
              location.pathname.startsWith("/learn-and-share-list")
              ? "font-bold"
              : ""
              }`}
          >
            {/* Link for redirection */}
            <Link
              className=""
              to="/opportunities"
              onClick={() => {
                setMenuOpen(false);
                setDropdownOpen(null);
              }}
            >
              {t("COMMON.OPPORTUNITIES")}
            </Link>

            {/* Arrow button for toggling dropdown */}
            <span
              onClick={(e) => {
                e.stopPropagation();
                setDropdownOpen(
                  dropdownOpen === "opportunities" ? null : "opportunities"
                );
              }}
            >
              {dropdownOpen === "opportunities" ? (
                <MdOutlineKeyboardArrowUp className="text-primary-5 font-bold text-[20px]" />
              ) : (
                <MdOutlineKeyboardArrowDown className="text-primary-5 font-bold text-[20px]" />
              )}
            </span>
          </li>
          {dropdownOpen === "opportunities" && (
            <ul className="bg-gray-100">
              <li
                className="pl-5 py-2 pr-6 border border-b-primary-5/40 text-primary-5"
                onClick={() => {
                  setMenuOpen(false);
                  setDropdownOpen(null);
                }}
              >
                <Link
                  to="/volunteer-opportunities-list"
                  className="w-full block text-sm"
                  onClick={() => {
                    setDropdownOpen(null);
                    setMenuOpen(false);
                  }}
                >
                  {t("COMMON.VOLUNTEER")}
                </Link>
              </li>
              <li
                className="pl-5 py-2 pr-6 border border-b-primary-5/40 text-primary-5 "
                onClick={() => setMenuOpen(false)}
              >
                <Link
                  to="/learn-and-share-list"
                  className="w-full block text-sm "
                  onClick={() => {
                    setDropdownOpen(null);
                    setMenuOpen(false);
                  }}
                >
                  {t("COMMON.LEARN_SHARE")}
                </Link>
              </li>
            </ul>
          )}
          <Link to="/events-and-activities">
            <li
              onClick={() => {
                setMenuOpen(false);
                setDropdownOpen(null);
              }}
              className={`px-4 py-3 border-b text-primary-5 text-sm ${location.pathname === "/events-and-activities" ||
                location.pathname === "/event-exhibition-list" ||
                location.pathname === "/event-sports-list" ||
                location.pathname === "/event-camps-list" ||
                location.pathname === "/event-thankyoupage"
                ? "font-bold "
                : ""
                }`}
            >
              {t("COMMON.EVENTS_ACTIVITIES")}
            </li>
          </Link>
          <Link to="/achievements">
            {" "}
            <li
              onClick={() => {
                setMenuOpen(false);
                setDropdownOpen(null);
              }}
              className={`px-4 py-3 border-b text-primary-5 text-sm ${location.pathname === "/achievements" ? "font-bold " : ""
                }`}
            >
              {t("COMMON.ACHIEVEMENTS")}
            </li>
          </Link>
          <Link to="/community">
            <li
              onClick={() => {
                setMenuOpen(false);
                setDropdownOpen(null);
              }}
              className={`px-4 py-3 border-b text-primary-5 text-sm ${location.pathname === "/community" ? "font-bold " : ""
                }`}
            >
              {t("COMMON.FORSA.COMMUNITY-")}
            </li>
          </Link>
          {/* Mobile Dropdown - Opportunities */}
          {/* Mobile Dropdown - More */}
          <li
            className={`px-4 py-3 border-b cursor-pointer flex text-primary-5 gap-3 text-sm ${location.pathname === "/more-profile" ||
              location.pathname === "/partner" ||
              location.pathname === "/about-us" ||
              location.pathname === "/contact-us" ||
              location.pathname === "/privacy-policy" ||
              location.pathname === "/terms-of-use" ||
              location.pathname === "/faq"
              ? "font-bold "
              : ""
              }`}
            onClick={() =>
              setDropdownOpen(dropdownOpen === "more" ? null : "more")
            }
          >
            {t("COMMON.MORE")}{" "}
            {dropdownOpen === "more" ? (
              <MdOutlineKeyboardArrowUp className="text-primary-5 font-bold text-[20px]" />
            ) : (
              <MdOutlineKeyboardArrowDown className="text-primary-5 font-bold text-[20px]" />
            )}
          </li>
          {dropdownOpen === "more" && (
            <ul className=" bg-gray-100">
              <Link
                to="/more-profile"
                onClick={() => {
                  setDropdownOpen(null);
                  setMenuOpen(false);
                }}
              >
                {" "}
                <li
                  onClick={() => setMenuOpen(false)}
                  className="text-sm pl-4 py-2 pr-6 border border-b-primary-5/40 text-primary-5 flex items-center gap-2"
                >
                  <img
                    className="mobilescreen:w-5 mobilescreen:h-5 object-contain"
                    src={profileicn}
                  />{" "}
                  {t("COMMON.PROFILES")}
                </li>
              </Link>
              <Link
                to="/partner"
                onClick={() => {
                  setDropdownOpen(null);
                  setMenuOpen(false);
                }}
              >
                {" "}
                <li
                  onClick={() => setMenuOpen(false)}
                  className="text-sm pl-4 py-2 pr-6 border border-b-primary-5/40 text-primary-5 flex items-center gap-2"
                >
                  <img
                    className="mobilescreen:w-5 mobilescreen:h-5 object-contain"
                    src={partner}
                  />{" "}
                  {t("COMMON.PARTNERS")}
                </li>
              </Link>
              <Link
                to="/about-us"
                onClick={() => {
                  setDropdownOpen(null);
                  setMenuOpen(false);
                }}
              >
                <li
                  onClick={() => setMenuOpen(false)}
                  className="text-sm pl-4 py-2 pr-6 border border-b-primary-5/40 text-primary-5 flex items-center gap-2"
                >
                  <img
                    className="mobilescreen:w-5 mobilescreen:h-5 object-contain"
                    src={aboutus}
                  />{" "}
                  {t("COMMON.ABOUT_US")}
                </li>
              </Link>
              <Link
                to="/contact-us"
                onClick={() => {
                  setDropdownOpen(null);
                  setMenuOpen(false);
                }}
              >
                {" "}
                <li
                  onClick={() => setMenuOpen(false)}
                  className="text-sm pl-4 py-2 pr-6 border border-b-primary-5/40 text-primary-5 flex items-center gap-2"
                >
                  <img
                    className="mobilescreen:w-5 mobilescreen:h-5 object-contain"
                    src={contactus}
                  />{" "}
                  {t("COMMON.CONTACT_US")}
                </li>
              </Link>
            </ul>
          )}
          {!isVolunteer && !isOrganizer ? (
            <Link
              className="px-4 py-3 border-b cursor-pointer flex text-primary-5 justify-between"
              to="/login"
            >
              <Button
                className="w-[122px] h-[50px] sm:w-[150px] xss:w-[150px] xss:h-[40px]"
                variant="primary"
                size="medium"
                onClick={() => setMenuOpen(false)}
              >
                {t("COMMON.SIGN_IN")}
              </Button>
            </Link>
          ) : (
            <li className="px-4 py-3 border-b cursor-pointer flex text-primary-5 gap-3.5 text-sm items-center">
              {isVolunteer && (
                <Link
                  to="/volunteer-profile"
                  className="w-8 h-8 block"
                  onClick={() => {
                    setMenuOpen(!menuOpen);
                    setDropdownOpen(null);
                  }}
                >
                  <img
                    src={profilePicUrl}
                    className="w-8 h-8 object-cover rounded-full border border-primary-5"
                    onError={handleImageError}
                    alt="Profile"
                  />
                </Link>
              )}

              {isOrganizer && (
                <Link
                  to="/entities-profile"
                  className="w-8 h-8 block"
                  onClick={() => {
                    setMenuOpen(!menuOpen);
                    setDropdownOpen(null);
                  }}
                >
                  <img
                    src={profilePicUrl}
                    className="w-8 h-8 object-cover rounded-full border border-primary-5"
                    onError={handleImageError}
                    alt="Profile"
                  />
                </Link>
              )}

              <span
                className="cursor-pointer"
                onClick={() =>
                  setDropdownOpen(dropdownOpen === "profile" ? null : "profile")
                }
              >
                {dropdownOpen === "profile" ? (
                  <MdOutlineKeyboardArrowUp className="text-primary-5 font-bold text-[20px]" />
                ) : (
                  <MdOutlineKeyboardArrowDown className="text-primary-5 font-bold text-[20px]" />
                )}
              </span>
            </li>
          )}
          {dropdownOpen === "profile" &&
            (isVolunteer ? (
              <ul className="bg-gray-100">
                <li
                  className="text-sm pl-4 py-2 pr-6 border border-b-primary-5/40 text-primary-5 flex items-center gap-2"
                  onClick={() => {
                    navigate("/account-information");
                    setMenuOpen(false);
                    setDropdownOpen(null);
                  }}
                >
                  <img className="w-5 h-5" src={accountsetting} />{" "}
                  {t("COMMON.ACCOUNT.SETTINGS")}
                </li>
                <li
                  className="text-sm pl-4 py-2 pr-6 border border-b-primary-5/40 text-primary-5 flex items-center gap-2"
                  onClick={() => {
                    navigate("/volunteer-profile");
                    setMenuOpen(false);
                    setDropdownOpen(null);
                  }}
                >
                  <img className="w-5 h-5" src={volunteerprofile} />{" "}
                  {t("COMMON.VOLUNTEER.PROFILE")}
                </li>
                {/* <li
                  className="pl-4 py-3 pr-6 border border-b-primary-5/40 text-primary-5 hidden mdscreen:flex mobilescreen:flex items-center gap-2"
                  onClick={() => {
                    navigate("/volunteer-scan-qr");
                    setMenuOpen(false);
                    setDropdownOpen(null);
                  }}
                >
                  <img src={qrcode} /> {t("COMMON.QR")}
                </li> */}
                <li
                  className="text-sm pl-4 py-2 pr-6 border border-b-primary-5/40 text-primary-5 flex items-center gap-2"
                  onClick={() => {
                    navigate("/volunteer-qr-code");
                    setMenuOpen(false);
                    setDropdownOpen(null);
                  }}
                >
                  <img className="w-5 h-5" src={qrcode} /> {t("COMMON.QR")}
                </li>
                <li
                  className="text-sm pl-4 py-2 pr-6 border border-b-primary-5/40 text-primary-5 flex items-center gap-2"
                  onClick={() => {
                    navigate("/calendar");
                    setMenuOpen(false);
                    setDropdownOpen(null);
                  }}
                >
                  <img className="w-5 h-5" src={mycalander} />{" "}
                  {t("COMMON.MY.CALENDAR")}
                </li>

                <li
                  className="text-sm pl-4 py-2 pr-6 border border-b-primary-5/40 text-primary-5 flex items-center gap-2"
                  onClick={() => {
                    navigate("/achievement-reports");
                    setMenuOpen(false);
                    setDropdownOpen(null);
                  }}
                >
                  <img className="w-5 h-5 " src={FileText} />{" "}
                  {t("COMMON.REPORT")}
                </li>
                <li
                  className="text-sm pl-4 py-2 pr-6 border border-b-primary-5/40 text-primary-5 flex items-center gap-2"
                  onClick={() => {
                    handleLogout();
                  }}
                >
                  <img className="w-6 h-6" src={logout} /> {t("COMMON.LOGOUT")}
                </li>
              </ul>
            ) : isOrganizer ? (
              <ul className="bg-gray-100">
                <li
                  className="text-sm pl-4 py-2 pr-6 border border-b-primary-5/40 text-primary-5 flex items-center gap-2"
                  onClick={() => {
                    navigate("/account-information");
                    setMenuOpen(false);
                    setDropdownOpen(null);
                  }}
                >
                  <img src={accountsetting} className="w-6 h-6" />{" "}
                  {t("COMMON.ACCOUNT.SETTINGS")}
                </li>
                <li
                  className="text-sm pl-4 py-2 pr-6 border border-b-primary-5/40 text-primary-5 flex items-center gap-2"
                  onClick={() => {
                    navigate("/entities-profile");
                    setMenuOpen(false);
                    setDropdownOpen(null);
                  }}
                >
                  <img className="w-6 h-6" src={volunteerprofile} />
                  {t("COMMON.ORGANIZATION.PROFILE")}
                </li>

                {/* <li
                  className="pl-4 py-3 pr-6 border border-b-primary-5/40 text-primary-5 hidden mdscreen:flex mobilescreen:flex items-center gap-2 "
                  onClick={() => {
                    navigate("/scan-qr");
                    setMenuOpen(false);
                    setDropdownOpen(null);
                  }}
                >
                  <img src={qrcode} />
                  Scan QR
                </li> */}
                <li
                  className="text-sm pl-4 py-2 pr-6 border border-b-primary-5/40 text-primary-5 flex items-center gap-2"
                  onClick={() => {
                    navigate("/calendar");
                    setMenuOpen(false);
                    setDropdownOpen(null);
                  }}
                >
                  <img className="w-6 h-6" src={mycalander} />{" "}
                  {t("COMMON.MY.CALENDAR")}
                </li>

                {/* <li
                  className="pl-4 py-3 pr-6 border border-b-primary-5/40 text-primary-5 flex items-center gap-2"
                  onClick={() => {
                    navigate("/notification");
                    setMenuOpen(false);
                  }}
                >
                  <img src={notification} /> {t("COMMON.NOTIFICATIONS")}
                </li> */}
                <li
                  className="text-sm pl-4 py-2 pr-6 border border-b-primary-5/40 text-primary-5 flex items-center gap-2"
                  onClick={() => {
                    handleLogout();
                  }}
                >
                  <img className="w-6 h-6" src={logout} /> {t("COMMON.LOGOUT")}
                </li>
              </ul>
            ) : null)}
        </ul>
      )}
    </nav>
  );
};

export default Header;
