import React, { useState, useRef, useEffect } from "react";
import DatePicker, { DateObject } from "react-multi-date-picker";
import { format, parseISO } from "date-fns";
import { useTranslation } from "react-i18next";
import searchicn from "../../assets/profile/searchicn.svg";
import dateicon from "../../assets/homepage/dateicon.svg";

interface DateRangePickerProps {
  selectedDate: string;
  startDate: string;
  endDate: string;
  onDateChange: (date: string) => void;
  placeholder?: string;
}

const DateRangePicker: React.FC<DateRangePickerProps> = ({
  selectedDate,
  startDate,
  endDate,
  onDateChange,
  placeholder,
}) => {
  const { t } = useTranslation();
  const [displayValue, setDisplayValue] = useState<string>("");
  const [internalValue, setInternalValue] = useState<Date | null>(null);
  const [forceRenderKey, setForceRenderKey] = useState<number>(0);
  const datePickerRef = useRef<{
    openCalendar: () => void;
    closeCalendar: () => void;
  }>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Update display value and internal value when selectedDate changes
  useEffect(() => {
    if (selectedDate) {
      try {
        const date = parseISO(selectedDate);
        if (!isNaN(date.getTime())) {
          setDisplayValue(format(date, "dd-MM-yyyy"));
          setInternalValue(date);
        }
      } catch (error) {
        console.error('Error parsing date:', error);
        setDisplayValue("");
        setInternalValue(null);
      }
    } else {
      setDisplayValue("");
      setInternalValue(null);
    }
  }, [selectedDate]);

  // Handle date selection from calendar
  const handleDateSelect = (date: Date | DateObject | DateObject[] | null) => {
    
    if (date) {
      const singleDate = Array.isArray(date) ? date[0] : date;
      if (singleDate) {
        const jsDate = singleDate instanceof Date ? singleDate : singleDate.toDate();
        
        // Normalize the date to remove time components for comparison
        const normalizedDate = new Date(jsDate);
        normalizedDate.setHours(0, 0, 0, 0);
        
        const isoString = normalizedDate.toISOString();
        
        // Update internal state first
        setInternalValue(normalizedDate);
        setDisplayValue(format(normalizedDate, "dd-MM-yyyy"));
        
        // Always call onDateChange to ensure parent state updates
        onDateChange(isoString);
        setForceRenderKey(prev => prev + 1);
        
        datePickerRef.current?.closeCalendar();
      }
    }
  };



  // Custom map days function to allow all dates in range and force selection
  const mapDays = ({ date }: { date: DateObject }) => {
    const thisDate = date.toDate();
    const startDateObj = new Date(startDate);
    const endDateObj = new Date(endDate);
    
    // Normalize dates to ignore time components
    thisDate.setHours(0, 0, 0, 0);
    startDateObj.setHours(0, 0, 0, 0);
    endDateObj.setHours(0, 0, 0, 0);
    
    // Always allow dates within the opportunity range (inclusive)
    if (thisDate < startDateObj || thisDate > endDateObj) {
      return { disabled: true };
    }
    
    // Add click handler to force date selection even for the same date
    return {
      onClick: () => {
        console.log('DateRangePicker: Date clicked:', thisDate);
        const normalizedDate = new Date(thisDate);
        normalizedDate.setHours(0, 0, 0, 0);
        const isoString = normalizedDate.toISOString();
        
        console.log('DateRangePicker: Force calling handleDateSelect for clicked date');
        setInternalValue(normalizedDate);
        setDisplayValue(format(normalizedDate, "dd-MM-yyyy"));
        onDateChange(isoString);
        setForceRenderKey(prev => prev + 1);
        datePickerRef.current?.closeCalendar();
      }
    };
  };

  return (
    <div className="relative" ref={containerRef}>
      <DatePicker
        value={internalValue}
        onChange={handleDateSelect}
        minDate={new Date(startDate)}
        maxDate={new Date(endDate)}
        format="DD-MM-YYYY"
        mapDays={mapDays}
        onlyShowInRangeDates={false}
        ref={datePickerRef}
        key={`${selectedDate}-${forceRenderKey}`}
        render={(_value, openCalendar) => (
          <div className="searchitms flex items-center bg-white border border-primary-5/20 rounded-full px-4 py-2 md:h-[50px] h-[50px] laptopmain:h-[50px] mobilescreen:h-[60px] xss:rounded-[20px] w-[687px] 2xl:w-[687px] laptopmain:w-[580px] 2xl:h-[55px] lg:w-[450px] md:w-[350px] mobilescreen:w-full cursor-pointer">
            <img 
              src={searchicn} 
              alt="Search Icon" 
              className="lg:w-auto md:w-5" 
            />
            <input
              type="text"
              value={displayValue}
              onClick={openCalendar}
              placeholder={placeholder || t("COMMON.DATES")}
              className="flex-1 outline-none bg-transparent px-2 2xl:text-[25px] lg:text-lg xss:text-base laptopmain:text-xl lg:w-auto md:w-[150px] w-[150px] placeholder:text-[#181822]/80 cursor-pointer"
              readOnly={true}
            />
            <button
              type="button"
              onClick={openCalendar}
              className="cursor-pointer p-1"
            >
              <img 
                src={dateicon} 
                alt="Date Icon" 
                className="lg:w-auto md:w-5" 
              />
            </button>
          </div>
        )}
      />
    </div>
  );
};

export default DateRangePicker;
