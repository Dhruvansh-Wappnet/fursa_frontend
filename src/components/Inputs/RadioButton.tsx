"use client";

import { useField } from "formik";
import { useLanguage } from "../../context/LanguageContext";
import { cn } from "../../helpers/HelperFunctions";

interface RadioButtonProps {
  name: string;
  label: string;
  value?: string; // Optional for toggle mode
  className?: string;
  isToggle?: boolean; // New prop to enable boolean toggle mode
}

export default function RadioButton({
  name,
  label,
  value,
  className = "",
  isToggle = false,
}: RadioButtonProps) {
  const [field, meta, helpers] = useField(name);
  const { selectedLanguage } = useLanguage();
  const isRtl = selectedLanguage === "ar";

  const isChecked = isToggle ? field.value === true : field.value === value;

  const handleChange = () => {
    if (isToggle) {
      helpers.setValue(!isChecked); // Toggle boolean value
    } else {
      helpers.setValue(value); // Set string value
    }
  };

  return (
    <label className={cn("flex items-center cursor-pointer", className)}>
      <div className="relative">
        <input
          type={isToggle ? "checkbox" : "radio"} // Use checkbox for toggle mode
          className="sr-only"
          checked={isChecked}
          onChange={handleChange}
          name={name}
          value={isToggle ? undefined : value} // Omit value for toggle mode
        />
        <div
          className={cn(
            "w-[24px] h-[24px] border rounded-full flex mx-auto justify-center  items-center",
            isChecked ? "border-[#29246D]" : "border-gray-300"
          )}
        >
          {isChecked && (
            <div className="h-[16px] w-[16px] bg-[#29246D] rounded-full"></div>
          )}
        </div>
      </div>
      <span
        className={cn(
          "ml-2 text-primary-5",
          isRtl ? "mr-2 ml-0 text-primary-5" : "ml-2 text-primary-5"
        )}
      >
        {label}
      </span>
      {meta.touched && meta.error && (
        <div className="text-red-500 text-sm mt-1">{meta.error}</div>
      )}
    </label>
  );
}
