import React, { useState, useEffect, useCallback } from "react";
import { Modal } from "../../../components/Modal";
import { Button } from "../../../components/Inputs/Button";
import Searchbar from "../../../components/Inputs/Searchbar";
import DateRangePicker from "../../../components/Inputs/DateRangePicker";
import { useTranslation } from "react-i18next";
import Table from "../../../components/Table";
import Downloadsheet from "../../../assets/voluneteerevent/downloadsheet.svg";
import Sponsors from "../../Homepage/Sponsors";
import Select from "react-select";
import VolunteerFilterModal from "./Modal/VolunteerFilterModal";
import TeamModal from "./Modal/TeamModal";
import {
  useGetVolunteerRegistrationsQuery,
  useDownloadVolunteerRegistrationsMutation,
  useGetTeamsQuery,
  useGetRolesOfOppurtunityQuery,
  useUpdateVolunteerRegistrationMutation,
  useGetAvailableVolunteersQuery,
  useDirectRegisterVolunteersMutation,
  useDirectUnregisterVolunteersMutation,
  useMarkVolunteerAttendanceMutation,
} from "../../../services/authService";
import { useLocation, useNavigate } from "react-router-dom";
import { FaPlus } from "react-icons/fa6";
import { useLanguage } from "../../../context/LanguageContext";
import VolunteerRoleModal from "./Modal/VolunteerRoleModal";
import { toast } from "sonner";
import Loader from "../../../components/UI/Loader";
import { RiDeleteBin5Fill } from "react-icons/ri";
import dummyimg from "../../../assets/profile/female_profile.svg";
import dummyimg2 from "../../../assets/profile/org_profile.svg";
import dummyimg4 from "../../../assets/profile/male_profile.svg";
import searchicn from "../../../assets/profile/searchicn.svg";
import { getDefaultProfileImage } from "../../../helpers/HelperFunctions";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../../store/store";
import { closeRoleModal, openRoleModal } from "../../../store/roleModalSlice";
import InfiniteScroll from "react-infinite-scroll-component";

interface Role {
  id: string;
  role_name_en: string;
  role_name_ar: string;
  remaining_slots: number;
  instructions_en: string;
  instructions_ar: string;
  [key: string]: string | number;
}

interface Team {
  id: string;
  team_name_en: string;
  team_name_ar: string;
  [key: string]: string | number;
}

interface SelectOption {
  label: string;
  value: string;
}

