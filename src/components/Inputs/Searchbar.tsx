import searchicn from "../../assets/profile/searchicn.svg";
import filter from "../../assets/profile/filter.svg";
import { useTranslation } from "react-i18next";

interface SearchbarProps {
  onFilterClick?: () => void;
  placeholder?: string;
  showFilterIcon?: boolean;
  onSearchChange?: (value: string) => void;
  value?: string;
}

const Searchbar: React.FC<SearchbarProps> = ({
  onFilterClick,
  placeholder,
  showFilterIcon = true,
  onSearchChange,
  value,
}) => {
  const { t } = useTranslation();

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (onSearchChange) {
      onSearchChange(e.target.value);
    }
  };

  return (
    <div className="searchitms flex items-center bg-white border border-primary-5/20 rounded-full px-4 py-2 md:h-[50px] h-[50px] laptopmain:h-[50px] mobilescreen:h-[60px] xss:rounded-[20px] w-[687px] 2xl:w-[687px] laptopmain:w-[580px] 2xl:h-[55px]  lg:w-[450px] md:w-[350px] mobilescreen:w-full">
      <img src={searchicn} alt="Search Icon" className="lg:w-auto md:w-5" />
      <input
        type="text"
        placeholder={placeholder || t("COMMON.SEARCH")}
        className="flex-1 outline-none bg-transparent px-2 2xl:text-[25px] lg:text-lg  xss:text-base laptopmain:text-xl  lg:w-auto md:w-[150px] w-[150px] placeholder:text-[#181822]/80"
        value={value !== undefined ? value : undefined}
        onChange={handleSearchChange}
      />
      {showFilterIcon && ( // Conditionally render filter icon
        <img
          src={filter}
          alt="Filter Icon"
          className="cursor-pointer filtericn lg:w-auto md:w-5 w-auto"
          onClick={onFilterClick}
        />
      )}
    </div>
  );
};

export default Searchbar;
