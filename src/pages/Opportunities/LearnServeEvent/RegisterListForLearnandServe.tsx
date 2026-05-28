"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router-dom";
import { Download } from "lucide-react";
import { Button } from "../../../components/Inputs/Button";
import Searchbar from "../../../components/Inputs/Searchbar";
import Sponsors from "../../Homepage/Sponsors";
import { Modal } from "../../../components/Modal";
import Table from "../../../components/Table";
import { toast } from "sonner";
import {
  useGetLearnServeRegistrationsQuery,
  useDownloadLearnServeRegistrationsMutation,
  useUpdateLearnServeAttendanceMutation,
  useDeleteLearnServeRegistrationByOpportunityMutation,
} from "../../../services/authService";
import InfiniteScroll from 'react-infinite-scroll-component';
import { useLanguage } from "../../../context/LanguageContext";
import Loader from "../../../components/UI/Loader";
import { getDefaultProfileImage } from "../../../helpers/HelperFunctions";
import dummyimg from "../../../assets/profile/female_profile.svg";
import dummyimg2 from "../../../assets/profile/org_profile.svg";
import dummyimg4 from "../../../assets/profile/male_profile.svg";
import { RiDeleteBin5Fill } from "react-icons/ri";
import moment from "moment";

interface RegisteredUser {
  id: number | string;
  user: {
    id: number;
    profile_pic: string;
    full_name: string;
    email?: string;
    phone_number?: string;
    dob?: string;
    gender_display?: {
      value_en: string;
      value_ar: string;
    };
    emergency_contact_name?: string | null;
    emergency_contact_phone?: string | null;
    emergency_contact_country_code?: string | null;
    emergency_contact_civil_id?: string | null;
    emergency_contact_relationship_display?: {
      id: number;
      choice_type: string;
      value_en: string;
      value_ar: string;
    } | null;
  };
  is_attended: boolean;
  created_at: string;
  updated_at: string;
  registration_date?: string;
}

// Helper function to calculate if volunteer was under 18 at registration time
const calculateAgeAtRegistration = (dob: string, registrationDate: string): number | null => {
  if (!dob || !registrationDate) return null;

  const birthDate = new Date(dob);
  const regDate = new Date(registrationDate);

  let age = regDate.getFullYear() - birthDate.getFullYear();
  const monthDiff = regDate.getMonth() - birthDate.getMonth();

  if (monthDiff < 0 || (monthDiff === 0 && regDate.getDate() < birthDate.getDate())) {
    age--;
  }

  return age;
};

// Helper function to check if emergency contact should be displayed
const shouldShowEmergencyContact = (rowData: any): boolean => {
  const dob = rowData?.user?.dob;
  const createdAt = rowData?.created_at || rowData?.registration_date;

  if (!dob || !createdAt) return false;

  const age = calculateAgeAtRegistration(dob, createdAt);
  if (age === null || age >= 18) return false;

  // Check if emergency contact data exists
  const hasEmergencyContact =
    rowData?.user?.emergency_contact_name ||
    rowData?.user?.emergency_contact_phone ||
    rowData?.user?.emergency_contact_civil_id ||
    rowData?.user?.emergency_contact_relationship_display;

  return !!hasEmergencyContact;
};

