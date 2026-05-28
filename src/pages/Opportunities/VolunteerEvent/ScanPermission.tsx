import { useState, useEffect } from "react";
import { Modal } from "../../../components/Modal";
import { Button } from "../../../components/Inputs/Button";
import Searchbar from "../../../components/Inputs/Searchbar";
import { useTranslation } from "react-i18next";
import Table from "../../../components/Table";
import Downloadsheet from "../../../assets/voluneteerevent/downloadsheet.svg";
import Sponsors from "../../Homepage/Sponsors";
import {
  useGetScanPermissionsListQuery,
  useDownloadScanPermissionsMutation,
  useGetAllVolunteersQuery,
  useBulkUpdateScanPermissionsMutation,
} from "../../../services/authService";
import { useLocation, useNavigate } from "react-router-dom";
import { FaPlus } from "react-icons/fa6";
import { useLanguage } from "../../../context/LanguageContext";
import { toast } from "sonner";
import Loader from "../../../components/UI/Loader";
import { RiDeleteBin5Fill } from "react-icons/ri";
import dummyimg from "../../../assets/profile/female_profile.svg";
import dummyimg2 from "../../../assets/profile/org_profile.svg";
import dummyimg4 from "../../../assets/profile/male_profile.svg";
import searchicn from "../../../assets/profile/searchicn.svg";
import { getDefaultProfileImage } from "../../../helpers/HelperFunctions";
// Pop-up modal
function ScanPermission() {
  const { selectedLanguage } = useLanguage();
  const { t } = useTranslation();
  const location = useLocation();
  const opportunityId = location.state?.id;
  const navigate = useNavigate();
  const opportunity_status = location.state?.opportunity_status;
  const eventId = location.state?.event_id;
  const [_open, setOpen] = useState(false);
  const [page, _setPage] = useState(1);
  // const [limit] = useState(10);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [searchVolunteerTerm, setSearchVolunteerTerm] = useState<string>("");
  const [showVolunteersModal, setShowVolunteersModal] =
    useState<boolean>(false);
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState<string>("");
  const [selectedVolunteers, setSelectedVolunteers] = useState<number[]>([]);
  const [registeringVolunteers, setRegisteringVolunteers] =
    useState<boolean>(false);
  const [volunteerPage, setVolunteerPage] = useState<number>(1);
  const [allVolunteers, setAllVolunteers] = useState<any[]>([]);
  const [downloadScanPermissions] = useDownloadScanPermissionsMutation();
  const [bulkUpdateScanPermissions] = useBulkUpdateScanPermissionsMutation();
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingVolunteerId, setDeletingVolunteerId] = useState<number | null>(
    null
  );
  const [_, setDeletingVolunteerName] = useState<string>("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);

  // Validate that we have either opportunityId or eventId, but not both
  useEffect(() => {
    if (opportunityId && eventId) {
      console.warn(
        "Both opportunityId and eventId are provided. Using opportunityId by default."
      );
    } else if (!opportunityId && !eventId) {
      console.error("Neither opportunityId nor eventId is provided.");
    }
  }, [opportunityId, eventId]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 500); // 500ms delay

    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchVolunteerTerm);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchVolunteerTerm]);

  const {
    data: registrations,
    isLoading,
    refetch: refetchRegistrations,
  } = useGetScanPermissionsListQuery(
    {
      opportunity_id: opportunityId,
      event_id: eventId,
      page,
      limit: 10,
      search: debouncedSearch,
    },
    {
      skip: !opportunityId && !eventId,
      refetchOnMountOrArgChange: true,
    }
  );

  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };

    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const columns = [
    { label: t("COMMON.VOLUNTEER.NAME"), key: "full_name", type: "custom" },
    { label: t("COMMON.EMAIL"), key: "email" },
    { label: t("COMMON.CONTACT_NUMBER"), key: "phone_number" },
    { label: t("COMMON.ACTION"), key: "actions", type: "actions" },
  ];

  const handleDownload = async () => {
    if (!opportunityId && !eventId) return;
    try {
      const response = await downloadScanPermissions({
        opportunity_id: opportunityId,
        event_id: eventId,
        search: debouncedSearch,
        download: true,
      }).unwrap();
      if (response?.data?.downloadUrl) {
        const link = document.createElement("a");
        link.href = response.data.downloadUrl;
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

  const handleAddVolunteerClick = () => {
    // First set up the state for a fresh search
    setSearchVolunteerTerm("");
    setDebouncedSearchTerm("");
    setSelectedVolunteers([]);
    setVolunteerPage(1);
    setAllVolunteers([]);

    // Then open the modal
    setShowVolunteersModal(true);

    // Give a small delay to ensure state is updated before refetching
    setTimeout(() => {
      if (opportunityId || eventId) {
        refetchAvailableVolunteers();
      }
    }, 50);
  };

  // Reset page and volunteers when search term changes
  useEffect(() => {
    if (showVolunteersModal) {
      setVolunteerPage(1);
      setAllVolunteers([]);
    }
  }, [debouncedSearchTerm, showVolunteersModal]);

  // Query for available volunteers when showVolunteersModal is true
  const {
    data: availableVolunteers,
    isLoading: loadingVolunteers,
    refetch: refetchAvailableVolunteers,
  } = useGetAllVolunteersQuery(
    {
      page: volunteerPage,
      search: debouncedSearchTerm,
      opportunity_id: opportunityId, // Pass the opportunity ID to filter volunteers
      event_id: eventId, // Pass the event ID to filter volunteers
      // limit: 10, // add if you want to control page size
    },
    {
      refetchOnMountOrArgChange: true,
      skip: !showVolunteersModal || (!opportunityId && !eventId), // Only fetch when modal is open and we have either ID
    }
  );

  // Make sure the API is called each time the modal opens
  useEffect(() => {
    if (showVolunteersModal && (opportunityId || eventId)) {
      // This ensures that whenever the modal becomes visible, we fetch fresh data
      refetchAvailableVolunteers();
    }
  }, [showVolunteersModal, opportunityId, eventId, refetchAvailableVolunteers]);

  // Handling data based on pagination
  useEffect(() => {
    if (showVolunteersModal && availableVolunteers?.data) {
      // Log the API response to see structure
      if (volunteerPage === 1) {
        setAllVolunteers(availableVolunteers.data);
      } else {
        setAllVolunteers((prevVolunteers) => {
          const newVolunteers = availableVolunteers.data.filter(
            (volunteer: any) =>
              !prevVolunteers.some((v) => v.id === volunteer.id)
          );
          return [...prevVolunteers, ...newVolunteers];
        });
      }
    }
  }, [availableVolunteers?.data, volunteerPage, showVolunteersModal]);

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
      return newSelection;
    });
  };

  // New improved handler function
  const handleRegisterSelectedVolunteersFixed = async () => {
    if ((!opportunityId && !eventId) || selectedVolunteers.length === 0) return;

    try {
      setRegisteringVolunteers(true);

      // Prepare the payload for scan permissions
      const payload = {
        opportunity_id: opportunityId,
        event_id: eventId,
        user_ids: selectedVolunteers,
        is_allowed: true,
      };

      // Make the API call
      const response = await bulkUpdateScanPermissions(payload).unwrap();
      console.log("Bulk scan permission response:", response);

      toast.success(t("COMMON.PERMISSION_ADDED_SUCCESS"));
      setShowVolunteersModal(false);
      refetchRegistrations();
    } catch (error: any) {
      console.error("Error updating scan permissions:", error);
      if (error?.data?.message_en || error?.data?.message_ar) {
        toast.error(
          error.data[`message_${selectedLanguage}`] ||
            t("COMMON.PERMISSION_ADDED_FAILED")
        );
      } else {
        toast.error(t("COMMON.PERMISSION_ADDED_FAILED"));
      }
    } finally {
      setRegisteringVolunteers(false);
    }
  };

  // Only show data when modal is open
  const displayedVolunteers = showVolunteersModal ? allVolunteers : [];

  // Handler for deleting a volunteer
  const handleDeleteVolunteer = async () => {
    if ((!opportunityId && !eventId) || !deletingVolunteerId) return;

    try {
      setIsDeleting(true);

      // Prepare payload for bulk update scan permissions
      const payload = {
        opportunity_id: opportunityId,
        event_id: eventId,
        user_ids: [deletingVolunteerId],
        is_allowed: false,
      };

      // Make the API call
      await bulkUpdateScanPermissions(payload).unwrap();

      toast.success(t("COMMON.SCAN_PERMISSION_REMOVED"));
      setShowDeleteModal(false);
      refetchRegistrations();
    } catch (error: any) {
      if (error?.data?.message_en || error?.data?.message_ar) {
        toast.error(
          error.data[`message_${selectedLanguage}`] ||
            t("COMMON.SCAN_PERMISSION_FAILED")
        );
      } else {
        toast.error(t("COMMON.SCAN_PERMISSION_FAILED"));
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

  return (
    <>
      {isLoading && <Loader />}
      {/* Modal for Available Volunteers */}
      <Modal
        open={showVolunteersModal}
        onClose={() => setShowVolunteersModal(false)}
        title={t("COMMON.ADD_PERMISSION")}
        size="md"
        footer={
          <div className="flex justify-center w-full gap-5">
            <Button
              variant="primary"
              size="medium"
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
              className="flex-1 outline-none bg-transparent px-2 2xl:text-[25px] lg:text-lg  xss:text-base laptopmain:text-xl  lg:w-auto md:w-[150px] w-[150px] placeholder:text-[#181822]/80"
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
          <div className="max-h-96 overflow-y-auto">
            {loadingVolunteers ? (
              <Loader />
            ) : displayedVolunteers.length === 0 ? (
              <div className="text-center text-gray-500 p-4">
                {t("COMMON.NO_VOLUNTEERS_FOUND")}
              </div>
            ) : (
              <div className="space-y-2">
                {displayedVolunteers.map((volunteer: any) => {
                  // Use user_id if available, otherwise try other possible ID fields
                  // We'll check both formats: volunteer.user.id or volunteer.user_id, etc.
                  // And log exactly which value is being used to debug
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
                      className={`border rounded-md p-3 flex items-center gap-3 ${
                        isSelected ? "bg-primary-5/10 border-primary-5" : ""
                      }`}
                    >
                      <div className="flex-shrink-0">
                        <img
                          src={volunteer.user?.profile_pic || defaultImage}
                          alt={volunteer?.user?.full_name}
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
                            {volunteer?.user?.full_name}
                          </span>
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
            )}
          </div>
        </div>
      </Modal>
      {/* Delete Confirmation Modal */}
      <Modal
        open={showDeleteModal}
        onClose={() => !isDeleting && setShowDeleteModal(false)}
        title={t("COMMON.REMOVE_PERMISSION")}
        size="sm"
        footer={
          <div className="flex justify-center w-full gap-5">
            <Button
              variant="primary"
              size="medium"
              disabled={isDeleting}
              onClick={handleDeleteVolunteer}
            >
              {t("COMMON.CONFIRM")}
            </Button>
            <Button
              variant="secondary"
              size="medium"
              onClick={() => setShowDeleteModal(false)}
              disabled={isDeleting}
            >
              {t("COMMON.CANCEL")}
            </Button>
          </div>
        }
      >
        <div className="pb-10 text-center text-lg">
          <p className="">{t("COMMON.REMOVE_PERMISSION_DESCRIPTION")}</p>
          {/* <p className="font-semibold">{deletingVolunteerName}</p> */}
        </div>
      </Modal>
      <div className="border-t border-[#000]">
        <div className="2xl:w-[75%] laptopmain:w-[83%] laptop:w-[78%] laptopitm:w-[85%] lg:w-[90%] md:w-[85%] w-[90%] 2xl:py-[70px] laptopmain:py-[50px] laptop:py-[40px] lg:py-[40px] mobilescreen:py-[40px] py-[40px] mx-auto relative ">
          <div className="flex justify-between items-center mobilescreen:flex-col mobilescreen:gap-4">
            <h2 className="2xl:text-[40px] lg:text-[32px] md:text-[30px] text-[24px] text-primary-5 font-bold">
              {t("COMMON.SCAN_PERMISSION")}
            </h2>
          </div>
          <div className="mobilescreen:w-[100%] flex justify-center pt-12 pb-12">
            <Searchbar
              onFilterClick={() => setOpen(true)}
              onSearchChange={(value) => setSearchQuery(value)}
              showFilterIcon={false}
            />
          </div>
          <div className="selectfiled voulnteerlist relative">
            <div style={{ maxHeight: "500px", overflowY: "auto" }}>
              <Table
                columns={columns}
                data={registrations?.data ?? []}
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
                      <div className="flex items-center gap-3 pr-5">
                        <img
                          src={rowData?.profile_pic || defaultImage}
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
                  if (column.type === "actions") {
                    // Extract user ID for deletion
                    // We need to get the correct ID from the data structure based on your API requirements
                    const userId = Number(rowData.id || rowData.user_id);
                    return (
                      <div
                        className={`flex ${
                          selectedLanguage === "ar"
                            ? "mr-[10px] mobilescreen:mr-[5px]"
                            : "ml-[18px] mobilescreen:ml-[14px]"
                        }`}
                      >
                        <button
                          onClick={() =>
                            openDeleteModal(userId, rowData.full_name)
                          }
                          className="text-primary-5 cursor-pointer"
                          title={t("COMMON.REMOVE_PERMISSION")}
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
            </div>
            {/* Plus icon button to add volunteers */}
            {opportunity_status !== "completed" && (
              <div className="flex justify-center mt-4">
                <button
                  className="p-2 text-primary-5 hover:text-primary-5/80 transition-colors"
                  onClick={handleAddVolunteerClick}
                  title={t("COMMON.ADD_PERMISSION")}
                >
                  <FaPlus size={24} />
                </button>
              </div>
            )}
          </div>
          <div className="flex justify-center mx-auto py-12 mobilescreen:py-8">
            <Button
              variant="primary"
              size="medium"
              className="!w-[255px] !h-[60px]"
              onClick={handleDownload}
              disabled={registrations?.data.length === 0}
            >
              <img src={Downloadsheet} /> {t("COMMON.DOWNLOAD_SHEET")}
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

export default ScanPermission;
