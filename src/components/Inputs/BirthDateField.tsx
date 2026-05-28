import { useState, useRef, forwardRef, useEffect } from "react";
import DatePicker from "react-multi-date-picker";
import { format, parseISO } from "date-fns";
import { useField, useFormikContext } from "formik";
import { DateObject } from "react-multi-date-picker";
import i18n from "../../utils/i18n";
import { useLanguage } from "../../context/LanguageContext";
import { cn } from "../../helpers/HelperFunctions";
import dateicon from "../../assets/homepage/dateicon.svg";
import duedate from "../../assets/homepage/duedate.svg";
interface DatePickerProps {
  name: string;
  label?: string;
  minDate?: Date;
  maxDate?: Date;
  rmdpClassname?: string;
  disabled?: boolean;
  showDueDate?: boolean;
}

interface FormValues {
  [key: string]: string;
}

const BirthDateField = forwardRef<HTMLInputElement, DatePickerProps>(
  ({
    name,
    label,
    minDate,
    maxDate,
    rmdpClassname = "",
    disabled = false,
    showDueDate = false,
    ...props
  }) => {
    const { setFieldValue, values, validateField } =
      useFormikContext<FormValues>();
    const [field, meta, helpers] = useField(name);
    const [isFocused, setIsFocused] = useState(false);
    const [displayValue, setDisplayValue] = useState<string>("");
    const datePickerRef = useRef<{
      openCalendar: () => void;
      closeCalendar: () => void;
    }>(null);
    const { selectedLanguage } = useLanguage();
    const isRtl = selectedLanguage === "ar";

    // Format date as user types (DD-MM-YYYY)
    const formatDateInput = (input: string): string => {
      // Remove all non-digit characters
      const digitsOnly = input.replace(/\D/g, "");

      // Don't proceed if there are no digits
      if (!digitsOnly) return "";

      // Format based on the number of digits entered
      if (digitsOnly.length <= 2) {
        // Just day (1-31)
        return digitsOnly;
      } else if (digitsOnly.length <= 4) {
        // Day and month
        return `${digitsOnly.slice(0, 2)}-${digitsOnly.slice(2)}`;
      } else {
        // Day, month and year
        return `${digitsOnly.slice(0, 2)}-${digitsOnly.slice(
          2,
          4
        )}-${digitsOnly.slice(4, 8)}`;
      }
    };

    // Handle manual input
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const input = e.target.value;
      const formattedInput = formatDateInput(input);
      setDisplayValue(formattedInput);

      // If we have a complete date (DD-MM-YYYY)
      if (/^\d{2}-\d{2}-\d{4}$/.test(formattedInput)) {
        try {
          const [day, month, year] = formattedInput.split("-").map(Number);
          // Validate the date (this will throw an error for invalid dates)
          const date = new Date(year, month - 1, day);
          if (
            date.getDate() === day &&
            date.getMonth() === month - 1 &&
            date.getFullYear() === year
          ) {
            // It's a valid date, convert it to the format required by the component
            const formattedDate =
              name === "dob" ? format(date, "yyyy-MM-dd") : date.toISOString();
            setFieldValue(name, formattedDate);
            helpers.setTouched(true);
            setTimeout(() => {
              validateField(name);
            }, 0);
          }
        } catch (e) {
          // Invalid date, just keep the display value
        }
      }
    };

    // Sync display value with the actual value
    useEffect(() => {
      if (values[name]) {
        try {
          const date = parseISO(values[name]);
          setDisplayValue(format(date, "dd-MM-yyyy"));
        } catch (e) {
          setDisplayValue("");
        }
      } else {
        setDisplayValue("");
      }
    }, [values[name]]);

    const handleFocus = () => {
      setIsFocused(true);
    };

    const handleBlur = () => {
      setIsFocused(false);
      helpers.setTouched(true); // Mark as touched on blur
    };

    const handleIconClick = (): void => {
      datePickerRef.current?.openCalendar();
    };

    const handleChange = (
      date: Date | DateObject | DateObject[] | null,
      manualInput?: boolean
    ): void => {
      if (date === null) {
        setFieldValue(name, "");
        helpers.setTouched(true);
        validateField(name); // Trigger validation after clearing
        return;
      }

      const singleDate = Array.isArray(date) ? date[0] : date;

      if (singleDate) {
        const parsedDate =
          singleDate instanceof Date ? singleDate : singleDate.toDate();
        const formattedDate =
          name === "dob"
            ? format(parsedDate, "yyyy-MM-dd")
            : parsedDate.toISOString();
        setFieldValue(name, formattedDate);
        helpers.setTouched(true); // Mark as touched after value change
        // Wait for state to update before validating
        setTimeout(() => {
          validateField(name); // Trigger validation after updating value
        }, 0);
      }

      if (!manualInput) {
        datePickerRef.current?.closeCalendar();
        handleBlur();
      }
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
        isFocused || displayValue // <-- CHANGED from field.value to displayValue
          ? "text-[10px] top-[5px] bg-white px-1 text-primary-5/70"
          : "lg:text-base md:text-sm text-sm top-3"
      }
    `}
            onClick={handleIconClick}
          >
            {`${label} (`}
            <span className="lg:text-xs  md:text-[10px] ">
              {i18n.t("COMMON.DATE_FORMAT")}
            </span>
            {`)`}
          </label>
        )}

        <div
          className={`relative flex items-center ${
            isRtl ? "flex-row-reverse" : ""
          }`}
        >
          {/* Date Picker Input */}
          <DatePicker
            {...field}
            {...props}
            id={name}
            value={values[name] ? parseISO(values[name]) : ""}
            format="DD-MM-YYYY"
            onChange={(date: Date | DateObject | DateObject[] | null) =>
              handleChange(date, true)
            }
            onOpen={handleFocus}
            onClose={handleBlur}
            minDate={minDate}
            maxDate={maxDate}
            portal
            zIndex={9999}
            calendarPosition="bottom-center"
            disabled={disabled}
            containerClassName="w-full !h-full"
            inputClass={cn(
              "w-full p-3 pl-[19px] border rounded-2xl h-[48px] bg-[#29246D]/[0.03] text-primary-5 focus:outline-none",
              isRtl ? "text-right pr-3" : "text-left pl-[19px] ",
              meta.touched && meta.error
                ? "border-red-500"
                : "border-[#29246D1A]/10",
              isFocused || field.value ? "pt-6" : "pt-3", // Dynamic padding-top
              rmdpClassname
            )}
            ref={datePickerRef}
            onOpenPickNewDate={false}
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
                className={cn(
                  "w-full p-3 pl-[19px] border rounded-2xl h-[48px] bg-[#29246D]/[0.03] text-primary-5 focus:outline-none",
                  isRtl ? "text-right pr-3" : "text-left pl-[19px] ",
                  meta.touched && meta.error
                    ? "border-red-500"
                    : "border-[#29246D1A]/10",
                  isFocused || displayValue ? "pt-6" : "pt-3", // Dynamic padding-top
                  rmdpClassname
                )}
                placeholder={isFocused || displayValue ? "" : undefined} // <-- ADD THIS LINE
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
            {showDueDate ? <img src={duedate} /> : <img src={dateicon} />}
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

BirthDateField.displayName = "BirthDateField";

export default BirthDateField;
