import {
  ErrorMessage,
  Field,
  FieldProps,
  FormikValues,
  useFormikContext,
} from "formik";
import React, { useState } from "react"; // add useState
import { useTranslation } from "react-i18next";
import SelectInput, { MultiValue, SingleValue } from "react-select";

// Define Option Type
interface Option {
  value: string | number;
  label: string;
}

export interface ResponseTimeOption {
  type: number;
  value: string | number;
  label: string;
  isSearchable?: boolean;
}

export interface DropDownProps {
  name: string;
  label?: string;
  options: Option[] | ResponseTimeOption[];
  isSearchable?: boolean;
  disabled?: boolean;
  isMulti?: boolean;
  onInputChange?: (inputValue: string) => void;
  onChange?: (valueObj: SingleValue<Option> | MultiValue<Option>) => void;
  onMenuScrollToBottom?: () => void;
  onMenuOpen?: () => void;
  onMenuClose?: () => void;
  loading?: boolean;
  placeholder?: string;
  value?: Option | undefined | string | number;
  containerClass?: string;
}

const Select: React.FC<DropDownProps> = ({
  name,
  label,
  options,
  disabled,
  isSearchable = false,
  isMulti = false as const,
  onInputChange,
  onMenuScrollToBottom,
  // onMenuOpen,
  // onMenuClose,
  loading,
  onChange,
  placeholder,
  containerClass,
  value,
}) => {
  const { t } = useTranslation();
  const { setFieldValue, values } = useFormikContext<FormikValues>();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  console.log(setIsDropdownOpen);
  // const handleMenuOpen = () => {
  //   setIsDropdownOpen(true);
  //   onMenuOpen && onMenuOpen(); // call external prop if provided
  // };

  // const handleMenuClose = () => {
  //   setIsDropdownOpen(false);
  //   onMenuClose && onMenuClose(); // call external prop if provided
  // };

  return (
    <div
      className={`mb-2 flex flex-col items-start w-full ${
        containerClass || ""
      } ${isDropdownOpen ? "your-custom-class" : ""}`}
    >
      {label && (
        <label
          className="text-left flex font-normal lg:text-base md:text-sm text-sm leading-[20px] text-secondary-500 pb-2.5"
          id={`${name}-label`}
          htmlFor={name}
        >
          {t(label)}
        </label>
      )}
      <div className="w-full relative mb-1 ">
        <Field className="bg-primary-5" name={name}>
          {({ field }: FieldProps) => (
            <SelectInput
              className=""
              id={name}
              aria-labelledby={`${name}-label`}
              {...field}
              isMulti={isMulti}
              options={options}
              // onMenuOpen={handleMenuOpen} // 👈 custom open handler
              // onMenuClose={handleMenuClose} // 👈 custom close handler
              placeholder={t(placeholder || "COMMON.SELECT.AN.OPTION")}
              components={{
                IndicatorSeparator: () => null,
              }}
              value={
                value
                  ? options.find((option) => option.value === value)
                  : isMulti
                  ? options.filter((option) =>
                      values[name]?.includes(option.value)
                    )
                  : values[name]
                  ? options.find((option) => option.value === values[name])
                  : null
              }
              isDisabled={disabled}
              onChange={(selected) => {
                const selectedValue = isMulti
                  ? (selected as MultiValue<Option>).map((item) => item.value)
                  : (selected as SingleValue<Option>)?.value;

                setFieldValue(name, selectedValue);
                if (onChange) {
                  onChange(
                    selected as SingleValue<Option> | MultiValue<Option>
                  );
                }
              }}
              onInputChange={onInputChange}
              onMenuScrollToBottom={onMenuScrollToBottom}
              // onMenuOpen={onMenuOpen}
              // onMenuClose={onMenuClose}
              isLoading={loading}
              menuPlacement="auto"
              noOptionsMessage={() => t("COMMON.NOOPTIONS")}
              isSearchable={isSearchable}
            />
          )}
        </Field>
      </div>
      <ErrorMessage
        name={name}
        component="div"
        className="text-red-600 text-[12px]"
      />
    </div>
  );
};

export { Select };
