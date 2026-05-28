import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useLanguage } from "../context/LanguageContext";
import { Button } from "../components/Inputs/Button";

const NotFound = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { selectedLanguage } = useLanguage();

  useEffect(() => {
    // Set page title
    document.title = `404 - ${t("COMMON.PAGE_NOT_FOUND")}`;
  }, [t]);

  return (
    <div
      className={`min-h-screen flex items-center justify-center bg-gray-50 px-4 ${selectedLanguage === "ar" ? "rtl" : "ltr"
        }`}
    >
      <div className="max-w-md w-full text-center">
        {/* 404 Number */}
        <div className="mb-8">
          <h1 className="text-9xl font-bold text-primary-5">404</h1>
        </div>

        {/* Error Message */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-800 mb-4">
            {t("COMMON.PAGE_NOT_FOUND")}
          </h2>
          <p className="text-lg text-gray-600 mb-2">
            {t("COMMON.PAGE_NOT_FOUND_MESSAGE")}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button
            variant="primary"
            size="medium"
            onClick={() => navigate("/")}
            className="w-full"
          >
            {t("COMMON.GO_TO_HOME")}
          </Button>
          <Button
            variant="secondary"
            size="medium"
            onClick={() => navigate(-1)}
            className="w-full"
          >
            {t("COMMON.GO_BACK")}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default NotFound;