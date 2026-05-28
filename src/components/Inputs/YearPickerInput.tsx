// src/components/Inputs/YearPickerInput.tsx
import { useState, useRef, forwardRef, useEffect } from "react";
import DatePicker from "react-multi-date-picker";
import { useField, useFormikContext } from "formik";
import { FaCalendarAlt } from "react-icons/fa";
import { DateObject } from "react-multi-date-picker";
import { useLanguage } from "../../context/LanguageContext";
import { cn } from "../../helpers/HelperFunctions";

interface YearPickerProps {
  name: string;
  label?: string;
  minDate?: Date;
  maxDate?: Date;
  rmdpClassname?: string;
  disabled?: boolean;
}

interface FormValues {
  [key: string]: string;
}

const YearPickerInput = forwardRef<HTMLInputElement, YearPickerProps>(
  ({
    name,
    label,
    minDate,
    maxDate,
    rmdpClassname = "",
    disabled = false,
    ...props
  }) => {
    const { setFieldValue, values, validateField } = useFormikContext<FormValues>();
    const [field, meta, helpers] = useField(name);
    const [isFocused, setIsFocused] = useState(false);
    const [displayValue, setDisplayValue] = useState<string>("");
    const datePickerRef = useRef<{
      openCalendar: () => void;
      closeCalendar: () => void;
    }>(null);
    const { selectedLanguage } = useLanguage();
    const isRtl = selectedLanguage === "ar";

    // Sync display value with the actual value
    useEffect(() => {
      if (values[name]) {
        setDisplayValue(values[name]);
      } else {
        setDisplayValue("");
      }
    }, [values[name]]);

    // Format year input
    const formatYearInput = (input: string): string => {
      // Remove all non-digit characters
      return input.replace(/\D/g, "").slice(0, 4);
    };

    // Handle manual input
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const input = e.target.value;
      const formattedInput = formatYearInput(input);
      setDisplayValue(formattedInput);
      
      // Update field value without triggering validation
      setFieldValue(name, formattedInput, false);
      
      // Only mark as touched when we have a complete 4-digit year
      if (formattedInput.length === 4) {
        setTimeout(() => {
          helpers.setTouched(true);
        }, 100);
      }
    };

    const handleFocus = () => {
      setIsFocused(true);
    };

    const handleBlur = () => {
      setIsFocused(false);
      helpers.setTouched(true);
      
      // Validate on blur if we have a value
      if (displayValue) {
        setTimeout(() => {
          validateField(name);
        }, 100);
      }
    };

    const handleIconClick = (): void => {
      datePickerRef.current?.openCalendar();
      helpers.setTouched(true);
    };

    const handleChange = (
      date: Date | DateObject | DateObject[] | null,
      manualInput?: boolean
    ): void => {
      if (date === null) {
        setFieldValue(name, "");
        return;
      }

      const singleDate = Array.isArray(date) ? date[0] : date;

      if (singleDate) {
        const parsedDate =
          singleDate instanceof Date ? singleDate : singleDate.toDate();
        const year = parsedDate.getFullYear().toString(); // Extract only the year
        setFieldValue(name, year); // Set only the year as a string
      } else {
        setFieldValue(name, "");
      }

      if (!manualInput) {
        datePickerRef.current?.closeCalendar();
        handleBlur();
      }

      helpers.setTouched(true);
    };

    return (
      <div
        className={cn("relative w-full mb-4", rmdpClassname)}
        dir={isRtl ? "rtl" : "ltr"}
      >
        {/* Floating Label */}
        {label && (
          <label
            htmlFor={name}
            className={`absolute transition-all duration-200 text-primary-5
              ${isRtl ? "right-[9px]" : "left-[15px]"}
              ${
                isFocused || field.value
                  ? "text-[10px] top-[5px] bg-white px-1"
                  : "text-base top-3"
              }
            `}
            onClick={handleIconClick}
          >
            {label} {/* Year-only, no date format hint */}
          </label>
        )}

        <div
          className={`relative flex items-center ${
            isRtl ? "flex-row-reverse" : ""
          }`}
        >
          {/* Year Picker Input */}
          <DatePicker
            {...field}
            {...props}
            id={name}
            value={
              values[name]
                ? new DateObject({
                    year: parseInt(values[name]),
                    month: 1,
                    day: 1,
                  })
                : ""
            }
            format="YYYY" // Display only year
            onlyYearPicker // Restrict to year selection
            onChange={(date: Date | DateObject | DateObject[] | null) =>
              handleChange(date, true)
            }
            onOpen={handleFocus}
            onClose={handleBlur}
            minDate={minDate}
            maxDate={maxDate}
            calendarPosition="bottom-center"
            disabled={disabled}
            containerClassName="w-full !h-full"
            inputClass={cn(
              "w-full p-3 pl-[19px] border rounded-2xl h-[48px] bg-[#29246D]/[0.03] text-primary-5 focus:outline-none",
              isRtl ? "text-right pr-3" : "text-left pl-[19px]",
              meta.touched && meta.error
                ? "border-red-500"
                : "border-[#29246D1A]/10",
              isFocused || field.value ? "pt-6" : "pt-3", // Dynamic padding-top
              rmdpClassname
            )}
            ref={datePickerRef}
            inputMode="numeric"
            render={(_value, _openCalendar) => (
              <input
                type="text"
                value={displayValue}
                onChange={handleInputChange}
                onFocus={handleFocus}
                onBlur={handleBlur}
                onClick={() => {
                  handleFocus();
                }}
                disabled={disabled}
                inputMode="numeric"
                maxLength={4}
                className={cn(
                  "w-full p-3 pl-[19px] border rounded-2xl h-[48px] bg-[#29246D]/[0.03] text-primary-5 focus:outline-none",
                  isRtl ? "text-right pr-3" : "text-left pl-[19px]",
                  meta.touched && meta.error
                    ? "border-red-500"
                    : "border-[#29246D1A]/10",
                  isFocused || field.value ? "pt-6" : "pt-3", // Dynamic padding-top
                  rmdpClassname
                )}
              />
            )}
          />

          {/* Custom Calendar Icon */}
          <button
            type="button"
            onClick={handleIconClick}
            className="absolute text-primary-5"
            style={{
              left: isRtl ? "10px" : "auto",
              right: isRtl ? "auto" : "10px",
              top: "50%",
              transform: "translateY(-50%)",
            }}
          >
            <FaCalendarAlt className="w-5 h-5" />
          </button>
        </div>

        {/* Error Message */}
        {meta.touched && meta.error && (
          <div className="text-red-500 text-sm mt-1">{meta.error}</div>
        )}
      </div>
    );
  }
);

YearPickerInput.displayName = "YearPickerInput";

export default YearPickerInput;