export default function RegisteredListTable() {
  const { t } = useTranslation();
  const { selectedLanguage } = useLanguage();
  const location = useLocation();
  const opportunityId = location.state?.id;
  const opportunityStartDate = location.state?.start_date;
  const opportunityEndDate = location.state?.end_date;
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);
  const [allRegisteredUsers, setAllRegisteredUsers] = useState<RegisteredUser[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [limit] = useState(10);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectAll, setSelectAll] = useState(false);
  const [selectAllMode, setSelectAllMode] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [isUpdating, setIsUpdating] = useState(false);
  const [windowWidth, setWindowWidth] = useState<number>(
    typeof window !== "undefined" ? window.innerWidth : 0
  );

  // Delete registration states
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingRegistrationId, setDeletingRegistrationId] = useState<string | null>(null);
  const [deletingUserName, setDeletingUserName] = useState<string>("");
  const [isDeleting, setIsDeleting] = useState(false);

  // Track which pages have already been merged to avoid duplicate rows
  const mergedPagesRef = useRef<Set<number>>(new Set());


  // VolunteerList-style attendance/delete window logic
  const parsedStart = opportunityStartDate ? moment(opportunityStartDate).startOf('day') : null;
  const parsedEnd = opportunityEndDate ? moment(opportunityEndDate).endOf('day').add(48, 'hours') : null;
  const parsedEndStart = opportunityEndDate ? moment(opportunityEndDate).startOf('day') : null;
  const now = moment();

  // Attended button: visible only from start of end_date day to end_of_day(end_date)+48h (inclusive)
  // This means it's only visible on the end_date day and up to 48 hours after
  const canMarkAttendance = parsedEndStart && parsedEnd
    ? now.isSameOrAfter(parsedEndStart) && now.isSameOrBefore(parsedEnd)
    : false;

  // Delete: visible always, disabled after start_date begins (strict after)
  const isAfterAttendanceDeadline = parsedStart ? now.isAfter(parsedStart) : false;


  // Set up debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Reset page, data, and selections when search actually changes
  useEffect(() => {
    setCurrentPage(1);
    setAllRegisteredUsers([]);
    setHasMore(true);
    setSelectedUsers([]);
    setSelectAll(false);
    setSelectAllMode(false);
    mergedPagesRef.current = new Set();
  }, [debouncedSearch]);

  // Fetch registrations data
  const {
    data: registrationsResponse,
    isLoading,
    refetch: refetchRegistrations,
    isFetching,
  } = useGetLearnServeRegistrationsQuery(
    {
      opportunity_id: opportunityId,
      page: currentPage,
      limit,
      search: debouncedSearch,
    },
    {
      skip: !opportunityId,
      refetchOnMountOrArgChange: 1,
    }
  );



  // Download registrations API
  const [downloadRegistrations] = useDownloadLearnServeRegistrationsMutation();

  // Update registration (mark as attended)
  const [updateAttendance] = useUpdateLearnServeAttendanceMutation();

  // New API: Delete registration by opportunity and user ID
  const [deleteRegistrationByOpportunity] = useDeleteLearnServeRegistrationByOpportunityMutation();

  // Infinite scroll: accumulate users
  useEffect(() => {
    if (registrationsResponse?.data && !isFetching) {
      const pagination = registrationsResponse?.meta?.pagination;
      const responsePage = pagination?.page || pagination?.current_page || currentPage;

      if (responsePage === 1) {
        mergedPagesRef.current = new Set([1]);
        setAllRegisteredUsers(registrationsResponse.data || []);
      } else {
        if (!mergedPagesRef.current.has(responsePage)) {
          mergedPagesRef.current.add(responsePage);
          const newPageData = registrationsResponse.data || [];
          setAllRegisteredUsers(prev => {
            const existingIds = new Set(prev.map((u: RegisteredUser) => u.id));
            const newUsers = newPageData.filter((u: RegisteredUser) => !existingIds.has(u.id));
            return [...prev, ...newUsers];
          });

          // Auto-select newly loaded items if selectAllMode is active
          if (selectAllMode) {
            const newSelectableIds = newPageData
              .filter((user: RegisteredUser) => !user.is_attended)
              .map((user: RegisteredUser) => user.id.toString());

            if (newSelectableIds.length > 0) {
              setSelectedUsers(prev => {
                const combined = [...prev, ...newSelectableIds.filter((id: string) => !prev.includes(id))];
                return combined;
              });
            }
          }
        }
      }

      // Update hasMore based on pagination metadata
      if (pagination) {
        const page = pagination.page || pagination.current_page;
        const pages = pagination.total_pages;
        setHasMore(page < pages);
      } else {
        setHasMore((registrationsResponse.data || []).length >= limit);
      }
    }
  }, [registrationsResponse, isFetching]);



  // Function to load more registrations
  const loadMoreRegistrations = useCallback(() => {
    // Guard: don't load next page while the list is empty (e.g. right after a reset)
    if (hasMore && !isFetching && allRegisteredUsers.length > 0) {
      setCurrentPage(prev => prev + 1);
    }
  }, [hasMore, isFetching, allRegisteredUsers.length]);

  // Handle "Select All" checkbox change
  const handleSelectAllChange = () => {
    const newSelectAll = !selectAll;
    setSelectAll(newSelectAll);
    setSelectAllMode(newSelectAll);

    if (newSelectAll) {
      // Select from ALL loaded data, not just current page
      const selectableUserIds = allRegisteredUsers
        .filter((user) => !user.is_attended)
        .map((user) => user.id.toString());
      setSelectedUsers(selectableUserIds);
    } else {
      setSelectedUsers([]);
    }
  };

  // Handle individual checkbox change
  const handleCheckboxChange = (userId: string | number) => {
    const userIdStr = userId.toString();

    // Update selected users
    let newSelectedUsers;
    if (selectedUsers.includes(userIdStr)) {
      // User manually unchecked — exit select-all mode
      newSelectedUsers = selectedUsers.filter((id) => id !== userIdStr);
      setSelectAllMode(false);
    } else {
      newSelectedUsers = [...selectedUsers, userIdStr];
    }
    setSelectedUsers(newSelectedUsers);

    // Get all selectable users from ALL loaded data
    const selectableUsers = allRegisteredUsers.filter((user) => !user.is_attended);

    // Check if all selectable users are now selected
    const allSelected =
      selectableUsers.length > 0 &&
      selectableUsers.every(
        (user) =>
          newSelectedUsers.includes(user.id.toString()) || user.is_attended
      );

    setSelectAll(allSelected);
  };

  // Window resize handling for responsive action rendering
  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Handle "Attended" button click
  const handleAttendedClick = async () => {
    if (selectedUsers.length === 0) {
      toast.error(t("COMMON.SELECT_USERS_TO_MARK"));
      return;
    }

    setIsUpdating(true);
    try {
      const registrationIds = selectedUsers.map((id) => parseInt(id));
      const response = await updateAttendance({
        opportunity_id: opportunityId,
        registration_ids: registrationIds,
        is_attended: true,
      }).unwrap();

      // Check if the response status is success
      if (response?.status === "success") {
        toast.success(t("COMMON.USERS_MARKED_AS_ATTENDED"));

        // Update local state in-place: flip is_attended for the marked rows
        // immediately, without any reset or refetch (avoids loader race conditions).
        const attendedSet = new Set(selectedUsers);
        setAllRegisteredUsers((prev) =>
          prev.map((user) =>
            attendedSet.has(user.id.toString())
              ? { ...user, is_attended: true }
              : user
          )
        );

        setSelectedUsers([]);
        setSelectAll(false);
        setSelectAllMode(false);
      }
    } catch (error: any) {
      console.error("Failed to mark users as attended:", error);
      toast.error(error?.data?.message_en || error?.data?.message || t("COMMON.FAILED_TO_MARK_ATTENDED"));
    } finally {
      setIsUpdating(false);
    }
  };

  // Handle "Download Sheet" button click
  const handleDownloadSheet = async () => {
    if (!opportunityId) {
      toast.error(t("COMMON.NO_OPPORTUNITY_ID"));
      return;
    }

    try {
      const response = await downloadRegistrations({
        opportunity_id: opportunityId,
        search: debouncedSearch,
      }).unwrap();

      if (response.downloadUrl) {
        const link = document.createElement("a");
        link.href = response.downloadUrl;
        link.download = "List of Registered Users.xlsx";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
      toast.success(t("COMMON.DOWNLOAD_SUCCESS"));
    } catch (error) {
      console.error("Download failed:", error);
      toast.error(t("COMMON.DOWNLOAD_FAILURE"));
    }
  };

  // Handle delete registration (new API)
  const handleDeleteRegistration = async () => {
    if (!opportunityId || !deletingRegistrationId) return;

    try {
      setIsDeleting(true);
      // Use new API: pass opportunityId and userId
      await deleteRegistrationByOpportunity({
        opportunity_id: opportunityId,
        user_id: deletingRegistrationId,
      }).unwrap();

      setShowDeleteModal(false);
      toast.success(t("COMMON.REGISTRATION_DELETED_SUCCESS"));
      // Reset pagination and user list to force fresh fetch
      mergedPagesRef.current = new Set();
      setCurrentPage(1);
      setAllRegisteredUsers([]);
      setHasMore(true);
      setSelectedUsers([]);
      setSelectAll(false);
      setSelectAllMode(false);
      await refetchRegistrations();
    } catch (error: any) {
      console.error("Error deleting registration:", error);
      if (error?.data?.message_en || error?.data?.message_ar) {
        toast.error(
          error.data[`message_${selectedLanguage}`] ||
          t("COMMON.REGISTRATION_DELETED_FAILED")
        );
      } else {
        // toast.error(t("COMMON.REGISTRATION_DELETED_FAILED"));
      }
    } finally {
      setIsDeleting(false);
      setDeletingRegistrationId(null);
      setDeletingUserName("");
    }
  };

  // Open delete confirmation modal
  // Open delete confirmation modal (pass user id for new API)
  const openDeleteModal = (userId: string | number, userName: string) => {
    // Prevent opening delete modal after attendance deadline
    if (isAfterAttendanceDeadline) return;
    setDeletingRegistrationId(userId.toString());
    setDeletingUserName(userName);
    setShowDeleteModal(true);
  };

  if (!opportunityId) {
    return (
      <div className="text-center py-8 text-gray-500">
        {t("COMMON.NO_OPPORTUNITY_ID")}
      </div>
    );
  }

  // Whether to show full-page loader (only on very first load, not on search refetches)
  const showInitialLoader = isLoading && allRegisteredUsers.length === 0;

  return (
    <div className="w-full border-t border-[#000]">
      <div className="2xl:w-[75%] laptopmain:w-[83%] laptop:w-[78%] laptopitm:w-[85%] lg:w-[90%] md:w-[85%] w-[90%] 2xl:py-[70px] laptopmain:py-[50px] laptop:py-[40px] lg:py-[40px] mobilescreen:py-[40px] py-[40px] mx-auto relative">
        <div className="flex justify-center lg:pb-[35px] md:pb-[20px] pb-[20px] searchbox">
          <Searchbar
            placeholder={t("COMMON.SEARCH_BY_NAME")}
            showFilterIcon={false}
            onSearchChange={(value) => setSearchQuery(value)}
          />
        </div>
        {/* Attendance Recording Information */}
        <div className="flex justify-center mb-6">
          <div className="mx-auto px-4 md:px-6 lg:px-8">
            <p className="text-center mobilescreen:text-[18px] mediumscreen3:text-[18px] text-[24px] text-[#181822CC]/70 leading-relaxed mb-4">
              {t("COMMON.ATTENDANCE_RECORDING_INFO")}
            </p>
          </div>
        </div>
        <div className="w-full">
          {showInitialLoader ? (
            <div className="flex justify-center items-center h-64">
              <Loader />
            </div>
          ) : (
            <div
              id="ls-registrations-scroll-container"
              style={{ maxHeight: "500px", overflowY: "auto" }}
            >
              <InfiniteScroll
                dataLength={allRegisteredUsers.length}
                next={loadMoreRegistrations}
                hasMore={hasMore}
                loader={
                  <div className="text-center py-4">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-5"></div>
                  </div>
                }
                endMessage={
                  allRegisteredUsers.length > 0 ? (
                    <div className="text-center text-gray-500 py-4 text-sm">
                      {t("COMMON.NO_MORE_REGISTERED_USERS")}
                    </div>
                  ) : null
                }
                scrollableTarget="ls-registrations-scroll-container"
                scrollThreshold={0.8}
              >
                <Table
                  columns={[
                    {
                      label: (
                        <div className="flex items-center justify-center gap-2">
                          <label className="cursor-pointer flex items-center gap-2">
                            <div className="border p-1 border-secondary-100">
                              <div
                                className={`h-4 w-4 relative ${selectAll ? "bg-[#373737BF]/75" : "bg-white"
                                  }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={selectAll}
                                  onChange={handleSelectAllChange}
                                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                />
                              </div>
                            </div>
                          </label>
                        </div>
                      ),
                      key: "attendance",
                      type: "attendance",
                      customClassName: "pr-[8px]",
                    },
                    { label: t("COMMON.VOLUNTEER.NAME"), key: "full_name", type: "custom" },
                    { label: t("COMMON.EMAIL"), key: "user_email", type: "email" },
                    { label: t("COMMON.CONTACT_NUMBER"), key: "phone_number", type: "contact" },
                    // Conditionally add emergency contact columns
                    ...(allRegisteredUsers.some((user) => shouldShowEmergencyContact(user))
                      ? [
                        { label: t("COMMON.EMERGENCY_CONTACT_NAME"), key: "emergency_contact_name", type: "emergency" },
                        { label: t("COMMON.EMERGENCY_CONTACT_PHONE"), key: "emergency_contact_phone", type: "emergency" },
                        { label: t("COMMON.EMERGENCY_CONTACT_CIVIL_ID"), key: "emergency_contact_civil_id", type: "emergency" },
                        { label: t("COMMON.EMERGENCY_CONTACT_RELATIONSHIP"), key: "emergency_contact_relationship", type: "emergency" },
                      ]
                      : []),
                    { label: t("COMMON.ACTION"), key: "actions", type: "actions" },
                  ]}
                  data={allRegisteredUsers}
                  renderCell={(column: any, rowData: any) => {
                    const defaultProfilePic = getDefaultProfileImage(
                      rowData?.user?.gender_display?.value_en || "unknown",
                      dummyimg4,
                      dummyimg,
                      dummyimg2
                    );

                    if (column.type === "attendance") {
                      return (
                        <div className="flex justify-center">
                          <div className="relative border p-1 border-secondary-100">
                            <div
                              className={`h-4 w-4 ${rowData.is_attended ||
                                selectedUsers.includes(rowData.id.toString())
                                ? "bg-[#373737BF]/75"
                                : "bg-white"
                                }`}
                            >
                              <input
                                type="checkbox"
                                checked={
                                  rowData.is_attended ||
                                  selectedUsers.includes(rowData.id.toString())
                                }
                                onChange={() =>
                                  !rowData.is_attended && handleCheckboxChange(rowData.id)
                                }
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                disabled={rowData.is_attended}
                                aria-label={`Select ${rowData.user.full_name}`}
                              />
                            </div>
                          </div>
                        </div>
                      );
                    }

                    if (column.type === "custom" && column.key === "full_name") {
                      const user = rowData.user || {};
                      const userId = user?.id || rowData.user_id || rowData.id;
                      const isPublic = user?.is_public;
                      return (
                        <div className="flex items-center gap-3">
                          <img
                            src={rowData.user.profile_pic || defaultProfilePic}
                            alt={rowData.user.full_name}
                            className="h-10 w-10 rounded-full object-cover"
                          />
                          <span
                            className="cursor-pointer text-primary-5"
                            onClick={() => {
                              if (!userId) return;
                              const path = isPublic
                                ? `/public-profile/${userId}`
                                : `/volunteer-private-profile/${userId}`;
                              navigate(path);
                            }}
                          >
                            {rowData.user.full_name}
                          </span>
                        </div>
                      );
                    }

                    if (column.type === "email") {
                      return <span>{rowData.user.email || "-"}</span>;
                    }

                    if (column.type === "contact") {
                      return <span>{rowData.user.phone_number || rowData.phone_number || "-"}</span>;
                    }

                    if (column.type === "emergency") {
                      const showEmergency = shouldShowEmergencyContact(rowData);
                      if (!showEmergency) return <span className="text-gray-400">-</span>;

                      if (column.key === "emergency_contact_name") {
                        return <span>{rowData.user.emergency_contact_name || "-"}</span>;
                      }
                      if (column.key === "emergency_contact_phone") {
                        return (
                          <span>
                            {rowData.user.emergency_contact_phone
                              ? `${rowData.user.emergency_contact_phone}`
                              : "-"}
                          </span>
                        );
                      }
                      if (column.key === "emergency_contact_civil_id") {
                        return <span>{rowData.user.emergency_contact_civil_id || "-"}</span>;
                      }
                      if (column.key === "emergency_contact_relationship") {
                        return (
                          <span>
                            {rowData.user.emergency_contact_relationship_display
                              ? selectedLanguage === "ar"
                                ? rowData.user.emergency_contact_relationship_display.value_ar
                                : rowData.user.emergency_contact_relationship_display.value_en
                              : "-"}
                          </span>
                        );
                      }
                    }

                    if (column.type === "actions") {
                      const localizedName =
                        selectedLanguage === "ar"
                          ? rowData.user.full_name_ar || rowData.user.full_name
                          : rowData.user.full_name;

                      return (
                        <div
                          className={`flex ${selectedLanguage === "ar"
                            ? "mr-[10px] mobilescreen:mr-[5px]"
                            : "ml-[18px] mobilescreen:ml-[14px]"
                            }`}
                        >
                          <button
                            onClick={() => !isAfterAttendanceDeadline && openDeleteModal(rowData.user.id, localizedName)}
                            className={`text-primary-5 flex items-center gap-2 ${isAfterAttendanceDeadline ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                            title={t("COMMON.DELETE_REGISTRATION")}
                            aria-label={t("COMMON.DELETE_REGISTRATION")}
                            disabled={isAfterAttendanceDeadline}
                          >
                            <RiDeleteBin5Fill
                              size={windowWidth <= 767 ? 18 : 24}
                            />
                          </button>
                        </div>
                      );
                    }

                    return <span>{rowData[column.key as keyof typeof rowData] || "-"}</span>;
                  }}
                />
              </InfiniteScroll>
            </div>
          )}
        </div>

        <div className="flex flex-col items-center gap-7 justify-center mx-auto pt-12 mobilescreen:py-8">
          {canMarkAttendance && (
            <Button
              className="transition focus:outline-none text-center flex justify-center items-center gap-2 opacity-100 focus:ring-2 font-bold text-base 2xl:h-[60px] 2xl:w-[190px] rounded-[30px] 2xl:text-[20px] lg:text-[14px] laptop:w-[180px] lg:w-[150px] lg:h-[40px] laptop:rounded-[30px] laptop:h-[50px] laptopmain:h-[50px] xss:rounded-[20px] bg-white !text-primary-5 !w-[255px] !h-[60px] border border-primary-5"
              onClick={handleAttendedClick}
              disabled={isUpdating || selectedUsers.length === 0}
            >
              {t("COMMON.ATTENDED")}
            </Button>
          )}
          <Button
            variant="primary"
            size="medium"
            className="!w-[255px] !h-[60px]"
            onClick={handleDownloadSheet}
            disabled={allRegisteredUsers.length === 0}
          >
            <Download className="h-5 w-5 mr-2" />
            {t("COMMON.DOWNLOAD_SHEET")}
          </Button>
        </div>
      </div>
      <div className="border-t border-[#000]/20 pt-12">
        <Sponsors />
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        open={showDeleteModal}
        onClose={() => !isDeleting && setShowDeleteModal(false)}
        title={t("COMMON.DELETE_REGISTRATION")}
        size="sm"
        footer={
          <div className="flex xss:flex-col justify-center w-full gap-5">
            <Button
              variant="primary"
              size="medium"
              onClick={handleDeleteRegistration}
              disabled={isDeleting}
              className="xss:!w-full"
            >
              {t("COMMON.DELETE")}
            </Button>
            <Button
              variant="secondary"
              size="medium"
              onClick={() => setShowDeleteModal(false)}
              className="xss:!w-full"
            >
              {t("COMMON.CANCEL")}
            </Button>
          </div>
        }
      >
        <div className="pb-10 text-center text-lg">
          {t("COMMON.DELETE_VOLUNTEER_REGISTRATION", {
            name: deletingUserName,
          })}
        </div>
      </Modal>
    </div>
  );
}
