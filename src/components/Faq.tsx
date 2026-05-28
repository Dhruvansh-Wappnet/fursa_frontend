import { useState, useEffect } from "react";
import Banner from "../pages/Homepage/Banner";
import Title from "./Title";
import { useTranslation } from "react-i18next";
import minusicn from "../../src/assets/homepage/minus.svg";
import plusicn from "../../src/assets/homepage/plus.svg";
import { useGetFaqsQuery } from "../services/authService";
import { FAQData } from "../lib/Types/authTypes";
import { useLanguage } from "../context/LanguageContext";

// Helper function to check if content contains HTML
const containsHTML = (str: string): boolean => {
  return /<[a-z][\s\S]*>/i.test(str);
};

// CSS styles for the HTML content
const listStyles = `
  .answer-content {
    overflow-wrap: break-word !important;
    word-wrap: break-word !important;
    word-break: break-word !important;
    hyphens: auto !important;
    max-width: 100% !important;
    line-height: 1.6 !important;
  }

  .answer-content ul {
    list-style-type: disc !important;
    padding-left: 2rem !important;
    margin: 1rem 0 !important;
    max-width: 100% !important;
  }
  
  .answer-content ol {
    list-style-type: decimal !important;
    padding-left: 2rem !important;
    margin: 1rem 0 !important;
    max-width: 100% !important;
  }
  
  .answer-content li {
    margin-bottom: 0.75rem !important;
    padding-left: 0.5rem !important;
    max-width: 100% !important;
  }

  .answer-content li::marker {
    color: #333 !important;
  }

  .answer-content br {
    display: block !important;
    margin: 0.5rem 0 !important;
    content: "" !important;
    height: 0.5rem !important;
  }
  
  /* RTL support for Arabic language */
  .rtl.answer-content ul,
  .rtl.answer-content ol {
    padding-right: 2rem !important;
    padding-left: 0 !important;
    text-align: right !important;
  }
  
  .rtl.answer-content ul {
    list-style-type: disc !important;
  }
  
  .rtl.answer-content ol {
    list-style-type: decimal !important;
  }
  
  .answer-content strong {
    font-weight: bold !important;
  }
  
  /* Improved spacing for nested content */
  .answer-content p {
    margin-bottom: 1rem !important;
    max-width: 100% !important;
  }
  
  /* Add space between bullet points and numbers for better readability */
  .answer-content li + li {
    margin-top: 0.5rem !important;
  }
  
  /* Mobile specific optimizations */
  @media (max-width: 768px) {
    .answer-content ul,
    .answer-content ol {
      padding-left: 1.5rem !important;
    }
    
    .rtl.answer-content ul,
    .rtl.answer-content ol {
      padding-right: 1.5rem !important;
      padding-left: 0 !important;
    }
    
    .answer-content li {
      margin-bottom: 1rem !important;
    }
  }
  
  /* Fix for nested bullet points */
  .answer-content ul ul,
  .answer-content ol ol,
  .answer-content ul ol,
  .answer-content ol ul {
    margin-top: 0.5rem !important;
    margin-bottom: 0.5rem !important;
  }
  
  /* Fix for bullet points display */
  @media (max-width: 480px) {
    .answer-content li {
      display: list-item !important;
      list-style-position: outside !important;
      margin-left: 0 !important;
    }
  }
`;