function VolunteerList() {
  const { selectedLanguage } = useLanguage();
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const opportunityId = location.state?.id;
  const opportunity_status = location.state?.opportunity_status;
  const manual_tracking = location.state?.manual_tracking;
  // const disableDeleteAfterPeriod = location.state?.disableDeleteAfterPeriod;
  const opportunity_start_date = location.state?.start_date;
  const opportunity_end_date = location.state?.end_date;
  const opportunity_start_time = location.state?.start_time;
  const opportunity_end_time = location.state?.end_time;
  const participants_needed = location.state?.participants_needed;
  const dispatch = useDispatch();
  const roleModalState = useSelector(
    (state: RootState) => state.roleModal.roleModalState
  );

  const [open, setOpen] = useState(false);
  const [openrole, setOpenrole] = useState(roleModalState);
  const [openteam, setOpenteam] = useState(false);
  const [page, setPage] = useState(1);
  // const [limit] = useState(10);
  const [teamPage, setTeamPage] = useState(1);
  const [rolePage, setRolePage] = useState(1);
  const [teamsList, setTeamsList] = useState<Team[]>([]);
  const [rolesList, setRolesList] = useState<Role[]>([]);
  const [updating, setUpdating] = useState<"team" | "role">("team");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [showMismatchModal, setShowMismatchModal] = useState(false);
  const [roleModalRef, setRoleModalRef] = useState<{
    checkParticipantsMismatch: () => boolean;
  } | null>(null);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);

  // Ref to prevent multiple auto-load triggers
  const isAutoLoadingRef = React.useRef(false);
  // Track which registration pages have already been merged to avoid duplicates
  const mergedRegistrationPagesRef = React.useRef<Set<number>>(new Set());

  // called when attempting to close the modal
  const handleRoleModalClose = () => {
    if (roleModalRef?.checkParticipantsMismatch()) {
      setShowMismatchModal(true);
      return;
    }
    dispatch(closeRoleModal());
  };
  const [filters, setFilters] = useState<{
    teams?: number[];
    roles?: number[];
  }>({});
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [clearFiltersKey, setClearFiltersKey] = useState(0);
  const [isFilterDirty, setIsFilterDirty] = useState(false);
  const [downloadVolunteerRegistrations] =
    useDownloadVolunteerRegistrationsMutation();
  const [updateVolunteerRegistration] =
    useUpdateVolunteerRegistrationMutation();
  const [searchVolunteerTerm, setSearchVolunteerTerm] = useState<string>("");
  const [showVolunteersModal, setShowVolunteersModal] =
    useState<boolean>(false);
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState<string>("");
  const [selectedVolunteers, setSelectedVolunteers] = useState<number[]>([]);
  const [registeringVolunteers, setRegisteringVolunteers] =
    useState<boolean>(false);
  const [volunteerPage, setVolunteerPage] = useState<number>(1);
  const [allVolunteers, setAllVolunteers] = useState<any[]>([]);
  const [hasMoreVolunteers, setHasMoreVolunteers] = useState<boolean>(true);

  // State for infinite scroll on main registrations list
  const [allRegistrations, setAllRegistrations] = useState<any[]>([]);
  const [hasMoreRegistrations, setHasMoreRegistrations] = useState<boolean>(true);

  const [directRegisterVolunteers] = useDirectRegisterVolunteersMutation();
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingVolunteerId, setDeletingVolunteerId] = useState<number | null>(
    null
  );
  const [_, setDeletingVolunteerName] = useState<string>("");
  const [isDeleting, setIsDeleting] = useState(false);

  const [directUnregisterVolunteers] = useDirectUnregisterVolunteersMutation();
  const [markVolunteerAttendance] = useMarkVolunteerAttendanceMutation();
  const [selectedAttendance, setSelectedAttendance] = useState<string[]>([]);
  const [selectAllAttendance, setSelectAllAttendance] = useState(false);
  const [selectAllAttendanceMode, setSelectAllAttendanceMode] = useState(false);
  const [markingAttendance, setMarkingAttendance] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (opportunity_start_date && opportunity_end_date) {
      const startDate = new Date(opportunity_start_date);
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(opportunity_end_date);
      endDate.setHours(0, 0, 0, 0);

      // If today is within range, use today, otherwise use start date
      if (today >= startDate && today <= endDate) {
        return today.toISOString();
      }
      return startDate.toISOString();
    }

    return opportunity_start_date || today.toISOString();
  });

  // Reset selectedDate when opportunity changes
  useEffect(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (opportunity_start_date && opportunity_end_date) {
      const startDate = new Date(opportunity_start_date);
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(opportunity_end_date);
      endDate.setHours(0, 0, 0, 0);

      // If today is within range, use today, otherwise use start date
      if (today >= startDate && today <= endDate) {
        setSelectedDate(today.toISOString());
      } else {
        setSelectedDate(startDate.toISOString());
      }
    } else if (opportunity_start_date) {
      const startDate = new Date(opportunity_start_date);
      startDate.setHours(0, 0, 0, 0);
      setSelectedDate(startDate.toISOString());
    }
  }, [opportunity_start_date, opportunity_end_date]);

  // Handle date filter change with better normalization
  const handleDateChange = (date: string) => {

    // Normalize the incoming date to ensure consistent format
    try {
      const parsedDate = new Date(date);
      parsedDate.setHours(0, 0, 0, 0);
      const normalizedDate = parsedDate.toISOString();

      setSelectedDate(normalizedDate);

      // Add any additional filtering logic here if needed
      // For example, if you want to filter the table data based on the selected date

    } catch (error) {
      setSelectedDate(date); // Fallback to original date
    }
  };

  // Calculate effective end date - users can only select today or past dates
  const getEffectiveEndDate = () => {
    if (!opportunity_end_date) return "";

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const endDate = new Date(opportunity_end_date);
    endDate.setHours(0, 0, 0, 0);

    // Return today if it's before the opportunity end date, otherwise return the end date
    return today < endDate ? today.toISOString() : opportunity_end_date;
  };

  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };

    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 500); // 500ms delay

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Reset registrations page and data when filters or search change
  useEffect(() => {
    setPage(1);
    setAllRegistrations([]);
    setHasMoreRegistrations(true);
    mergedRegistrationPagesRef.current = new Set();
  }, [debouncedSearch, filters.teams, filters.roles]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchVolunteerTerm);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchVolunteerTerm]);

  const {
    data: registrations,
    isLoading,
    isFetching: fetchingRegistrations,
    refetch: refetchRegistrations,
  } = useGetVolunteerRegistrationsQuery(
    {
      opportunity_id: opportunityId,
      page,
      limit: 10,
      teams: filters.teams,
      roles: filters.roles,
      search: debouncedSearch,
    },
    {
      skip: !opportunityId,
      refetchOnMountOrArgChange: 1, // Force refetch when args change within 1 second
    }
  );

  const {
    data: teamsData,
    isLoading: teamsLoading,
    refetch: originalTeamsRefetch,
  } = useGetTeamsQuery(
    { opportunity_id: opportunityId, page: teamPage, limit: 10 },
    {
      skip: !opportunityId,
      refetchOnMountOrArgChange: true,
    }
  );

  const {
    data: rolesData,
    isLoading: rolesLoading,
    refetch: originalRolesRefetch,
  } = useGetRolesOfOppurtunityQuery(
    { opportunity_id: opportunityId, page: rolePage, limit: 10 },
    {
      skip: !opportunityId,
      refetchOnMountOrArgChange: true,
    }
  );

  useEffect(() => {
    if (teamsData?.data) {
      const newTeams = teamsData.data.filter(
        (newTeam: { id: string; team_name_en: string; team_name_ar: string }) =>
          !teamsList.some((existing) => existing.id === newTeam.id)
      );
      setTeamsList((prev) => [...prev, ...newTeams]);
    }
  }, [teamsData]);

  useEffect(() => {
    if (rolesData?.data) {
      const newRoles = rolesData.data.filter(
        (newRole: { id: string; role_name_en: string; role_name_ar: string }) =>
          !rolesList.some((existing) => existing.id === newRole.id)
      );
      setRolesList((prev) => [...prev, ...newRoles]);
    }
  }, [rolesData]);

  // Handle registrations data for infinite scroll
  useEffect(() => {

    // Only process when we have data and it's not currently fetching
    if (registrations?.data && !fetchingRegistrations) {
      // Determine current page from response metadata (fallback to local page state)
      const pagination = registrations?.meta?.pagination;
      const responsePage = pagination?.page || pagination?.current_page || page;

      if (responsePage === 1) {
        // Always replace on page 1 (fresh load / reset scenario)
        mergedRegistrationPagesRef.current = new Set([1]);
        setAllRegistrations(registrations.data || []);
      } else {
        // Only append if this page hasn't been merged yet (prevents double-append)
        if (!mergedRegistrationPagesRef.current.has(responsePage)) {
          mergedRegistrationPagesRef.current.add(responsePage);

          setAllRegistrations((prev) => {
            return [...prev, ...(registrations.data || [])];
          });

          // Auto-select newly loaded items if selectAllAttendanceMode is active
          if (selectAllAttendanceMode && manual_tracking) {
            let selectedDateFormatted = '';
            if (selectedDate) {
              const date = new Date(selectedDate);
              selectedDateFormatted = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
            }

            const newSelectableUuids = (registrations.data || [])
              .filter((volunteer: any) => {
                const dateWiseAttended = volunteer.date_wise_attended || [];
                const alreadyAttended = dateWiseAttended.includes(selectedDateFormatted);

                const canMarkForDate = canMarkAttendanceForDate(volunteer, selectedDate);

                let isDateValidForVolunteer = true;
                if (selectedDate && volunteer.registration_date && opportunity_start_date) {
                  const selectedDateObj = new Date(selectedDate);
                  selectedDateObj.setHours(0, 0, 0, 0);

                  const regDateObj = new Date(volunteer.registration_date);
                  regDateObj.setHours(0, 0, 0, 0);

                  const startDateObj = new Date(opportunity_start_date);
                  startDateObj.setHours(0, 0, 0, 0);

                  const earliestValidDate = regDateObj > startDateObj ? regDateObj : startDateObj;
                  isDateValidForVolunteer = selectedDateObj >= earliestValidDate;
                }

                return !alreadyAttended && isDateValidForVolunteer && canMarkForDate;
              })
              .map((volunteer: any) => volunteer.volunteer_uuid)
              .filter((uuid: string) => !!uuid);

            if (newSelectableUuids.length > 0) {
              setSelectedAttendance((prev) => {
                const combined = [...prev, ...newSelectableUuids.filter((uuid: string) => !prev.includes(uuid))];
                return combined;
              });
            }
          }
        }
      }

      // Update hasMore based on pagination metadata
      if (pagination) {
        const currentPage = pagination.page || pagination.current_page;
        const totalPages = pagination.total_pages;
        setHasMoreRegistrations(currentPage < totalPages);
      } else {
        // Fallback: if no pagination metadata, check if we got less than limit
        setHasMoreRegistrations((registrations.data || []).length >= 10);
      }
    }
  }, [registrations, fetchingRegistrations]);


  const handleTeamMenuScroll = () => {
    if (!teamsLoading && teamsData?.meta?.pagination?.total_pages > teamPage) {
      setTeamPage((prev) => prev + 1);
    }
  };

  const handleRoleMenuScroll = () => {
    if (!rolesLoading && rolesData?.meta?.pagination?.total_pages > rolePage) {
      setRolePage((prev) => prev + 1);
    }
  };

  const teamsRefetch = async () => {
    setTeamsList([]); // Reset teamsList
    setTeamPage(1); // Reset team pagination
    await originalTeamsRefetch(); // Trigger refetch
  };

  // Wrapper for rolesRefetch to reset rolesList
  const rolesRefetch = async () => {
    setRolesList([]); // Reset rolesList
    setRolePage(1); // Reset role pagination
    await originalRolesRefetch(); // Trigger refetch
  };

  const teamOptions: SelectOption[] = [
    ...teamsList.map((team) => ({
      label: String(team[`team_name_${selectedLanguage}`]),
      value: String(team.id),
    })),
  ];

  const roleOptions: SelectOption[] = [
    { label: t("COMMON.NOT_SELECTED"), value: "" },
    ...rolesList.map((role) => ({
      label: String(role[`role_name_${selectedLanguage}`]),
      value: String(role.id),
    })),
  ];

  const handleDownload = async () => {
    if (!opportunityId) return;

    try {
      // Format selectedDate as YYYY-MM-DD for the API
      let formattedDate: string | undefined;
      if (selectedDate) {
        const date = new Date(selectedDate);
        formattedDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      }

      const response = await downloadVolunteerRegistrations({
        opportunity_id: opportunityId,
        teams: filters.teams,
        roles: filters.roles,
        search: debouncedSearch,
        mark_attendance: manual_tracking ? true : undefined,
        date: formattedDate,
      }).unwrap();
      if (response.downloadUrl) {
        const link = document.createElement("a");
        link.href = response.downloadUrl;
        link.download = "List of Registered Volunteers.xlsx";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
      toast.success(t("COMMON.DOWNLOAD_SUCCESS"));
    } catch (error) {
      toast.error(t("COMMON.DOWNLOAD_FAILURE"));
    }
  };

  // Helper function to reset and refetch registrations
  const resetAndRefetchRegistrations = async () => {
    // Clear the merged pages tracker so fresh data can be accumulated
    mergedRegistrationPagesRef.current = new Set();
    setAllRegistrations([]);
    setHasMoreRegistrations(true);
    setSelectAllAttendanceMode(false);
    setSelectAllAttendance(false);
    setSelectedAttendance([]);
    // Always reset to page 1 AND force a fresh refetch.
    // setPage(1) changes the query arg (preventing stale page-N re-use),
    // and refetchRegistrations() bypasses the RTK Query cache so the
    // newly-mutated server data is always returned (not a cached response).
    setPage(1);
    await refetchRegistrations();
  };

  const handleUpdate = async (
    id: string,
    type: "team" | "role",
    value: string | undefined
  ) => {
    try {
      setUpdatingId(id);
      setUpdating(type === "team" ? "team" : "role");
      await updateVolunteerRegistration({
        registration: id,
        [type === "team" ? "team" : "role"]: value,
      }).unwrap();
      await resetAndRefetchRegistrations();
      toast.success(t("COMMON.UPDATE_SUCCESS"));
    } catch (error: any) {
      if (error?.data?.errors) {
        // Map through the errors object
        const errors = error.data.errors;
        Object.keys(errors).forEach((key) => {
          const errorMessage =
            errors[key][selectedLanguage] || t("COMMON.UPDATE_FAILED");
          toast.error(errorMessage);
        });
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const handleFilterChange = (newFilters: {
    teams?: string[];
    roles?: string[];
  }) => {
    setFilters({
      teams: newFilters.teams ? newFilters.teams.map(Number) : undefined,
      roles: newFilters.roles ? newFilters.roles.map(Number) : undefined,
    });
    setPage(1); // Reset to first page when filters change
    setAllRegistrations([]); // Clear accumulated registrations
    setHasMoreRegistrations(true); // Reset hasMore flag
    setOpen(false); // Close the modal
    // Custom styles for react-select
  };

  const selectStyles = {
    menuPortal: (base: any) => ({
      ...base,
      zIndex: 9999,
    }),
    menu: (base: any) => ({
      ...base,
      minWidth: "200px",
      width: "auto",
    }),
    control: (base: any) => ({
      ...base,
      minWidth: "150px",
    }),
  };

  const handleAddVolunteerClick = () => {
    // First set up the state for a fresh search
    setSearchVolunteerTerm("");
    setDebouncedSearchTerm("");
    setSelectedVolunteers([]);
    setVolunteerPage(1);
    setAllVolunteers([]);
    setHasMoreVolunteers(true);

    // Then open the modal
    setShowVolunteersModal(true);

    // Give a small delay to ensure state is updated before refetching
    setTimeout(() => {
      if (opportunityId) {
        refetchAvailableVolunteers();
      }
    }, 50);
  };

  // Reset page and volunteers when search term changes
  useEffect(() => {
    if (showVolunteersModal) {
      setVolunteerPage(1);
      setAllVolunteers([]);
      setHasMoreVolunteers(true);
    }
  }, [debouncedSearchTerm, showVolunteersModal]);

  // Query for available volunteers when showVolunteersModal is true
  const {
    data: availableVolunteers,
    isLoading: loadingVolunteers,
    isFetching: fetchingVolunteers,
    refetch: refetchAvailableVolunteers,
  } = useGetAvailableVolunteersQuery(
    {
      opportunity_id: opportunityId || "0", // Use '0' as a fallback for TypeScript
      type: "volunteer",
      search: debouncedSearchTerm,
      page: volunteerPage,
      limit: 5,
    },
    {
      skip: !opportunityId || !showVolunteersModal, // Only fetch when modal is open
      refetchOnMountOrArgChange: true, // Force refetch when component mounts or args change
    }
  );



  // Handling data based on pagination
  useEffect(() => {

    if (availableVolunteers && !fetchingVolunteers) {
      if (volunteerPage === 1) {
        setAllVolunteers(availableVolunteers.data || []);
      } else {
        setAllVolunteers((prev) => {
          const newData = [...prev, ...(availableVolunteers.data || [])];
          return newData;
        });
      }

      // Update hasMore based on pagination metadata
      const pagination = availableVolunteers?.meta?.pagination;
      if (pagination) {
        // API returns 'page' not 'current_page'
        const currentPage = pagination.page || pagination.current_page;
        const totalPages = pagination.total_pages;
        const newHasMore = currentPage < totalPages;
        setHasMoreVolunteers(newHasMore);
      } else {
        // Fallback: if no pagination metadata, check if we got less than limit
        const newHasMore = (availableVolunteers.data || []).length >= 5;
        setHasMoreVolunteers(newHasMore);
      }
    }
  }, [availableVolunteers, fetchingVolunteers, volunteerPage]);

  useEffect(() => {
    setOpenrole(roleModalState);
  }, [roleModalState]);

  // Function to load more volunteers (for InfiniteScroll component)
  const loadMoreVolunteers = useCallback(() => {
    if (hasMoreVolunteers && !fetchingVolunteers) {
      setVolunteerPage((prev) => prev + 1);
    }
  }, [hasMoreVolunteers, fetchingVolunteers, volunteerPage]);

  // Function to load more registrations (for InfiniteScroll component on main table)
  const loadMoreRegistrations = useCallback(() => {
    // Guard: don't load next page while the list is empty (e.g. right after a reset)
    if (hasMoreRegistrations && !fetchingRegistrations && allRegistrations.length > 0) {
      setPage((prev) => prev + 1);
    }
  }, [hasMoreRegistrations, fetchingRegistrations, allRegistrations.length]);

  // Auto-load more data if container doesn't have scrollbar
  useEffect(() => {
    if (!fetchingRegistrations && hasMoreRegistrations && allRegistrations.length > 0 && !isAutoLoadingRef.current) {
      const timeoutId = setTimeout(() => {
        const container = document.getElementById('registrations-scroll-container');
        if (container && !isAutoLoadingRef.current) {
          const hasScrollbar = container.scrollHeight > container.clientHeight;

          if (!hasScrollbar && hasMoreRegistrations) {
            isAutoLoadingRef.current = true;
            loadMoreRegistrations();

            setTimeout(() => {
              isAutoLoadingRef.current = false;
            }, 1500);
          }
        }
      }, 200);

      return () => clearTimeout(timeoutId);
    }
  }, [allRegistrations, fetchingRegistrations, hasMoreRegistrations, page, loadMoreRegistrations]);

  const toggleVolunteerSelection = (
    volunteerId: number,
    event?: React.MouseEvent
  ) => {
    // If the event comes from the checkbox itself, prevent double toggling
    if (event) {
      event.stopPropagation();
    }

    setSelectedVolunteers((prev) => {
      // Make sure we're working with numbers
      const numericId = Number(volunteerId);

      let newSelection;
      if (prev.includes(numericId)) {
        // Remove from selection if already selected
        newSelection = prev.filter((id) => id !== numericId);
      } else {
        // Add to selection if not already selected
        newSelection = [...prev, numericId];
      }

      // Log the new selection state
      return newSelection;
    });
  };

  // New improved handler function
  const handleRegisterSelectedVolunteersFixed = async () => {
    if (!opportunityId || selectedVolunteers.length === 0) return;

    try {
      setRegisteringVolunteers(true);

      // const selectedVolunteerDetails = displayedVolunteers
      //   .filter((volunteer) => {
      //     const id = Number(
      //       volunteer.user_id || volunteer.user?.id || volunteer.id
      //     );
      //     return selectedVolunteers.includes(id);
      //   })
      //   .map((volunteer) => ({
      //     name: volunteer.full_name,
      //     id: Number(volunteer.user_id || volunteer.user?.id || volunteer.id),
      //   }));

      // Prepare the payload - this is what gets sent to the API
      const payload = {
        opportunity_id: opportunityId,
        user_ids: selectedVolunteers,
      };

      // Make the API call
      const response = await directRegisterVolunteers(payload).unwrap();
      console.log("Registration response:", response);

      toast.success(
        t("COMMON.VOLUNTEERS_ADDED_SUCCESS", "Volunteers added successfully!")
      );
      setShowVolunteersModal(false);
      await resetAndRefetchRegistrations();
    } catch (error: any) {
      console.error("Error registering volunteers:", error);
      if (error?.data?.message_en || error?.data?.message_ar) {
        toast.error(
          error.data[`message_${selectedLanguage}`] ||
          t("COMMON.VOLUNTEERS_ADDED_FAILED", "Failed to add volunteers")
        );
      } else {
        toast.error(
          t("COMMON.VOLUNTEERS_ADDED_FAILED", "Failed to add volunteers")
        );
      }
    } finally {
      setRegisteringVolunteers(false);
    }
  };

  // Only show data when modal is open
  const displayedVolunteers = showVolunteersModal ? allVolunteers : [];

  // Handler for deleting a volunteer
  const handleDeleteVolunteer = async () => {
    if (!opportunityId || !deletingVolunteerId) return;

    try {
      setIsDeleting(true);

      // Prepare payload - passing single ID in array as specified
      const payload = {
        opportunity_id: opportunityId,
        user_ids: [deletingVolunteerId],
      };

      // Make the API call
      await directUnregisterVolunteers(payload).unwrap();

      toast.success(
        t("COMMON.VOLUNTEER_REMOVED_SUCCESS", "Volunteer removed successfully!")
      );
      setShowDeleteModal(false);
      resetAndRefetchRegistrations();
    } catch (error: any) {
      console.error("Error removing volunteer:", error);
      if (error?.data?.message_en || error?.data?.message_ar) {
        toast.error(
          error.data[`message_${selectedLanguage}`] ||
          t("COMMON.VOLUNTEER_REMOVED_FAILED", "Failed to remove volunteer")
        );
      } else {
        toast.error(
          t("COMMON.VOLUNTEER_REMOVED_FAILED", "Failed to remove volunteer")
        );
      }
    } finally {
      setIsDeleting(false);
      setDeletingVolunteerId(null);
      setDeletingVolunteerName("");
    }
  };

  // Open delete confirmation modal
  const openDeleteModal = (volunteerId: number, volunteerName: string) => {
    setDeletingVolunteerId(volunteerId);
    setDeletingVolunteerName(volunteerName);
    setShowDeleteModal(true);
  };

  // Attendance handling effects and functions
  useEffect(() => {
    // Reset selected attendees when page changes, data refreshes, or selected date changes
    if (manual_tracking) {
      setSelectedAttendance([]);
      setSelectAllAttendance(false);
      setSelectAllAttendanceMode(false);
    }
  }, [manual_tracking, selectedDate]);

  const handleSelectAllAttendanceChange = () => {
    if (!manual_tracking) return;

    const newSelectAll = !selectAllAttendance;
    setSelectAllAttendance(newSelectAll);
    setSelectAllAttendanceMode(newSelectAll);

    if (newSelectAll) {
      // Select all volunteer UUIDs that are not already marked as attended for the selected date
      let selectedDateFormatted = '';
      if (selectedDate) {
        const date = new Date(selectedDate);
        selectedDateFormatted = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      }

      const selectableVolunteers =
        allRegistrations
          ?.filter((volunteer: any) => {
            const dateWiseAttended = volunteer.date_wise_attended || [];
            const alreadyAttended = dateWiseAttended.includes(selectedDateFormatted);

            // Check if volunteer can mark attendance for selected date
            const canMarkForDate = canMarkAttendanceForDate(volunteer, selectedDate);

            // Check if selected date is valid for this volunteer
            let isDateValidForVolunteer = true;
            if (selectedDate && volunteer.registration_date && opportunity_start_date) {
              const selectedDateObj = new Date(selectedDate);
              selectedDateObj.setHours(0, 0, 0, 0);

              const regDateObj = new Date(volunteer.registration_date);
              regDateObj.setHours(0, 0, 0, 0);

              const startDateObj = new Date(opportunity_start_date);
              startDateObj.setHours(0, 0, 0, 0);

              // The earliest valid date for this volunteer is the later of start_date or registration_date
              const earliestValidDate = regDateObj > startDateObj ? regDateObj : startDateObj;

              // Selected date must be >= earliest valid date
              isDateValidForVolunteer = selectedDateObj >= earliestValidDate;
            }

            return !alreadyAttended && isDateValidForVolunteer && canMarkForDate;
          })
          ?.map((volunteer: any) => volunteer.volunteer_uuid) || [];
      setSelectedAttendance(selectableVolunteers);
    } else {
      setSelectedAttendance([]);
    }
  };

  const handleAttendanceCheckboxChange = (volunteerUuid: string) => {
    if (!manual_tracking) return;

    // Update selected attendance array
    let newSelectedAttendance;
    if (selectedAttendance.includes(volunteerUuid)) {
      // User manually unchecked an item — exit select-all mode
      newSelectedAttendance = selectedAttendance.filter(
        (id) => id !== volunteerUuid
      );
      setSelectAllAttendanceMode(false);
    } else {
      newSelectedAttendance = [...selectedAttendance, volunteerUuid];
    }
    setSelectedAttendance(newSelectedAttendance);

    // Get all selectable volunteers (not already attended for the selected date and valid registration date)
    let selectedDateFormatted = '';
    if (selectedDate) {
      const date = new Date(selectedDate);
      selectedDateFormatted = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    }

    const selectableVolunteers =
      allRegistrations
        ?.filter((volunteer: any) => {
          const dateWiseAttended = volunteer.date_wise_attended || [];
          const alreadyAttended = dateWiseAttended.includes(selectedDateFormatted);

          // Check if volunteer can mark attendance for selected date
          const canMarkForDate = canMarkAttendanceForDate(volunteer, selectedDate);

          // Check if selected date is valid for this volunteer
          let isDateValidForVolunteer = true;
          if (selectedDate && volunteer.registration_date && opportunity_start_date) {
            const selectedDateObj = new Date(selectedDate);
            selectedDateObj.setHours(0, 0, 0, 0);

            const regDateObj = new Date(volunteer.registration_date);
            regDateObj.setHours(0, 0, 0, 0);

            const startDateObj = new Date(opportunity_start_date);
            startDateObj.setHours(0, 0, 0, 0);

            // The earliest valid date for this volunteer is the later of start_date or registration_date
            const earliestValidDate = regDateObj > startDateObj ? regDateObj : startDateObj;

            // Selected date must be >= earliest valid date
            isDateValidForVolunteer = selectedDateObj >= earliestValidDate;
          }

          return !alreadyAttended && isDateValidForVolunteer && canMarkForDate;
        })
        ?.map((volunteer: any) => volunteer.volunteer_uuid) || [];

    // Check if all selectable volunteers are selected
    const allSelected =
      selectableVolunteers.length > 0 &&
      selectableVolunteers.every(
        (uuid: string) =>
          newSelectedAttendance.includes(uuid) ||
          (() => {
            const volunteer = allRegistrations?.find((v: any) => v.volunteer_uuid === uuid);
            const dateWiseAttended = volunteer?.date_wise_attended || [];
            return dateWiseAttended.includes(selectedDateFormatted);
          })()
      );

    // Update select all checkbox state
    setSelectAllAttendance(allSelected);
  };

  const handleMarkAttendanceClick = async () => {
    if (!opportunityId || selectedAttendance.length === 0) {
      toast.error(t("COMMON.SELECT_USERS_TO_MARK"));
      return;
    }

    setMarkingAttendance(true);
    try {
      // Format selectedDate as YYYY-MM-DD
      let attendanceDate = "";
      if (selectedDate) {
        const date = new Date(selectedDate);
        attendanceDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      }
      const response = await markVolunteerAttendance({
        opportunity_id: opportunityId,
        volunteer_ids: selectedAttendance,
        attendance_date: attendanceDate,
      }).unwrap();
      // Check if the response status is success
      if (response?.status === "success") {
        toast.success(t("COMMON.USERS_MARKED_AS_ATTENDED"));

        // Update local state in-place: mark attended volunteers immediately
        // without any reset or refetch (avoids loader race conditions).
        const attendedSet = new Set(selectedAttendance);
        setAllRegistrations((prev) =>
          prev.map((volunteer) => {
            if (!attendedSet.has(volunteer.volunteer_uuid)) return volunteer;
            const existing: string[] = volunteer.date_wise_attended || [];
            if (existing.includes(attendanceDate)) return volunteer;
            return {
              ...volunteer,
              date_wise_attended: [...existing, attendanceDate],
            };
          })
        );

        setSelectedAttendance([]);
        setSelectAllAttendance(false);
        setSelectAllAttendanceMode(false);
      }
    } catch (error: any) {
      console.error("Failed to mark volunteers as attended:", error);
      toast.error(error?.data?.message_en || error?.data?.message || t("COMMON.FAILED_TO_MARK_ATTENDED"));
    } finally {
      setMarkingAttendance(false);
    }
  };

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
    const createdAt = rowData?.created_at;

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

  // Helper function to check if volunteer's actual participation has started
  const hasVolunteerParticipationStarted = (rowData: any): boolean => {
    if (!rowData?.registration_date || !opportunity_start_date || !opportunity_start_time) {
      console.log('❌ Missing required data:', {
        registration_date: rowData?.registration_date,
        opportunity_start_date,
        opportunity_start_time,
        opportunity_end_time
      });
      return false;
    }

    const now = new Date();
    const registrationDateTime = new Date(rowData.registration_date);

    // Normalize opportunity start date to midnight
    const opportunityStartDate = new Date(opportunity_start_date);
    opportunityStartDate.setHours(0, 0, 0, 0);

    // Parse opportunity end time (format: "HH:MM:SS")
    const [endHours, endMinutes] = (opportunity_end_time || '23:59:59').split(':').map(Number);

    // Normalize registration date to midnight
    const registrationDate = new Date(registrationDateTime);
    registrationDate.setHours(0, 0, 0, 0);

    // Create event end time on registration date
    const registrationDateEventEnd = new Date(registrationDate);
    registrationDateEventEnd.setHours(endHours, endMinutes, 0, 0);

    // Determine volunteer's actual first day
    let volunteerFirstDay: Date;

    if (registrationDate < opportunityStartDate) {
      // Registered before opportunity started - first day is opportunity start date
      volunteerFirstDay = new Date(opportunityStartDate);
    } else if (registrationDateTime > registrationDateEventEnd) {
      // Registered after event end time on registration day - first day is next day
      volunteerFirstDay = new Date(registrationDate);
      volunteerFirstDay.setDate(volunteerFirstDay.getDate() + 1);
    } else {
      // Registered during or before event time - first day is registration day
      volunteerFirstDay = new Date(registrationDate);
    }

    volunteerFirstDay.setHours(0, 0, 0, 0);

    // Parse opportunity start time
    const [startHours, startMinutes] = (opportunity_start_time || '00:00:00').split(':').map(Number);

    // Create volunteer's actual participation start datetime
    const volunteerParticipationStart = new Date(volunteerFirstDay);
    volunteerParticipationStart.setHours(startHours, startMinutes, 0, 0);

    // Check if current time has passed the volunteer's participation start time
    return now >= volunteerParticipationStart;
  };

  // Helper function to check if volunteer can mark attendance for selected date
  const canMarkAttendanceForDate = (rowData: any, selectedDate: string): boolean => {
    if (!rowData?.registration_date || !selectedDate || !opportunity_end_time) {
      return false;
    }

    const registrationDate = new Date(rowData.registration_date);
    const selectedDateObj = new Date(selectedDate);
    selectedDateObj.setHours(0, 0, 0, 0);
    registrationDate.setHours(0, 0, 0, 0);

    // If selected date is before registration date, can't mark
    if (selectedDateObj < registrationDate) {
      return false;
    }

    // If selected date is after registration date, can mark
    if (selectedDateObj > registrationDate) {
      return true;
    }

    // If selected date equals registration date, check registration time vs event end time
    const registrationDateTime = new Date(rowData.registration_date);
    const [endHours, endMinutes] = opportunity_end_time.split(':').map(Number);

    const eventEndTime = new Date(registrationDate);
    eventEndTime.setHours(endHours, endMinutes, 0, 0);

    // Can mark attendance only if registered before or during event time
    return registrationDateTime <= eventEndTime;
  };

  // Define columns after all function declarations
  // Check if any volunteers need emergency contact display
  const hasEmergencyContactVolunteers = allRegistrations?.some((volunteer: any) =>
    shouldShowEmergencyContact(volunteer)
  ) || false;

  const columns = [
    {
      label: (
        <div className="flex items-center justify-center gap-2">
          <label className="cursor-pointer flex items-center gap-2">
            {/* <span className="text-sm text-[#181822CC]/80">
            {t("COMMON.SELECT_ALL")}
          </span> */}
            <div className="border p-1 border-secondary-100">
              <div
                className={`h-4 w-4 relative ${selectAllAttendance ? "bg-[#373737BF]/75" : "bg-white"
                  }`}
              >
                <input
                  type="checkbox"
                  checked={selectAllAttendance}
                  onChange={handleSelectAllAttendanceChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  disabled={!manual_tracking}
                />
              </div>
            </div>
          </label>
        </div>
      ),
      key: "attendance",
      type: "attendance",
    },
    { label: t("COMMON.VOLUNTEER.NAME"), key: "full_name", type: "custom" },
    { label: t("COMMON.EMAIL"), key: "user_email" },
    { label: t("COMMON.CONTACT_NUMBER"), key: "phone_number" },
    // Conditionally add emergency contact columns
    ...(hasEmergencyContactVolunteers ? [
      { label: t("COMMON.EMERGENCY_CONTACT_NAME"), key: "emergency_contact_name", type: "emergency" },
      { label: t("COMMON.EMERGENCY_CONTACT_PHONE"), key: "emergency_contact_phone", type: "emergency" },
      { label: t("COMMON.EMERGENCY_CONTACT_CIVIL_ID"), key: "emergency_contact_civil_id", type: "emergency" },
      { label: t("COMMON.EMERGENCY_CONTACT_RELATIONSHIP"), key: "emergency_contact_relationship", type: "emergency" },
    ] : []),
    { label: t("COMMON.TEAM"), key: "team", type: "dropdown" },
    { label: t("COMMON.ROLE"), key: "role", type: "role" },
    { label: t("COMMON.ACTION"), key: "actions", type: "actions" },
  ];

  return (
    <>
      {isLoading && <Loader />}
      {/* MODAL FOR VOLUNTER FILTER */}
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={t("COMMON.FILTER")}
        size="small"
        footer={
          <div className="flex xss:flex-col justify-center w-full gap-5">
            <Button
              variant="primary"
              size="medium"
              type="submit"
              onClick={() => {
                const form = document.querySelector("form");
                if (form) form.requestSubmit(); // Trigger form submission
              }}
              disabled={!isFilterDirty}
              className="xss:!w-full"
            >
              {t("COMMON.APPLY")}
            </Button>
            <Button
              variant="secondary"
              size="medium"
              onClick={() => {
                setFilters({
                  teams: [],
                  roles: [],
                });
                setClearFiltersKey((prev) => prev + 1);
              }}
              className="xss:!w-full"
            >
              {t("COMMON.CLEAR")}
            </Button>
          </div>
        }
      >
        <VolunteerFilterModal
          key={clearFiltersKey}
          opportunityId={opportunityId}
          onFilterChange={handleFilterChange}
          currentFilters={{
            teams: filters.teams ? filters.teams.map(String) : undefined,
            roles: filters.roles ? filters.roles.map(String) : undefined,
          }}
          onDirtyChange={setIsFilterDirty}
        />
      </Modal>
      {/* MODAL FOR OPEN ROLE */}
      <Modal
        open={openrole}
        onClose={handleRoleModalClose}
        title={t("COMMON.ROLE")}
        size="md"
      >
        <VolunteerRoleModal
          opportunityId={opportunityId}
          dropdwonRefetch={rolesRefetch}
          setMismatchChecker={(ref) => setRoleModalRef(ref)}
          showMismatchModal={showMismatchModal}
          setShowMismatchModal={setShowMismatchModal}
          onclose={() => dispatch(closeRoleModal())}
        />
      </Modal>
      {/* modal for OPNE TEAM */}
      <Modal
        open={openteam}
        onClose={() => setOpenteam(false)}
        title={t("COMMON.TEAM")}
        size="md"
      >
        <TeamModal
          opportunityId={opportunityId}
          dropdownRefetch={teamsRefetch}
        />
      </Modal>
      {/* Modal for Available Volunteers */}
      <Modal
        open={showVolunteersModal}
        onClose={() => setShowVolunteersModal(false)}
        title={t("COMMON.AVAILABLE_VOLUNTEERS")}
        size="md"
        footer={
          <div className="flex xss:flex-col justify-center w-full gap-5">
            <Button
              variant="primary"
              size="medium"
              className="xss:!w-full"
              disabled={
                selectedVolunteers.length === 0 || registeringVolunteers
              }
              onClick={handleRegisterSelectedVolunteersFixed}
            >
              {t("COMMON.ADD")}
            </Button>
            <Button
              variant="secondary"
              size="medium"
              className="xss:!w-full"
              onClick={() => setShowVolunteersModal(false)}
              disabled={registeringVolunteers}
            >
              {t("COMMON.CANCEL")}
            </Button>
          </div>
        }
      >
        <div className="pb-10">
          {/* Search input */}
          <div className="mb-4 flex items-center searchitms bg-white border border-primary-5/20 rounded-full px-4 py-2">
            <img
              src={searchicn}
              alt="Search Icon"
              className="lg:w-auto md:w-5"
            />
            <input
              type="text"
              placeholder={t("COMMON.SEARCH_VOLUNTEERS")} // Use dynamic placeholder
              className="flex-1 outline-none bg-transparent px-2 2xl:text-[25px] lg:text-lg  xss:text-base laptopmain:text-xl  lg:w-auto md:w-[150px] w-[150px] placeholder:text-[#181822CC]/80"
              onChange={(e) => setSearchVolunteerTerm(e.target.value)}
            />
            {/* <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" /> */}
          </div>

          {/* Selected count */}
          {selectedVolunteers.length > 0 && (
            <div className="mb-4 text-primary-5 font-medium">
              {t("COMMON.SELECTED_VOLUNTEERS")}: {selectedVolunteers.length}
            </div>
          )}

          {/* Volunteers list */}
          {loadingVolunteers && volunteerPage === 1 ? (
            <div className="max-h-96 overflow-y-auto">
              <Loader />
            </div>
          ) : displayedVolunteers.length === 0 ? (
            <div className="max-h-96 overflow-y-auto">
              <div className="text-center text-gray-500 p-4">
                {t("COMMON.NO_VOLUNTEERS_FOUND")}
              </div>
            </div>
          ) : (
            <div
              id="volunteers-scroll-container"
              className="max-h-96 overflow-y-auto"
            >
              <InfiniteScroll
                dataLength={allVolunteers.length}
                next={loadMoreVolunteers}
                hasMore={hasMoreVolunteers}
                loader={
                  <div className="text-center py-4">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-5"></div>
                  </div>
                }
                endMessage={
                  <div className="text-center text-gray-500 py-4 text-sm">
                    {t("COMMON.NO_MORE_VOLUNTEERS", "No more volunteers to load")}
                  </div>
                }
                scrollableTarget="volunteers-scroll-container"
              >
                <div className="space-y-2">
                  {displayedVolunteers.map((volunteer: any) => {
                    // Use user_id if available, otherwise try other possible ID fields
                    let volunteerId;

                    if (volunteer.user_id) {
                      volunteerId = Number(volunteer.user_id);
                    } else if (volunteer.user?.id) {
                      volunteerId = Number(volunteer.user.id);
                    } else {
                      volunteerId = Number(volunteer.id);
                    }

                    // Check if this volunteer is selected
                    const isSelected = selectedVolunteers.includes(volunteerId);

                    const defaultImage = getDefaultProfileImage(
                      volunteer?.user?.gender_display?.value_en,
                      dummyimg4, // male image
                      dummyimg, // female image
                      dummyimg2 // default image
                    );

                    return (
                      <div
                        key={volunteerId}
                        className={`border rounded-md p-3 flex items-center gap-3 ${isSelected ? "bg-primary-5/10 border-primary-5" : ""
                          }`}
                      >
                        <div className="flex-shrink-0">
                          <img
                            src={volunteer.user?.profile_pic || defaultImage}
                            alt={volunteer.full_name}
                            className="w-12 h-12 rounded-full object-cover"
                          />
                        </div>
                        <div className="flex-grow">
                          <div className="font-medium">
                            <span
                              className="cursor-pointer text-primary-5"
                              onClick={() => {
                                const user = volunteer.user || {};
                                const id = user?.id || volunteer.user_id || volunteer.id;
                                const isPublic = user?.is_public;
                                if (!id) return;
                                const path = isPublic
                                  ? `/public-profile/${id}`
                                  : `/volunteer-private-profile/${id}`;
                                navigate(path);
                              }}
                            >
                              {volunteer.full_name}
                            </span>
                          </div>
                          <div className="text-sm text-gray-500 not-italic no-underline text-inherit cursor-pointer">
                            {volunteer.email}
                          </div>
                        </div>
                        <div className="flex-shrink-0 p-2">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => {
                              toggleVolunteerSelection(volunteerId);
                            }}
                            className="h-5 w-5 text-primary-5 rounded focus:ring-primary-5 cursor-pointer"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </InfiniteScroll>
            </div>
          )}
        </div>
      </Modal>
      {/* Delete Confirmation Modal */}
      <Modal
        open={showDeleteModal}
        onClose={() => !isDeleting && setShowDeleteModal(false)}
        title={t("COMMON.UNREGISTER_VOLUNTEER")}
        size="sm"
        footer={
          <div className="flex xss:flex-col justify-center w-full gap-5">
            <Button
              variant="primary"
              size="medium"
              className="xss:!w-full"
              disabled={isDeleting}
              onClick={handleDeleteVolunteer}
            >
              {t("COMMON.CONFIRM")}
            </Button>
            <Button
              variant="secondary"
              size="medium"
              className="xss:!w-full"
              onClick={() => setShowDeleteModal(false)}
              disabled={isDeleting}
            >
              {t("COMMON.CANCEL")}
            </Button>
          </div>
        }
      >
        <div className="pb-10 text-center text-lg">
          <p className="">{t("COMMON.DELETE_VOLUNTEER_CONFIRMATION")}</p>
          {/* <p className="font-semibold">{deletingVolunteerName}</p> */}
        </div>
      </Modal>
      <div className="border-t border-[#000]">
        <div className="2xl:w-[75%] laptopmain:w-[83%] laptop:w-[78%] laptopitm:w-[85%] lg:w-[90%] md:w-[85%] w-[90%] 2xl:py-[70px] laptopmain:py-[50px] laptop:py-[40px] lg:py-[40px] mobilescreen:py-[40px] py-[40px] mx-auto relative ">
          <div className="flex justify-between items-center mobilescreen:flex-col mobilescreen:gap-4">
            <h2 className="2xl:text-[40px] lg:text-[32px] md:text-[30px] text-[24px] text-primary-5 font-bold">
              {t("COMMON.LIST_TITLE")}
            </h2>{" "}
            <div className="flex gap-6 extrasmall:gap-2">
              <Button
                onClick={() => setOpenteam(true)}
                variant="primary"
                size="medium"
                className="extrasmall:!w-[115px]"
              >
                {t("COMMON.TEAM")}
              </Button>
              <Button
                onClick={() => dispatch(openRoleModal())}
                variant="primary"
                size="medium"
                className="extrasmall:!w-[115px]"
              >
                {t("COMMON.ROLE")}
              </Button>
            </div>
          </div>
          <div className="mobilescreen:w-[100%] flex justify-center pt-12 pb-12">
            <div className="flex flex-col lg:flex-row gap-4 items-center justify-center w-full max-w-4xl">
              <div className="w-full lg:w-auto flex-1">
                <Searchbar
                  onFilterClick={() => setOpen(true)}
                  onSearchChange={(value) => setSearchQuery(value)}
                />
              </div>
              {opportunity_start_date && opportunity_end_date && (
                <div className="w-full lg:w-auto flex-1">
                  <DateRangePicker
                    selectedDate={selectedDate}
                    startDate={opportunity_start_date}
                    endDate={getEffectiveEndDate()}
                    onDateChange={handleDateChange}
                    placeholder={t("COMMON.DATES")}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Attendance Recording Information */}
          <div className="flex justify-center mb-6">
            <div className="mx-auto px-4 md:px-6 lg:px-8">
              <p className="text-center mobilescreen:text-[18px] mediumscreen3:text-[18px] text-[24px] text-[#181822CC]/70 leading-relaxed mb-4">
                {t("COMMON.CONFIRM_ATTENDANCE")}
              </p>
            </div>
          </div>

          <div className="selectfiled voulnteerlist relative">
            <div
              id="registrations-scroll-container"
              style={{ maxHeight: "500px", overflowY: "auto" }}
            >
              <InfiniteScroll
                dataLength={allRegistrations.length}
                next={loadMoreRegistrations}
                hasMore={hasMoreRegistrations}
                loader={
                  <div className="text-center py-4">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-5"></div>
                  </div>
                }
                endMessage={
                  allRegistrations.length > 0 ? (
                    <div className="text-center text-gray-500 py-4 text-sm">
                      {t("COMMON.NO_MORE_REGISTERED_USERS")}
                    </div>
                  ) : null
                }
                scrollableTarget="registrations-scroll-container"
                scrollThreshold={0.8}
              >
                <Table
                  columns={columns}
                  data={allRegistrations}
                  renderCell={(column, rowData) => {
                    if (column.type === "custom" && column.key === "full_name") {
                      const defaultImage = getDefaultProfileImage(
                        rowData?.user?.gender_display?.value_en,
                        dummyimg4, // male image
                        dummyimg, // female image
                        dummyimg2 // default image
                      );
                      const user = rowData.user || {};
                      const userId = user?.id || rowData.user_id || rowData.id;
                      const isPublic = user?.is_public;
                      return (
                        <div className="flex items-center gap-3">
                          <img
                            src={rowData?.user?.profile_pic || defaultImage}
                            alt={rowData.full_name}
                            className="w-10 h-10 rounded-full object-cover"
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
                            {rowData.full_name}
                          </span>
                        </div>
                      );
                    }
                    if (column.type === "dropdown") {
                      return (
                        <div className="relative z-10">
                          {" "}
                          <Select
                            className="w-full"
                            options={teamOptions}
                            value={
                              teamOptions.find(
                                (option) =>
                                  option.value ===
                                  String(rowData[column.key]?.id || "")
                              ) || teamOptions[0]
                            }
                            onChange={async (
                              selectedOption: SelectOption | null
                            ) => {
                              await handleUpdate(
                                rowData.id,
                                "team",
                                selectedOption?.value || undefined
                              );
                            }}
                            onMenuScrollToBottom={handleTeamMenuScroll}
                            isLoading={teamsLoading}
                            isDisabled={
                              teamsLoading ||
                              (updatingId === rowData.id && updating === "team")
                            }
                            placeholder={t("COMMON.TEAM")}
                            menuPortalTarget={document.body}
                            menuPosition="fixed"
                            styles={selectStyles}
                            menuShouldBlockScroll={false}
                            isSearchable={false}
                          />
                        </div>
                      );
                    }
                    if (column.type === "role") {
                      return (
                        <div className="relative z-10">
                          <Select
                            className="w-full"
                            options={roleOptions}
                            value={
                              roleOptions.find(
                                (option) =>
                                  option.value === String(rowData.role?.id || "")
                              ) || roleOptions[0]
                            }
                            onChange={async (
                              selectedOption: SelectOption | null
                            ) => {
                              await handleUpdate(
                                rowData.id,
                                "role",
                                selectedOption?.value || undefined
                              );
                            }}
                            onMenuScrollToBottom={handleRoleMenuScroll}
                            isLoading={rolesLoading}
                            isDisabled={
                              rolesLoading ||
                              (updatingId === rowData.id && updating === "role")
                            }
                            placeholder={t("COMMON.ROLE")}
                            menuPortalTarget={document.body}
                            menuPosition="fixed"
                            styles={selectStyles}
                            menuShouldBlockScroll={false}
                            isSearchable={false}
                          />
                        </div>
                      );
                    }

                    // Add attendance column handling
                    if (column.type === "attendance") {
                      const volunteerUuid = rowData.volunteer_uuid;
                      const dateWiseAttended = rowData.date_wise_attended || [];
                      const registrationDate = rowData.registration_date;

                      // Check if the volunteer attended on the selected date
                      // Format selected date to YYYY-MM-DD to match API format
                      let selectedDateFormatted = '';
                      if (selectedDate) {
                        const date = new Date(selectedDate);
                        // Use local date to avoid timezone issues
                        selectedDateFormatted = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
                      }

                      const isAttendedOnSelectedDate = dateWiseAttended.includes(selectedDateFormatted);

                      // Check if volunteer can mark attendance for selected date
                      const canMarkForDate = canMarkAttendanceForDate(rowData, selectedDate);

                      // Check if selected date is valid for this volunteer
                      // Valid range: max(opportunity_start_date, registration_date) to opportunity_end_date
                      let isDateValidForVolunteer = true;
                      if (selectedDate && registrationDate && opportunity_start_date) {
                        const selectedDateObj = new Date(selectedDate);
                        selectedDateObj.setHours(0, 0, 0, 0);

                        const regDateObj = new Date(registrationDate);
                        regDateObj.setHours(0, 0, 0, 0);

                        const startDateObj = new Date(opportunity_start_date);
                        startDateObj.setHours(0, 0, 0, 0);

                        // The earliest valid date for this volunteer is the later of start_date or registration_date
                        const earliestValidDate = regDateObj > startDateObj ? regDateObj : startDateObj;

                        // Selected date must be >= earliest valid date
                        isDateValidForVolunteer = selectedDateObj >= earliestValidDate;
                      }

                      const isSelected = selectedAttendance.includes(volunteerUuid);
                      const isCheckboxDisabled = isAttendedOnSelectedDate || !manual_tracking || !isDateValidForVolunteer || !canMarkForDate;

                      return (
                        <div className="flex justify-center">
                          <label className={isCheckboxDisabled ? "cursor-not-allowed" : "cursor-pointer"}>
                            <div className="border border-secondary-100 p-1">
                              <div
                                className={`h-4 w-4 relative ${isAttendedOnSelectedDate || isSelected
                                  ? "bg-[#373737BF]/75"
                                  : "bg-white"
                                  }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={isAttendedOnSelectedDate || isSelected}
                                  onChange={() =>
                                    !isAttendedOnSelectedDate &&
                                    isDateValidForVolunteer &&
                                    canMarkForDate &&
                                    handleAttendanceCheckboxChange(volunteerUuid)
                                  }
                                  disabled={isCheckboxDisabled}
                                  className={`absolute inset-0 w-full h-full opacity-0 ${isCheckboxDisabled ? "cursor-not-allowed" : "cursor-pointer"}`}
                                />
                              </div>
                            </div>
                          </label>
                        </div>
                      );
                    }

                    // Add emergency contact column handling
                    if (column.type === "emergency") {
                      // Only show emergency contact data if volunteer was under 18 at registration
                      if (!shouldShowEmergencyContact(rowData)) {
                        return "-";
                      }

                      // Render based on the specific emergency contact field
                      if (column.key === "emergency_contact_name") {
                        return rowData?.user?.emergency_contact_name || "-";
                      }
                      if (column.key === "emergency_contact_phone") {
                        const phone = rowData?.user?.emergency_contact_phone || "";
                        return phone ? phone : "-";
                      }
                      if (column.key === "emergency_contact_civil_id") {
                        return rowData?.user?.emergency_contact_civil_id || "-";
                      }
                      if (column.key === "emergency_contact_relationship") {
                        const relationship = rowData?.user?.emergency_contact_relationship_display;
                        if (!relationship) return "-";
                        return selectedLanguage === "ar" ? relationship.value_ar : relationship.value_en;
                      }
                      return "-";
                    }

                    if (column.type === "actions") {
                      // Extract user ID for deletion
                      // We need to get the correct ID from the data structure based on your API requirements
                      const userId = Number(rowData.user?.id || rowData.user_id);
                      // Check if volunteer's actual participation has started
                      const participationStarted = hasVolunteerParticipationStarted(rowData);
                      return (
                        <div
                          className={`flex ${selectedLanguage === "ar"
                            ? "mr-[10px] mobilescreen:mr-[5px]"
                            : "ml-[18px] mobilescreen:ml-[14px]"
                            }`}
                        >
                          <button
                            onClick={() => {
                              if (!participationStarted) {
                                openDeleteModal(userId, rowData.full_name);
                              }
                            }}
                            className={`text-primary-5 ${participationStarted ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
                            title={t("COMMON.DELETE", "Delete")}
                            disabled={participationStarted}
                          >
                            <RiDeleteBin5Fill
                              size={windowWidth <= 767 ? 18 : 24}
                            />
                          </button>
                        </div>
                      );
                    }

                    return rowData[column.key] || "-";
                  }}
                />
              </InfiniteScroll>
            </div>
            {/* Plus icon button to add volunteers */}
            {opportunity_status !== "completed" && (() => {
              // Use dynamic count from API response instead of static state
              const currentRegisteredCount = registrations?.meta?.pagination?.total || allRegistrations.length || 0;
              const isParticipantsFull = participants_needed &&
                Number(currentRegisteredCount) >= Number(participants_needed);

              return (
                <div className="flex justify-center mt-4">
                  <button
                    className={`p-2 transition-colors ${isParticipantsFull
                      ? 'text-gray-400 cursor-not-allowed'
                      : 'text-primary-5 hover:text-primary-5/80'
                      }`}
                    onClick={isParticipantsFull ? undefined : handleAddVolunteerClick}
                    title={t("COMMON.ADD_VOLUNTEER")}
                    disabled={isParticipantsFull}
                  >
                    <FaPlus size={24} />
                  </button>
                </div>
              );
            })()}
          </div>
          <div
            className={`${manual_tracking ? "flex flex-col" : "flex justify-center"
              } mx-auto py-12 mobilescreen:py-8 gap-7 items-center`}
          >
            {manual_tracking && (
              <Button
                className="transition focus:outline-none text-center flex justify-center items-center gap-2 opacity-100 focus:ring-2 font-bold text-base 2xl:h-[60px] 2xl:w-[190px] rounded-[30px] 2xl:text-[20px] lg:text-[14px] laptop:w-[180px] lg:w-[150px] lg:h-[40px] laptop:rounded-[30px] laptop:h-[50px] laptopmain:h-[50px] xss:rounded-[20px] bg-white !text-primary-5 !w-[255px] !h-[60px] border border-primary-5"
                onClick={handleMarkAttendanceClick}
                disabled={
                  markingAttendance ||
                  selectedAttendance.length === 0
                }
              >
                {t("COMMON.ATTENDED")}
              </Button>
            )}
            <Button
              variant="primary"
              size="medium"
              className="!w-[255px] !h-[60px]"
              onClick={handleDownload}
              disabled={allRegistrations.length === 0}
            >
              <img src={Downloadsheet} alt="Download" /> {t("COMMON.DOWNLOAD_SHEET")}
            </Button>
          </div>
        </div>
        <div className="border-t border-[#000]/20 pt-12">
          <Sponsors />
        </div>
      </div>
    </>
  );
}

export default VolunteerList;
