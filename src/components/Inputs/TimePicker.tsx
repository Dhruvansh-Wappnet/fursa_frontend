import { useState, useRef, forwardRef, useEffect } from "react";
import { useField } from "formik";
import { useLanguage } from "../../context/LanguageContext";
import { cn } from "../../helpers/HelperFunctions";
import clockicn from "../../assets/profile/clockicn.svg";

interface TimePickerProps {
  name: string;
  label?: string;
  className?: string;
  disabled?: boolean;
  autoSetTime?: boolean;
}

const TimePicker = forwardRef<HTMLInputElement, TimePickerProps>(
  ({ name, label, className = "", disabled = false, autoSetTime = false, ...props }) => {
    const [field, meta, helpers] = useField(name);
    const [isFocused, setIsFocused] = useState(false);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [isManualInput, setIsManualInput] = useState(false);
    const [selectedHour, setSelectedHour] = useState(12);
    const [selectedMinute, setSelectedMinute] = useState(0);
    const [selectedPeriod, setSelectedPeriod] = useState<'AM' | 'PM'>('PM');
    const [inputValue, setInputValue] = useState('');

    const { selectedLanguage } = useLanguage();
    const isRtl = selectedLanguage === "ar";
    const dropdownRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const visibleInputRef = useRef<HTMLInputElement>(null);

    // Generate hours (1-12) - create infinite loop by repeating many times
    const baseHours = Array.from({ length: 12 }, (_, i) => i + 1);
    const hours = Array.from({ length: 50 }, () => baseHours).flat(); // 50 repetitions

    // Generate minutes (00, 15, 30, 45) - create infinite loop by repeating many times
    const baseMinutes = Array.from({ length: 60 }, (_, i) => i);
    const minutes = Array.from({ length: 50 }, () => baseMinutes).flat(); // 50 repetitions

    // Refs for scrolling to selected items
    const hoursScrollRef = useRef<HTMLDivElement>(null);
    const minutesScrollRef = useRef<HTMLDivElement>(null);
    const periodScrollRef = useRef<HTMLDivElement>(null);

    // State to track if we're programmatically scrolling
    const [isScrolling, setIsScrolling] = useState(false);

    // Track if the manual input mode was explicitly triggered by a click on this component
    const [wasExplicitlyFocused, setWasExplicitlyFocused] = useState(false);

    // Parse existing time value on component mount
    useEffect(() => {
      if (field.value && !isManualInput) {
        const time = parseTimeString(field.value);
        if (time) {
          setSelectedHour(time.hour);
          setSelectedMinute(time.minute);
          setSelectedPeriod(time.period);
          // Only update inputValue if we're not in manual input mode
          const formattedTime = formatTimeForInput(time.hour, time.minute);
          setInputValue(formattedTime);
        }
      }
    }, [field.value, isManualInput]);

    // Parse time string to components
    const parseTimeString = (timeString: string) => {
      if (!timeString) return null;

      try {
        const [hours, minutes] = timeString.split(':').map(Number);
        const period = hours >= 12 ? 'PM' : 'AM';
        const hour12 = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours;

        return {
          hour: hour12,
          minute: minutes,
          period: period as 'AM' | 'PM'
        };
      } catch (error) {
        return null;
      }
    };

    // For manual input - ALWAYS pad minutes with zeros
    const formatTimeForInput = (hour: number, minute: number): string => {
      const formattedHour = hour.toString().padStart(2, '0');
      // Always pad minutes with zeros for consistency
      const formattedMinute = minute.toString().padStart(2, '0');
      return `${formattedHour}:${formattedMinute}`;
    };

    // For dropdown display - always pad with zeros
    const formatTimeForDisplay = (hour: number, minute: number): string => {
      const formattedHour = hour.toString().padStart(2, '0');
      const formattedMinute = minute.toString().padStart(2, '0');
      return `${formattedHour}:${formattedMinute}`;
    };


    // Convert 12-hour to 24-hour format for Formik
    const convertTo24Hour = (hour: number, minute: number, period: 'AM' | 'PM'): string => {
      let hour24 = hour;
      if (period === 'AM' && hour === 12) {
        hour24 = 0;
      } else if (period === 'PM' && hour !== 12) {
        hour24 = hour + 12;
      }
      return `${hour24.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
    };

    // Handle time selection from dropdown
    const handleTimeChange = (hour: number, minute: number, period: 'AM' | 'PM') => {
      // Normalize hour to 1-12 range for infinite scroll
      const normalizedHour = ((hour - 1) % 12) + 1;
      // Normalize minute to base values for infinite scroll
      const normalizedMinute = minute % 60;

      setSelectedHour(normalizedHour);
      setSelectedMinute(normalizedMinute);
      setSelectedPeriod(period);

      // For dropdown selection, always use padded minutes for better visual consistency
      const formattedTime = formatTimeForDisplay(normalizedHour, normalizedMinute);
      setInputValue(formattedTime);

      // Convert to 24-hour format and update Formik
      const time24 = convertTo24Hour(normalizedHour, normalizedMinute, period);
      helpers.setValue(time24);
    };

    // Handle dropdown toggle - only used for clock icon click
    const handleDropdownToggle = (e: React.MouseEvent) => {
      e.stopPropagation(); // Prevent the event from bubbling up
      if (disabled) return;

      setIsManualInput(false); // Disable manual input mode
      setWasExplicitlyFocused(true); // Mark as explicitly focused

      if (autoSetTime && !field.value) {
        // Auto-set to 12:00 PM
        handleTimeChange(12, 0, 'PM');
      }

      setIsDropdownOpen(!isDropdownOpen);
      setIsFocused(true);
    };

    // Enable manual input mode when clicking the input area
    const handleInputAreaClick = (e: React.MouseEvent) => {
      e.stopPropagation(); // Prevent the event from bubbling up
      if (disabled) return;

      setIsDropdownOpen(false); // Close dropdown if open
      setIsManualInput(true); // Enable manual input mode
      setIsFocused(true);
      setWasExplicitlyFocused(true); // Mark as explicitly focused

      // Set default time to 12:00 PM if autoSetTime is enabled and no value exists
      if (autoSetTime && !field.value) {
        // Auto-set to 12:00 PM
        handleTimeChange(12, 0, 'PM');
      }

      // Focus the visible input field
      if (visibleInputRef.current) {
        visibleInputRef.current.focus();
      }
    };

    // Handle manual input with automatic colon insertion and preserving exactly what is typed
    const handleManualInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;

      // Allow digits and colon
      if (!/^[\d:]*$/.test(value)) {
        return;
      }

      // If user manually types a colon, preserve it exactly as typed
      if (value.includes(':')) {
        const parts = value.split(':');
        if (parts.length === 2) {
          const hours = parts[0].slice(0, 2);  // Limit hours to 2 digits
          const minutes = parts[1].slice(0, 2); // Limit minutes to 2 digits

          // PRESERVE EXACTLY WHAT USER TYPED - don't parse and reformat
          setInputValue(`${hours}:${minutes}`);

          // Process the time for internal state only if valid
          if (hours && minutes) {
            const hour = parseInt(hours, 10);
            const minute = parseInt(minutes, 10);

            if (!isNaN(hour) && !isNaN(minute) &&
              hour >= 0 && hour <= 23 &&
              minute >= 0 && minute <= 59) {

              // Convert to 12-hour format for internal state
              const period: 'AM' | 'PM' = hour >= 12 ? 'PM' : 'AM';
              const hour12 = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;

              setSelectedHour(hour12);
              setSelectedMinute(minute);
              setSelectedPeriod(period);

              // Only for internal state and form submission
              const time24 = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
              helpers.setValue(time24);
            }
          }
        }
      } else {
        // If there's no colon yet, preserve exactly what user typed
        const digitsOnly = value.replace(/\D/g, '');

        if (digitsOnly.length <= 2) {
          // Just hour digits - show exactly what user typed
          setInputValue(digitsOnly);
        } else {
          // Add colon after first 2 digits but preserve the original minute digits
          const hours = digitsOnly.slice(0, 2);
          const minutes = digitsOnly.slice(2, 4);
          setInputValue(`${hours}:${minutes}`);

          // Process for internal state if valid (but don't let it affect the display)
          const hour = parseInt(hours, 10);
          const minute = parseInt(minutes, 10);

          if (!isNaN(hour) && !isNaN(minute) &&
            hour >= 0 && hour <= 23 &&
            minute >= 0 && minute <= 59) {

            // Convert to 12-hour format for internal state
            const period: 'AM' | 'PM' = hour >= 12 ? 'PM' : 'AM';
            const hour12 = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;

            setSelectedHour(hour12);
            setSelectedMinute(minute);
            setSelectedPeriod(period);

            // Only for internal state and form submission
            const time24 = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
            helpers.setValue(time24);
          }
        }
      }
    };

    // Handle blur of manual input
    const handleManualInputBlur = (e: React.FocusEvent) => {
      // Only process the blur if it wasn't caused by clicking somewhere inside our component
      if (!dropdownRef.current?.contains(e.relatedTarget as Node)) {
        setIsFocused(false);
        setIsManualInput(false);
        helpers.setTouched(true);
        setWasExplicitlyFocused(false); // Reset the explicit focus flag

        // Only format with leading zeros if the input is complete (has both hours and minutes)
        if (inputValue.includes(':')) {
          const [hours, minutes] = inputValue.split(':');
          // Only update if we have both parts and they're valid
          if (hours && minutes && hours.length === 2 && minutes.length === 2) {
            const hour = parseInt(hours, 10);
            const minute = parseInt(minutes, 10);

            if (!isNaN(hour) && !isNaN(minute) &&
              hour >= 0 && hour <= 23 &&
              minute >= 0 && minute <= 59) {
              // Format with leading zeros for display consistency on blur
              const formattedHour = hour.toString().padStart(2, '0');
              const formattedMinute = minute.toString().padStart(2, '0');
              setInputValue(`${formattedHour}:${formattedMinute}`);
            }
          }
        }
      }
    };

    // Handle manual input focus
    const handleManualInputFocus = () => {
      setWasExplicitlyFocused(true); // Mark as explicitly focused
    };

    // Scroll to selected item in dropdown
    const scrollToSelectedItem = () => {
      setTimeout(() => {
        // Calculate middle position for hours (around 25th repetition)
        if (hoursScrollRef.current) {
          const middleSetIndex = 25 * baseHours.length + (selectedHour - 1);
          const hourElement = hoursScrollRef.current.children[middleSetIndex] as HTMLElement;
          if (hourElement) {
            hoursScrollRef.current.scrollTop = hourElement.offsetTop - hoursScrollRef.current.clientHeight / 2 + hourElement.clientHeight / 2;
          }
        }

        // Calculate middle position for minutes (around 25th repetition)
        if (minutesScrollRef.current) {
          const baseMinuteIndex = baseMinutes.indexOf(selectedMinute);
          if (baseMinuteIndex !== -1) {
            const middleSetIndex = 25 * baseMinutes.length + baseMinuteIndex;
            const minuteElement = minutesScrollRef.current.children[middleSetIndex] as HTMLElement;
            if (minuteElement) {
              minutesScrollRef.current.scrollTop = minuteElement.offsetTop - minutesScrollRef.current.clientHeight / 2 + minuteElement.clientHeight / 2;
            }
          }
        }

        // Scroll period (no infinite scroll needed for AM/PM)
        if (periodScrollRef.current) {
          const periods = ['AM', 'PM'];
          const periodIndex = periods.indexOf(selectedPeriod);
          if (periodIndex !== -1) {
            const periodElement = periodScrollRef.current.children[periodIndex] as HTMLElement;
            if (periodElement) {
              periodScrollRef.current.scrollTop = periodElement.offsetTop - periodScrollRef.current.clientHeight / 2 + periodElement.clientHeight / 2;
            }
          }
        }
      }, 50);
    };

    // Effect to scroll to selected items when dropdown opens
    useEffect(() => {
      if (isDropdownOpen) {
        scrollToSelectedItem();
      }
    }, [isDropdownOpen, selectedHour, selectedMinute, selectedPeriod]);

    // Handle infinite scroll for hours
    const handleHoursScroll = (e: React.UIEvent<HTMLDivElement>) => {
      if (isScrolling) return;

      const scrollContainer = e.currentTarget;
      const scrollTop = scrollContainer.scrollTop;
      const scrollHeight = scrollContainer.scrollHeight;
      const clientHeight = scrollContainer.clientHeight;

      // Calculate item height (assuming each item has consistent height)
      const itemHeight = scrollHeight / hours.length;
      const singleLoopHeight = itemHeight * baseHours.length;

      // If scrolled to near the top, jump to a middle position
      if (scrollTop < singleLoopHeight) {
        setIsScrolling(true);
        const targetPosition = scrollTop + singleLoopHeight * 20; // Jump to middle area
        scrollContainer.scrollTop = targetPosition;
        setTimeout(() => setIsScrolling(false), 50);
      }

      // If scrolled to near the bottom, jump to a middle position
      if (scrollTop > scrollHeight - clientHeight - singleLoopHeight) {
        setIsScrolling(true);
        const targetPosition = scrollTop - singleLoopHeight * 20; // Jump to middle area
        scrollContainer.scrollTop = targetPosition;
        setTimeout(() => setIsScrolling(false), 50);
      }
    };

    // Handle infinite scroll for minutes
    const handleMinutesScroll = (e: React.UIEvent<HTMLDivElement>) => {
      if (isScrolling) return;

      const scrollContainer = e.currentTarget;
      const scrollTop = scrollContainer.scrollTop;
      const scrollHeight = scrollContainer.scrollHeight;
      const clientHeight = scrollContainer.clientHeight;

      // Calculate item height (assuming each item has consistent height)
      const itemHeight = scrollHeight / minutes.length;
      const singleLoopHeight = itemHeight * baseMinutes.length;

      // If scrolled to near the top, jump to a middle position
      if (scrollTop < singleLoopHeight) {
        setIsScrolling(true);
        const targetPosition = scrollTop + singleLoopHeight * 20; // Jump to middle area
        scrollContainer.scrollTop = targetPosition;
        setTimeout(() => setIsScrolling(false), 50);
      }

      // If scrolled to near the bottom, jump to a middle position
      if (scrollTop > scrollHeight - clientHeight - singleLoopHeight) {
        setIsScrolling(true);
        const targetPosition = scrollTop - singleLoopHeight * 20; // Jump to middle area
        scrollContainer.scrollTop = targetPosition;
        setTimeout(() => setIsScrolling(false), 50);
      }
    };

    // Close dropdown when clicking outside
    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
          setIsDropdownOpen(false);

          if (wasExplicitlyFocused) {
            setIsFocused(false);
            setIsManualInput(false);
            helpers.setTouched(true);
            setWasExplicitlyFocused(false);
          }
        }
      };

      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [helpers, wasExplicitlyFocused]);

    // Get display value for the non-input mode
    const displayValue = field.value
      ? (() => {
        const time = parseTimeString(field.value);
        if (time) {
          return formatTimeForDisplay(time.hour, time.minute);
        }
        return '';
      })()
      : '';

    return (
      <div
        className={cn("relative w-full mb-4", className)}
        dir={isRtl ? "rtl" : "ltr"}
        ref={dropdownRef}
        onClick={(e) => e.stopPropagation()} // Prevent clicks from bubbling
      >
        {/* Floating Label */}
        {label && (
          <label
            htmlFor={name}
            className={`absolute transition-all duration-200 text-primary-5 pointer-events-none
              ${isRtl ? "right-[9px]" : "left-[15px]"}
              ${isFocused || field.value
                ? "text-[10px] top-[5px] bg-white px-1 text-primary-5/70"
                : "lg:text-base md:text-sm text-sm top-3"
              }
            `}
          >
            {label}
          </label>
        )}

        <div
          className={`relative flex items-center ${isRtl ? "flex-row-reverse" : ""
            }`}
        >
          {/* Custom Input Display - Visible when not in manual input mode */}
          {!isManualInput ? (
            <div
              className={cn(
                "w-full p-3 pl-[19px] border rounded-2xl h-[48px] bg-[#29246D]/[0.03] text-primary-5 cursor-pointer flex items-center",
                isRtl ? "text-right pr-3" : "text-left pl-[19px]",
                meta.touched && meta.error
                  ? "border-red-500"
                  : "border-[#29246D1A]/10",
                isFocused || field.value ? "pt-6" : "pt-3",
                disabled ? "opacity-50 cursor-not-allowed" : "",
                className
              )}
              onClick={handleInputAreaClick}
            >
              <span className={displayValue ? "text-primary-5" : "text-transparent"}>
                {displayValue || "00:00"}
              </span>
            </div>
          ) : (
            /* Manual Input Field - Visible when in manual input mode */
            <input
              ref={visibleInputRef}
              type="text"
              value={inputValue}
              onChange={handleManualInputChange}
              onFocus={handleManualInputFocus}
              onBlur={handleManualInputBlur}
              placeholder="00:00"
              className={cn(
                "w-full p-3 pl-[19px] border rounded-2xl h-[48px] bg-[#29246D]/[0.03] text-primary-5 outline-none",
                isRtl ? "text-right pr-3" : "text-left pl-[19px]",
                meta.touched && meta.error
                  ? "border-red-500"
                  : "border-[#29246D1A]/10",
                isFocused || field.value ? "pt-6" : "pt-3",
                disabled ? "opacity-50 cursor-not-allowed" : "",
                className
              )}
              disabled={disabled}
              dir={isRtl ? "rtl" : "ltr"}
              maxLength={5}
            />
          )}

          {/* Custom Clock Icon */}
          <button
            type="button"
            onClick={handleDropdownToggle}
            disabled={disabled}
            className="absolute right-[9px] text-primary-5"
            style={{
              left: isRtl ? "10px" : "auto",
              right: isRtl ? "auto" : "10px",
            }}
          >
            <img src={clockicn} alt="clock icon" />
          </button>
        </div>

        {/* Custom Dropdown */}
        {isDropdownOpen && (
          <div
            dir="ltr"
            className={cn(
              "absolute top-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-50 overflow-hidden w-48",
              "left-0" // Always anchor dropdown from left so column order matches English
            )}
          >
            <style>{`
      .scrollbar-hide::-webkit-scrollbar {
        display: none;
      }
      .scrollbar-hide {
        -ms-overflow-style: none;
        scrollbar-width: none;
      }
    `}</style>
            <div className="flex">
              {/* Hours Column */}
              <div className="flex-1 border-r border-gray-200">
                <div
                  ref={hoursScrollRef}
                  className="max-h-48 overflow-y-auto scrollbar-hide"
                  style={{
                    scrollbarWidth: 'none',
                    msOverflowStyle: 'none',
                  }}
                  onScroll={handleHoursScroll}
                >
                  {hours.map((hour, index) => (
                    <div
                      key={`hour-${index}`}
                      className={`py-2 px-4 text-center cursor-pointer hover:bg-gray-100 ${hour === selectedHour ? 'bg-blue-100 font-bold' : ''
                        }`}
                      onClick={() => handleTimeChange(hour, selectedMinute, selectedPeriod)}
                    >
                      {hour.toString().padStart(2, '0')}
                    </div>
                  ))}
                </div>
              </div>

              {/* Minutes Column */}
              <div className="flex-1 border-r border-gray-200">
                <div
                  ref={minutesScrollRef}
                  className="max-h-48 overflow-y-auto scrollbar-hide"
                  style={{
                    scrollbarWidth: 'none',
                    msOverflowStyle: 'none',
                  }}
                  onScroll={handleMinutesScroll}
                >
                  {minutes.map((minute, index) => (
                    <div
                      key={`minute-${index}`}
                      className={`py-2 px-4 text-center cursor-pointer hover:bg-gray-100 ${minute === selectedMinute ? 'bg-blue-100 font-bold' : ''
                        }`}
                      onClick={() => handleTimeChange(selectedHour, minute, selectedPeriod)}
                    >
                      {minute.toString().padStart(2, '0')}
                    </div>
                  ))}
                </div>
              </div>

              {/* AM/PM Column */}
              <div className="flex-1">
                <div
                  ref={periodScrollRef}
                  className="max-h-48 overflow-y-auto scrollbar-hide"
                  style={{
                    scrollbarWidth: 'none',
                    msOverflowStyle: 'none',
                  }}
                >
                  {['AM', 'PM'].map((period) => (
                    <div
                      key={period}
                      className={`py-2 px-4 text-center cursor-pointer hover:bg-gray-100 ${period === selectedPeriod ? 'bg-blue-100 font-bold' : ''
                        }`}
                      onClick={() => handleTimeChange(selectedHour, selectedMinute, period as 'AM' | 'PM')}
                    >
                      {period}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Hidden input for form compatibility and validation */}
        <input
          {...field}
          {...props}
          ref={inputRef}
          type="time"
          name={name}
          value={field.value || ''}
          onChange={(e) => {
            helpers.setValue(e.target.value);
            helpers.setTouched(true);
          }}
          onBlur={() => {
            if (wasExplicitlyFocused) {
              helpers.setTouched(true);
              setIsFocused(false);
            }
          }}
          style={{
            position: 'absolute',
            left: '-9999px',
            opacity: 0,
            pointerEvents: 'none'
          }}
          tabIndex={-1}
        />

        {/* Error Message */}
        {meta.touched && meta.error && (
          <div className="text-red-500 text-sm mt-1">{meta.error}</div>
        )}
      </div>
    );
  }
);

TimePicker.displayName = "TimePicker";

export default TimePicker;