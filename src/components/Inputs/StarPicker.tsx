import { useField } from "formik";
import { useState, useCallback, forwardRef } from "react";
import { FaStar } from "react-icons/fa";
import { cn } from "../../helpers/HelperFunctions";
import { useLanguage } from "../../context/LanguageContext";

interface StarPickerProps extends React.HTMLAttributes<HTMLDivElement> {
  name?: string; // Optional when used for display only
  value?: number; // For controlled display mode
  hideError?: boolean;
  customClass?: string;
  className?: string;
  maxStars?: number;
  size?: "small" | "large"; // Add size prop to control star dimensions
  centered?: boolean; // Add option to center the stars
  is_listing?: boolean; // Add is_listing prop
}

const StarPicker = forwardRef<HTMLDivElement, StarPickerProps>(
  (
    {
      customClass,
      name,
      value,
      className = "",
      hideError = false,
      maxStars = 5,
      size = "small", // Default to small size
      centered = false, // Default to not centered
      is_listing = false,
      ...props
    },
    ref
  ) => {
    const [hoveredStar, setHoveredStar] = useState<number | null>(null);
    const { selectedLanguage } = useLanguage();
    const isControlled = value !== undefined;
    
    const [field, meta, helpers] = name 
      ? useField(name) 
      : [{ value: 0 }, { touched: false, error: null }, { setValue: () => {}, setTouched: () => {} }];
      const handleStarClick = useCallback(
      (starValue: number) => {
        if (!isControlled && helpers) {
          helpers.setTouched(true);
          helpers.setValue(starValue, true);
        }
      },
      [isControlled, helpers]
    );
    
    const handleStarHover = useCallback(
      (starValue: number) => {
        if (!isControlled) {
          setHoveredStar(starValue);
        }
      },
      [isControlled]
    );
    
    const handleMouseLeave = useCallback(() => {
      if (!isControlled) {
        setHoveredStar(null);
      }
    }, [isControlled]);
      // Determine the current value: use prop value for controlled mode, else Formik field value
    const currentValue = isControlled
      ? Math.min(maxStars, Number(value))
      : Math.min(maxStars, Number(field.value));
    
    // Determine star size based on prop
    const starSize = size === "large" ? "w-11 h-11" : "w-4 h-4"; // 45px for large, 17px for small
    
    return (
      <div className={is_listing ? cn(
        "relative w-full", 
        centered && "flex justify-center",
        customClass
      ) : cn("relative w-full flex flex-col items-center", (!meta.touched || !meta.error || hideError) && "mb-4", customClass)} ref={ref} {...props}>
        <div
          className={cn(
            "flex gap-1 flex-row",
            className
          )}
          onMouseLeave={handleMouseLeave}
          dir={selectedLanguage === "ar" ? "rtl" : "ltr"}
          aria-describedby={name && meta.touched && meta.error && !hideError ? `${name}-error` : undefined}
        >
          {[...Array(maxStars)].map((_, index) => {
            const starValue = index + 1;
            const isActive = starValue <= (hoveredStar || currentValue);
            
            return (
              <button
                key={starValue}
                type="button"
                className={cn(
                  "focus:outline-none transition-colors duration-200",
                  isControlled ? "cursor-default" : "cursor-pointer"
                )}
                onClick={() => handleStarClick(starValue)}
                onMouseEnter={() => handleStarHover(starValue)}
                aria-label={`Rate ${starValue} star${starValue > 1 ? "s" : ""}`}
                aria-pressed={starValue === currentValue}
                disabled={isControlled}
              >
                <FaStar 
                  className={cn(
                    starSize,
                    isActive ? "text-[#F3BC78]" : "text-gray-200"
                  )} 
                />
              </button>
            );
          })}
        </div>
        
        {!isControlled && name && !hideError && meta.touched && meta.error && (
          <div id={`${name}-error`} className="text-red-500 text-sm mt-2 text-center">
            {meta.error}
          </div>
        )}
      </div>
    );
  }
);

StarPicker.displayName = "StarPicker";

export default StarPicker;