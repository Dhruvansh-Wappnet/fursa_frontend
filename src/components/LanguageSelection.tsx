import { useState, useEffect, useRef, memo } from "react";
import { useLanguage } from "../context/LanguageContext";
import { useSelector } from "react-redux";
import { RootState } from "../store/store";
import { useUpdateAccountInfoMutation } from "../services/authService";
import { BiChevronDown } from "react-icons/bi";

const options = [
  { code: "en", label: "EN" },
  { code: "ar", label: "ع" },
];


const LanguageSelection = () => {
  const { selectedLanguage, changeLanguage } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const user = useSelector((state: RootState) => state.auth.user);
  const [updateAccountInfo] = useUpdateAccountInfoMutation();

  const handleSelect = async (languageCode: string) => {
    changeLanguage(languageCode);
    setIsOpen(false);
    // If user is logged in, update preferred language in backend
    if (user && user.id) {
      try {
        const formData = new FormData();
        formData.append("preferred_language", languageCode);
        await updateAccountInfo(formData);
      } catch (e) {
        // Optionally handle error (e.g., show toast)
      }
    }
  };

  const handleClickOutside = (event: MouseEvent) => {
    if (
      dropdownRef.current &&
      !dropdownRef.current.contains(event.target as Node)
    ) {
      setIsOpen(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  return (
     <div
      ref={dropdownRef}
      className={`relative rounded-xl   flex items-center px-3 bg-primary-10 w-[70px] xss:w-[60px] 2xl:h-[50px] xl:h-[50px] h-[50px]  mediumscreen3:!h-[34px] mobilescreen:h-[32px] ${
        selectedLanguage === "ar" ? "font-arabic" : "font-english"
      }`}
    >
      {/* Selected Language Button */}
      <button
        className="w-full flex items-center justify-between text-primary-400 text-sm font-medium"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span
          className={`text-white ${
            selectedLanguage === "ar" ? "mx-auto pb-[6px] pl-[10px]" : ""
          }`}
        >
          {options.find((opt) => opt.code === selectedLanguage)?.label || "EN"}
        </span>
        <BiChevronDown
          className={`text-white transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <ul className="absolute left-0 mt-2 w-[85px] bg-white shadow-[0px_4px_8px_3px_#00000026] rounded-[15px] py-2 top-[45px] dropdown-menu">
          {options
            .filter((option) => option.code !== selectedLanguage)
            .map((option) => (
              <li
                key={option.code}
                className={`px-2 py-1 cursor-pointer hover:bg-[#F5F5F5] mx-2 rounded-xl text-center gap-2  h-10 text-lg font-bold text-secondary-101 ${
                  option.code === selectedLanguage
                    ? " font-arabic"
                    : "font-english"
                }`}
                onClick={() => handleSelect(option.code)}
              >
                {option.label}
              </li>
            ))}
        </ul>
      )}
    </div>
  );
};

export default memo(LanguageSelection);
