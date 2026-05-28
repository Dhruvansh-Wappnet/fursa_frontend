import { useTranslation } from "react-i18next";
import { FiEdit } from "react-icons/fi";
import { RiDeleteBin5Fill } from "react-icons/ri";
import {
  useGetTimeSlotsQuery,
  useGetOpportunityByIdQuery,
  useDeleteTimeSlotMutation,
} from "../../../../services/authService";
import { useMemo, useState, useEffect } from "react";
import { Modal } from "../../../../components/Modal";
import CreateTiming from "./CreateTiming";
import { toast } from "sonner";

// Define a TimeSlot interface for type safety
interface TimeSlot {
  id: number;
  date: string;
  start_time: string;
  end_time: string | null;
  needed: number;
  opportunity: number;
  opportunity_start_date?: string;
  opportunity_end_date?: string;
  opportunity_start_time?: string;
  opportunity_end_time?: string;
}

// Define interface for API response format
interface ApiTimeSlotResponse {
  id: number;
  date: string;
  start_time: string;
  end_time: string | null;
  participants_needed: number;
  opportunity: number;
  opportunity_start_date?: string;
  opportunity_end_date?: string;
  opportunity_start_time?: string;
  opportunity_end_time?: string;
}

// Define OpportunityDetails interface for type safety
// interface OpportunityDetails {
//   id: number;
//   start_date: string;
//   end_date: string;
//   start_time: string;
//   end_time: string;
// }

interface LearnServeFormModalProps {
  opportunityId: string | number;
}

// Helper function to format time
const formatTime = (timeString: string | null): string => {
  if (!timeString) return "N/A";

  // Just return the hours and minutes
  return timeString.slice(0, -3);
};

// Helper function to format date
// const formatDate = (dateString: string): string => {
//   const date = new Date(dateString);
//   return date.toLocaleDateString();
// };

