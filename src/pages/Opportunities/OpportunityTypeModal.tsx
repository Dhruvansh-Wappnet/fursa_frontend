import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Modal } from "../../components/Modal";
import { Button } from "../../components/Inputs/Button";
import volunteer from "../../assets/opportunities/Volunteer.svg";
import learnserve from "../../assets/opportunities/learnserve.svg";

interface OpportunityTypeModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (type: "volunteer" | "learn-serve") => void;
}

export default function OpportunityTypeModal({
  open,
  onClose,
  onSelect,
}: OpportunityTypeModalProps) {
  const { t } = useTranslation();
  const [selected, setSelected] = useState<"volunteer" | "learn-serve" | null>(
    null
  );

  // Handle card selection without closing modal
  const handleSelect = (type: "volunteer" | "learn-serve") => {
    setSelected(type);
  };

  // Handle "Create" button click to close modal
  const handleCreate = () => {
    if (selected) {
      onSelect(selected);
      onClose(); // Close modal only on "Create"
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t("COMMON.OPPORTUNITIES")}
      size="sm"
      showCloseButton={true}
    >
      <div className="flex flex-col items-center filtermodal">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full mb-12">
          {/* Volunteer Card */}
          <div
            onClick={() => handleSelect("volunteer")}
            className={`rounded-2xl p-6 flex flex-col items-center justify-center cursor-pointer transition-colors h-[200px] ${
              selected === "volunteer"
                ? "bg-[#29246d]"
                : "bg-primary-5/10 hover:bg-gray-100"
            }`}
          >
            <img
              src={volunteer}
              className={`transition-all ${
                selected === "volunteer" ? "filter invert brightness-0" : ""
              }`}
            />
            <h3
              className={`font-semibold text-center pt-6 text-[22px] transition-colors ${
                selected === "volunteer" ? "text-white" : "text-[#29246d]"
              }`}
            >
              {t("COMMON.VOLUNTEER")}
            </h3>
          </div>

          {/* Learn and Serve Card */}
          <div
            onClick={() => handleSelect("learn-serve")}
            className={`rounded-2xl p-6 flex flex-col items-center justify-center cursor-pointer transition-colors h-[200px] ${
              selected === "learn-serve"
                ? "bg-[#29246d]"
                : "bg-primary-5/10 hover:bg-gray-100"
            }`}
          >
            <img
              src={learnserve}
              className={`transition-all ${
                selected === "learn-serve" ? "filter invert brightness-0" : ""
              }`}
            />
            <h3
              className={`font-semibold text-center pt-6 text-[22px] transition-colors ${
                selected === "learn-serve" ? "text-white" : "text-[#29246d]"
              }`}
            >
              {t("COMMON.LEARN_SHARE")}
            </h3>
          </div>
        </div>

        {/* Create Button */}
        <Button
          onClick={handleCreate}
          className="xss:w-full"
          size="medium"
          variant="primary"
        >
          <span>{t("COMMON.CREATE")}</span>
        </Button>
      </div>
    </Modal>
  );
}
