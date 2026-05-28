"use client";

import { useState, useEffect } from "react";
import { cn } from "../../lib/utils";
import { useLanguage } from "../../context/LanguageContext";

interface CheckboxProps {
  id: string;
  label: string | React.ReactNode;
  checked?: boolean;
  onChange?: (checked: boolean) => void;
  className?: string;
}

export default function CheckBox({
  id,
  label,
  checked = false,
  onChange,
  className = "",
}: CheckboxProps) {
  const [isChecked, setIsChecked] = useState(checked);

  useEffect(() => {
    setIsChecked(checked);
  }, [checked]);

  const handleChange = () => {
    const newChecked = !isChecked;
    setIsChecked(newChecked);
    if (onChange) {
      onChange(newChecked);
    }
  };
  const { selectedLanguage } = useLanguage();
  const isRtl = selectedLanguage === "ar";

  return (
    <div
      className={`flex items-start gap-3 ${className}`}
      onClick={handleChange}
    >
      {/* Checkbox UI */}
      <div>
        {" "}
        <div
          className={`h-5 w-5 relative 2xl:top-[5px] laptopmain:top-[5px] lg:top-[5px] laptopitm:top-[5px] top-0 flex items-center justify-center border rounded cursor-pointer
          ${isChecked ? "bg-primary-5 border-primary-5" : "border-gray-300"}
        `}
        >
          {/* White Checkmark (✔) */}
          {isChecked && (
            <svg
              className="w-4 h-4 text-white font-bold"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M5 13l4 4L19 7"
              />
            </svg>
          )}
        </div>
      </div>

      {/* Checkbox Label */}
      <label
        htmlFor={id}
        className={cn(
          " text-primary-5",
          isRtl
            ? "  text-primary-5"
            : " text-primary-5 lg:text-lg md:text-sm xs:text-sm"
        )}
      >
        {label}
      </label>
    </div>
  );
}