function LearnServeFormModal({ opportunityId }: LearnServeFormModalProps) {
  const { t } = useTranslation();
  const [opentime, setOpentime] = useState(false);
  // State for the time slot being edited
  const [editingTimeSlot, setEditingTimeSlot] = useState<TimeSlot | null>(null);
  // Mutation for deleting time slots
  const [deleteTimeSlot, { isLoading: isDeleting }] =
    useDeleteTimeSlotMutation();

  // Fetch time slots for this opportunity
  const {
    data: timeSlotsData,
    isLoading: timeSlotsLoading,
    refetch,
  } = useGetTimeSlotsQuery(
    { opportunity_id: opportunityId },
    { skip: !opportunityId }
  );

  // Fetch opportunity details directly
  const { data: opportunityData, isLoading: opportunityLoading } =
    useGetOpportunityByIdQuery(
      { id: String(opportunityId) },
      { skip: !opportunityId }
    );

  // Extract opportunity details directly from opportunity data
  const opportunityDetails = opportunityData?.data || {};
  const oppStartDate = opportunityDetails.start_date || "";
  const oppEndDate = opportunityDetails.end_date || "";
  const oppStartTime = opportunityDetails.start_time || "";
  const oppEndTime = opportunityDetails.end_time || "";

  // Debug log to verify opportunity data
  useEffect(() => {
    if (opportunityData) {
    }
  }, [
    opportunityData,
    opportunityId,
    oppStartDate,
    oppEndDate,
    oppStartTime,
    oppEndTime,
  ]);

  // Refetch time slots data whenever the modal is rendered with an opportunityId
  useEffect(() => {
    if (opportunityId) {
      refetch();
    }
  }, [opportunityId, refetch]);

  const handleTimeSlotCreated = () => {
    setOpentime(false);
    setEditingTimeSlot(null); // Clear editing state
    refetch(); // Refresh the time slots list
  };

  // Function to handle edit button click
  const handleEditClick = (slotId: number) => {
    // Find the slot in the timeSlotsData
    const slot = timeSlotsData?.data.find((s: any) => s.id === slotId);
    if (slot) {
      // Cast to API response type
      const apiSlot = slot as unknown as ApiTimeSlotResponse;

      // Map API response to TimeSlot interface
      const timeSlot: TimeSlot = {
        id: apiSlot.id,
        date: apiSlot.date,
        start_time: apiSlot.start_time,
        end_time: apiSlot.end_time || apiSlot.start_time, // Ensure end_time is not null
        needed: apiSlot.participants_needed, // Map participants_needed to needed
        opportunity: apiSlot.opportunity || Number(opportunityId),
        opportunity_start_date: apiSlot.opportunity_start_date,
        opportunity_end_date: apiSlot.opportunity_end_date,
        opportunity_start_time: apiSlot.opportunity_start_time,
        opportunity_end_time: apiSlot.opportunity_end_time,
      };

      setEditingTimeSlot(timeSlot);
      setOpentime(true);
    }
  };

  // Function to handle delete button click
  const handleDeleteClick = async (slotId: number) => {
    if (!opportunityId) return;

    try {
      await deleteTimeSlot({
        id: slotId,
        opportunity_id: Number(opportunityId),
      }).unwrap();

      toast.success(t("COMMON.TOAST.DELETE_TIME_SLOT_SUCCESS"));
      refetch(); // Refresh the time slots list after deletion
    } catch (error) {
      console.error("Error deleting time slot:", error);
      toast.error(t("COMMON.TOAST.DELETE_TIME_SLOT_FAILED"));
    }
  };

  // Organize time slots by date and format them for display
  const groupedTimeSlots = useMemo(() => {
    if (!timeSlotsData?.data) return {};

    const grouped = timeSlotsData.data.reduce((acc: any, slot: any) => {
      const date = new Date(slot.date).toLocaleDateString();
      if (!acc[date]) {
        acc[date] = [];
      }

      // Cast to API response type
      const apiSlot = slot as unknown as ApiTimeSlotResponse;

      acc[date].push({
        id: apiSlot.id,
        time: `${formatTime(apiSlot.start_time)} - ${formatTime(
          apiSlot.end_time
        )}`,
        needed: apiSlot.participants_needed,
        // Store original data for editing
        rawSlot: slot,
      });
      return acc;
    }, {});

    return grouped;
  }, [timeSlotsData]);

  const isLoading = timeSlotsLoading || opportunityLoading || isDeleting;

  if (isLoading && !isDeleting) {
    return <div>{t("COMMON.LOADING")}</div>;
  }

  const noTimeSlots = !timeSlotsData?.data || timeSlotsData.data.length === 0;

  return (
    <>
      <Modal
        open={opentime}
        onClose={() => {
          setOpentime(false);
          setEditingTimeSlot(null); // Clear editing state when modal is closed
        }}
        title={
          editingTimeSlot
            ? t("COMMON.UPDATE_TIMING")
            : t("COMMON.CREATE_TIMING")
        }
        size="md"
      >
        <CreateTiming
          opportunityId={Number(opportunityId)}
          setOpenForm={handleTimeSlotCreated}
          refetch={refetch}
          startDate={oppStartDate}
          endDate={oppEndDate}
          startTime={oppStartTime}
          endTime={oppEndTime}
          editTimeSlot={editingTimeSlot} // Pass the editing time slot if any
        />
      </Modal>

      <div className="bg-white">
        {/* <h2 className="text-2xl font-semibold text-primary-7 mb-4">Timing</h2> */}

        {/* Show message when no time slots are available */}
        {noTimeSlots && (
          <div className="text-center pb-10">
            <p className="text-gray-500">{t("COMMON.NO_TIME_SLOTS")}</p>
          </div>
        )}

        {Object.entries(groupedTimeSlots).map(([date, slots], dateIndex) => (
          <div key={date} className={`mb-6 ${dateIndex > 0 ? "pt-16" : ""}`}>
            <div className="mb-2">
              {/* <span className="text-lg font-medium text-gray-600">Date</span> */}
              {/* <span className="ml-4 text-lg font-semibold text-primary-7"></span> */}
            </div>
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 w-1/4 text-gray-600">
                    {t("COMMON.DATE")}
                  </th>
                  <th className="text-left py-3 px-4 w-1/4 text-gray-600">
                    {date}
                  </th>
                  <th className="text-center py-3 px-4 w-1/4 text-gray-600">
                    {t("COMMON.NEEDED")}
                  </th>
                  <th className="text-center py-3 px-4 w-1/4 text-gray-600">
                    {t("COMMON.ACTION")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {(slots as any[]).map((slot, index) => (
                  <tr key={slot.id} className="border-b border-gray-200">
                    <td className="py-3 px-4 text-gray-600">{index + 1}-</td>
                    <td className="py-3 px-4">{slot.time}</td>
                    <td className="py-3 px-4 text-center">
                      <span className="w-[59px] bg-[#29246D08]/5 text-primary-4 bg-primary-5/10 border border-primary-5/10 rounded-xl px-3 py-1 inline-block">
                        {slot.needed}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center gap-4">
                        <button
                          className="text-primary-5 cursor-pointer"
                          onClick={() => handleEditClick(slot.id)}
                          disabled={isDeleting}
                        >
                          <FiEdit size={20} />
                        </button>
                        <button
                          className="text-primary-5 cursor-pointer"
                          onClick={() => handleDeleteClick(slot.id)}
                          disabled={isDeleting}
                        >
                          <RiDeleteBin5Fill size={20} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}

        <button
          className="mt-4 w-full bg-primary-7 text-white py-2 rounded-lg font-semibold"
          onClick={() => setOpentime(true)}
          disabled={isDeleting}
        >
          Set Timings
        </button>
      </div>
    </>
  );
}

export default LearnServeFormModal;
