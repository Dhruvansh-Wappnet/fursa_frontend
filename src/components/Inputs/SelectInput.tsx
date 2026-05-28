import { useField } from "formik";
import { useState } from "react";
import Select, { ActionMeta, SingleValue, components } from "react-select"; // Import components
import { useLanguage } from "../../context/LanguageContext";
import { cn } from "../../helpers/HelperFunctions";

interface SelectInputProps {
  name: string;
  label: string;
  options: { label: string; value: string }[];
  placeholder?: string;
  className?: string;
  isClearable?: boolean;
  disabled?: boolean;
  isModal?: boolean;
  isLoading?: boolean;
  onChange?: (
    option: SingleValue<{ label: string; value: string, value_en? : string }>,
    actionMeta: ActionMeta<{ label: string; value: string, value_en? :string }>
  ) => void;
  onInputChange?: (value: any) => void;
  onMenuScrollToBottom?: (e: React.UIEvent<HTMLDivElement>) => void;
  isSearchable?: boolean;
}

// Custom DropdownIndicator to rotate the arrow
const DropdownIndicator = (props: any) => {
  return (
    <components.DropdownIndicator {...props}>
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{
          transform: props.selectProps.menuIsOpen
            ? "rotate(180deg)"
            : "rotate(0deg)",
          transition: "transform 0.2s ease",
        }}
      >
        <path
          d="M4 6L8 10L12 6"
          stroke="#29246D"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </components.DropdownIndicator>
  );
};

const SelectInput: React.FC<SelectInputProps> = ({
  name,
  label,
  options,
  disabled = false as const,
  isClearable = false as const,
  isModal = false, 
  isLoading = false,
  className = "",
  onChange,
  onInputChange,
  onMenuScrollToBottom,
  isSearchable = false,
}) => {
  const [field, meta, helpers] = useField(name);
  const [isFocused, setIsFocused] = useState(false);
  const { selectedLanguage } = useLanguage();

  const handleChange = (
    option: SingleValue<{ label: string; value: string, value_en? : string }>,
    actionMeta: ActionMeta<{ label: string; value: string, value_en? :string }>
  ) => {
    helpers.setValue(option ? option.value : "");
    setTimeout(() => {
      helpers.setTouched(true, true);
    }, 0);
    if (onChange) {
      onChange(option, actionMeta);
    }
  };

  const handleBlur = () => {
    setIsFocused(false);
    setTimeout(() => {
      helpers.setTouched(true, true);
    }, 0);
  };

  return (
    <div className={cn("relative w-full mb-4", className)}>
      {label && (
        <label
          htmlFor={name}
          className={`absolute ${
            selectedLanguage === "ar" ? "right-[12px]" : "left-[12px]"
          } text-primary-5 transition-all duration-200 placeholder-primary-5 
            ${
              isFocused || field.value
                ? "text-[10px] top-[5px] bg-white px-1 text-primary-5/70"
                : "lg:text-base md:text-sm text-sm top-3"
            }
          `}
        >
          {label}
        </label>
      )}

      <Select
        className={cn(
          "w-full",
          meta.touched && meta.error
            ? "border-red-500"
            : "border-[#29246D1A]/10"
        )}
        options={options}
        value={options.find((option) => option.value === field.value) || null}
        onChange={handleChange}
        onInputChange={(newValue) => {
          if (onInputChange) {
            onInputChange(newValue);
          }
        }}
        onMenuScrollToBottom={(e) => {
          const event = e as unknown as React.UIEvent<HTMLDivElement>;
          if (onMenuScrollToBottom) {
            onMenuScrollToBottom(event);
          }
        }}
        onFocus={() => setIsFocused(true)}
        onBlur={handleBlur}
        isClearable={isClearable}
        isDisabled={disabled}
        isLoading={isLoading}
        loadingMessage={() => "Loading..."}
        noOptionsMessage={() => isLoading ? "Loading..." : "No options"}
        placeholder=""
        name={name}
        components={{ DropdownIndicator }} // Add custom DropdownIndicator
        styles={{
          control: (base) => ({
            ...base,
            borderRadius: "1rem",
            border: `1px solid ${
              meta.touched && meta.error ? "#ef4444" : "rgba(41, 36, 109, 0.1)"
            }`,
            backgroundColor: "rgba(41, 36, 109, 0.03)",
            height: "48px",
            paddingLeft: "0.75rem",
            paddingRight: "0.75rem",
            boxShadow: "none",
            "&:hover": {
              border: `1px solid ${
                meta.touched && meta.error
                  ? "#ef4444"
                  : "rgba(41, 36, 109, 0.1)"
              }`,
            },
            minHeight: "48px",
          }),
          valueContainer: (base) => ({
            ...base,
            padding: "0",
            height: "100%",
          }),
          singleValue: (base) => ({
            ...base,
            color: isModal ? "#535151" : "#29246D",
          }),
          placeholder: (base) => ({
            ...base,
            color: isModal ? "#535151" : "#29246D",
          }),
          menu: (base) => ({
            ...base,
            zIndex: 9999,
          }),
        }}
        isSearchable={isSearchable}
      />

      {meta.touched && meta.error && (
        <div className="text-red-500 text-sm mt-1">{meta.error}</div>
      )}
    </div>
  );
};

export default SelectInput;