export default function Faq() {
  const { t } = useTranslation();
  const { selectedLanguage } = useLanguage();
  const [openItemId, setOpenItemId] = useState<number | null>(null);

  // Add the list styles to the document head
  useEffect(() => {
    const styleElement = document.createElement("style");
    styleElement.innerHTML = listStyles;
    document.head.appendChild(styleElement);

    return () => {
      document.head.removeChild(styleElement);
    };
  }, []);
  const {
    data: faqResponse,
    isLoading,
    error,
  } = useGetFaqsQuery({ page: 1, limit: 1000 }); // Fetch all FAQs at once

  const toggleItem = (id: number) => {
    setOpenItemId(openItemId === id ? null : id);
  };

  if (isLoading) {
    return (
      <>
        <Banner />
        <section className="bg-[#F2F2F2] mb-[70px] laptopmain:mb-[40px] lg:mb-[40px] md:mb-[40px] mobilescreen:mb-[40px]">
          <div className="2xl:px-5 px-3 mobilescreen:px-[13px] 2xl:w-[75%] laptopmain:w-[83%] laptop:w-[78%] laptopitm:w-[85%] lg:w-[90%]  md:w-[85%]  w-[90%] 2xl:py-[70px] laptopmain:py-[50px] py-[40px] mx-auto relative">
            <h1 className="flex px-[43px] mobilescreen:px-[13px] text-center justify-center">
              <Title text={t("COMMON.FAQs")} variant="default" />
            </h1>
            <div className="text-center py-10">{t("COMMON.LOADING")}</div>
          </div>
        </section>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Banner />
        <section className="bg-[#F2F2F2] mb-[70px] laptopmain:mb-[40px] lg:mb-[40px] md:mb-[40px] mobilescreen:mb-[40px]">
          <div className="2xl:px-5 px-3 mobilescreen:px-[13px] 2xl:w-[75%] laptopmain:w-[83%] laptop:w-[78%] laptopitm:w-[85%] lg:w-[90%]  md:w-[85%]  w-[90%] 2xl:py-[70px] laptopmain:py-[50px] py-[40px] mx-auto relative">
            <h1 className="flex px-[43px] mobilescreen:px-[13px] text-center justify-center">
              <Title text={t("COMMON.FAQs")} variant="default" />
            </h1>
            <div className="text-center py-10 text-red-500">
              {t("COMMON.ERROR")}
            </div>
          </div>
        </section>
      </>
    );
  }

  if (!faqResponse?.data || faqResponse.data.length === 0) {
    return (
      <>
        <Banner />
        <section className="bg-[#F2F2F2] mb-[70px] laptopmain:mb-[40px] lg:mb-[40px] md:mb-[40px] mobilescreen:mb-[40px]">
          <div className="2xl:px-5 px-3 mobilescreen:px-[13px] 2xl:w-[75%] laptopmain:w-[83%] laptop:w-[78%] laptopitm:w-[85%] lg:w-[90%]  md:w-[85%]  w-[90%] 2xl:py-[70px] laptopmain:py-[50px] py-[40px] mx-auto relative">
            <h1 className="flex px-[43px] mobilescreen:px-[13px] text-center justify-center">
              <Title text={t("COMMON.FAQs")} variant="default" />
            </h1>
            <div className="text-center py-10">{t("COMMON.NO_FAQS")}</div>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <Banner />
      <section className=" bg-[#FFFFFF] mb-[70px] laptopmain:mb-[40px] lg:mb-[40px] md:mb-[40px] mobilescreen:mb-[40px]">
        <div className="2xl:px-5 px-3 mobilescreen:px-[13px] 2xl:w-[75%] laptopmain:w-[83%] laptop:w-[78%] laptopitm:w-[85%] lg:w-[90%]  md:w-[85%]  w-[90%] 2xl:py-[70px] laptopmain:py-[50px] py-[40px] mx-auto relative">
          <h1 className="flex px-[43px] mobilescreen:px-[13px] text-center  justify-center">
            <Title text={t("COMMON.FAQs")} variant="default" />
          </h1>

          <div className="">
            {faqResponse.data.map((item: FAQData, index: number) => {
              // Simple sequential numbering starting from 1
              const questionNumber = index + 1;

              return (
                <div key={item.id} className="bg-[#f2f2f2] overflow-hidden">
                  <button
                    className={`w-full flex items-center justify-between 2xl:p-9 laptopmain:p-6 lg:p-6 md:p-6 mobilescreen:p-4 text-left transition-colors ${
                      openItemId === item.id ? "bg-[#DDDDDD]" : "bg-[#DDDDDD]"
                    } mb-1`}
                    onClick={() => toggleItem(item.id)}
                    aria-expanded={openItemId === item.id}
                  >
                    <span
                      className={`font-bold text-secondary-100 2xl:text-[25px] laptopmain:text:lg mobilescreen:text-sm flex-1 ${
                        selectedLanguage === "ar" ? "text-right rtl" : ""
                      }`}
                    >
                      {selectedLanguage === "ar" ? (
                        <>
                          <span className="text-secondary-100 ml-2">
                            {questionNumber}.
                          </span>
                          {item.question_ar}
                        </>
                      ) : (
                        <>
                          <span className="text-secondary-100 mr-2">
                            {questionNumber}.
                          </span>
                          {item.question_en}
                        </>
                      )}
                    </span>
                    <span
                      className={`flex-shrink-0 ${
                        selectedLanguage === "ar" ? "mr-4" : "ml-4"
                      }`}
                    >
                      {openItemId === item.id ? (
                        <img src={minusicn} alt="minus" />
                      ) : (
                        <img src={plusicn} alt="plus" />
                      )}
                    </span>
                  </button>

                  <div
                    className={`overflow-hidden  ${
                      openItemId === item.id
                        ? "max-h-[1000px] transition-all duration-500 ease-in-out"
                        : "max-h-0 mb-8 mobilescreen:mb-5"
                    }`}
                  >
                    {/* Conditionally render content based on whether it has HTML or not */}
                    {containsHTML(
                      selectedLanguage === "ar"
                        ? item.answer_ar
                        : item.answer_en
                    ) ? (
                      <div
                        className={`py-[30px] mobilescreen:py-5 px-[37px] mobilescreen:px-4 text-secondary-100 text-lg mobilescreen:text-sm font-normal answer-content ${
                          selectedLanguage === "ar" ? "text-right rtl" : ""
                        }`}
                        dangerouslySetInnerHTML={{
                          __html:
                            selectedLanguage === "ar"
                              ? item.answer_ar || ""
                              : item.answer_en || "",
                        }}
                      />
                    ) : (
                      <div
                        className={`py-[30px] mobilescreen:py-5 px-[37px] mobilescreen:px-4 text-secondary-100 text-lg mobilescreen:text-sm font-normal answer-content ${
                          selectedLanguage === "ar" ? "text-right rtl" : ""
                        }`}
                      >
                        {selectedLanguage === "ar"
                          ? item.answer_ar || ""
                          : item.answer_en || ""}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
