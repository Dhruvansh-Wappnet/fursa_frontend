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
  enforceStartDate?: Date;
}

interface FormValues {
  [key: string]: string;
}

const DatePickerInput = forwardRef<HTMLInputElement, DatePickerProps>(
  ({
    name,
    label,
    minDate,
    maxDate,
    rmdpClassname = "",
    disabled = false,
    showDueDate = false,
    enforceStartDate,
    ...props
  }) => {
    const { setFieldValue, values, validateField } =
      useFormikContext<FormValues>();
    const [field, meta, helpers] = useField(name);
    const [isFocused, setIsFocused] = useState(false);
    const [effectiveMinDate, setEffectiveMinDate] = useState<Date | undefined>(
      minDate
    );
    const [displayValue, setDisplayValue] = useState<string>("");
    const datePickerRef = useRef<{
      openCalendar: () => void;
      closeCalendar: () => void;
    }>(null);
    const { selectedLanguage } = useLanguage();
    const isRtl = selectedLanguage === "ar";

    // Update effectiveMinDate when values[name] changes
    useEffect(() => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (values[name]) {
        const existingDate = parseISO(values[name]);
        existingDate.setHours(0, 0, 0, 0);
        // If the existing date is before today, allow only that date (for display)
        if (existingDate < today) {
          setEffectiveMinDate(existingDate);
        } else {
          setEffectiveMinDate(today);
        }
      } else {
        setEffectiveMinDate(today);
      }
    }, [values[name]]);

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
          if (isNaN(date.getTime())) {
            setDisplayValue("");
          } else {
            setDisplayValue(format(date, "dd-MM-yyyy"));
          }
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
      setTimeout(() => {
        validateField(name);
      }, 0);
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
        setDisplayValue("");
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
        setDisplayValue(format(parsedDate, "dd-MM-yyyy"));
        helpers.setTouched(true); // Mark as touched after value change
        setTimeout(() => {
          validateField(name); // Trigger validation after updating value
        }, 0);
      }

      if (!manualInput) {
        datePickerRef.current?.closeCalendar();
        handleBlur();
      }
    };

    // Helper for disabling days
    const mapDays = ({ date }: { date: DateObject }) => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      let selectedDate: Date | null = null;
      if (values[name]) {
        try {
          selectedDate = parseISO(values[name]);
          selectedDate.setHours(0, 0, 0, 0);
        } catch {}
      }
      const thisDate = date.toDate();
      thisDate.setHours(0, 0, 0, 0);

      // If enforceStartDate is provided, use it instead of today for minimum date
      const effectiveStartDate = enforceStartDate || today;
      effectiveStartDate.setHours(0, 0, 0, 0);

      // If selected date is in the past
      if (selectedDate && selectedDate < effectiveStartDate) {
        // Only enable the selected date in the past, disable all other past dates
        if (
          thisDate < effectiveStartDate &&
          thisDate.getTime() !== selectedDate.getTime()
        ) {
          return { disabled: true };
        }
      } else {
        // If enforceStartDate is provided, disable dates before it
        if (enforceStartDate && thisDate < effectiveStartDate) {
          return { disabled: true };
        }
        // Otherwise, use standard today validation
        else if (!enforceStartDate && thisDate < today) {
          return { disabled: true };
        }
      }
      return {};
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
                isFocused || displayValue
                  ? "text-[10px] top-[5px] bg-white px-1 text-primary-5/70"
                  : "lg:text-base md:text-sm text-sm top-3"
              }
            `}
            onClick={handleIconClick}
          >
            {`${label} (`}
            <span className="lg:text-xs md:text-[10px]">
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
            value={values[name] ? parseISO(values[name]) : null}
            format="DD-MM-YYYY"
            onChange={(date: Date | DateObject | DateObject[] | null) =>
              handleChange(date, true)
            }
            onOpen={handleFocus}
            onClose={handleBlur}
            minDate={effectiveMinDate}
            maxDate={maxDate}
            calendarPosition="bottom-center"
            disabled={disabled}
            containerClassName="w-full !h-full"
            inputClass={cn(
              "w-full p-3 pl-[19px] border rounded-2xl h-[48px] bg-[#29246D]/[0.03] text-primary-5 focus:outline-none",
              isRtl ? "text-right pr-3" : "text-left pl-[19px] ",
              meta.touched && meta.error
                ? "border-red-500"
                : "border-[#29246D1A]/10",
              isFocused || displayValue ? "pt-6" : "pt-3",
              rmdpClassname
            )}
            ref={datePickerRef}
            onOpenPickNewDate={false}
            mapDays={mapDays}
            inputMode="numeric"
            render={(_value, openCalendar) => (
              <input
                type="text"
                value={displayValue}
                onChange={handleInputChange}
                onFocus={handleFocus}
                onBlur={handleBlur}
                onClick={openCalendar}
                disabled={disabled}
                className={cn(
                  "w-full p-3 pl-[19px] border rounded-2xl h-[48px] bg-[#29246D]/[0.03] text-primary-5 focus:outline-none",
                  isRtl ? "text-right pr-3" : "text-left pl-[19px] ",
                  meta.touched && meta.error
                    ? "border-red-500"
                    : "border-[#29246D1A]/10",
                  isFocused || displayValue ? "pt-6" : "pt-3",
                  disabled ? "cursor-not-allowed bg-opacity-70" : "",
                  rmdpClassname
                )}
                placeholder={isFocused || displayValue ? "" : undefined}
              />
            )}
          />

          {/* Custom Calendar Icon */}
          <button
            type="button"
            onClick={disabled ? undefined : handleIconClick}
            className={cn(
              "absolute text-primary-5",
              disabled && "cursor-not-allowed opacity-50"
            )}
            style={{
              left: isRtl ? "10px" : "auto",
              right: isRtl ? "auto" : "10px",
              top: "50%",
              transform: "translateY(-50%)",
            }}
          >
            {showDueDate ? (
              <>
                <img src={duedate} className={disabled ? "opacity-50" : ""} />
                {disabled && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="h-0.5 w-full bg-gray-400 rotate-45 rounded-full"></div>
                  </div>
                )}
              </>
            ) : (
              <img src={dateicon} />
            )}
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

DatePickerInput.displayName = "DatePickerInput";

export default DatePickerInput;
