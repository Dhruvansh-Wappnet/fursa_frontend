import homepage_banner from "../../assets/homepage/baner_img.png";
import volunteer from "../../assets/homepage/volunteer_register.svg";
import opportunities from "../../assets/homepage/team.svg";
import organizations from "../../assets/homepage/organizations.svg";
import { useTranslation } from "react-i18next";
import { useState, useEffect } from "react";
import { useGetBannerImagesQuery } from "../../services/authService";
import { useRef } from "react";
import Loader from "../../components/UI/Loader";

// Define the Statistics interface to match the API response
interface Statistics {
  volunteer_count: number;
  volunteer_team_count: number;
  organization_count: number;
}

interface BannerImage {
  image: string;
  banner_url?: string;
}

function Banner() {
  const { t } = useTranslation();
  const [bannerImages, setBannerImages] = useState<BannerImage[]>([]);
  const [currentImageIndex, setCurrentImageIndex] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [statistics, setStatistics] = useState<Statistics>({
    volunteer_count: 0,
    volunteer_team_count: 0,
    organization_count: 0,
  });
  const carouselIntervalRef = useRef<number | null>(null);

  const { data: bannerImageData, isError } = useGetBannerImagesQuery();

  useEffect(() => {
    if (bannerImageData) {
      const images =
        bannerImageData.data?.banner_images?.map((item: any) => ({
          image: item.image,
          banner_url: item.banner_url,
        })) || [];
      setBannerImages(images);

      // Set the statistics data from the API response
      if (bannerImageData.data?.statistics) {
        setStatistics(bannerImageData.data.statistics);
      }

      setIsLoading(false);
    } else if (isError) {
      setIsLoading(false);
    }
  }, [bannerImageData, isError]);

  useEffect(() => {
    // Only setup carousel if there are multiple banner images
    if (bannerImages.length > 1) {
      // Start the carousel interval
      carouselIntervalRef.current = window.setInterval(() => {
        setCurrentImageIndex(
          (prevIndex) => (prevIndex + 1) % bannerImages.length
        );
      }, 5000); // Change image every 5 seconds
    }

    return () => {
      // Clean up the interval on component unmount
      if (carouselIntervalRef.current) {
        clearInterval(carouselIntervalRef.current);
      }
    };
  }, [bannerImages]);

  return (
    <div className="w-full">
      {" "}
      {/* Section 1: Background Image */}
      <div className="relative flex justify-center items-center">
        {/* Desktop Banner with navigation controls outside the image */}
        <div className="relative w-full lg:flex xl:flex mobilescreen:hidden md:hidden">
          {" "}
          {/* Container for image and dots */}
          <div className="flex items-center justify-center w-full">
            <div className="relative 2xl:w-[83%] w-[100%] laptopmain:w-[88%] laptop:w-[87%] lg:w-[90%] laptopitm:w-[90%] mx-auto 2xl:h-[680px] laptopmain:h-[600px] laptops:h-[550px] laptop:h-[635px] xl:h-[550px] lg:h-[500px] md:h-[635px] sm:h-[450px] h-[450px] overflow-hidden">
              {isLoading && <Loader />}
              {bannerImages.length === 0 ? (
                <img
                  src={homepage_banner}
                  alt="Banner"
                  className="w-full h-full object-cover"
                />
              ) : (
                <>
                  {bannerImages.map((banner, index) => {
                    const imgElement = (
                      <img
                        src={banner.image}
                        alt={`Banner ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    );
                    return (
                      <div
                        key={index}
                        className={`absolute w-full h-full transition-opacity duration-500 ${
                          index === currentImageIndex
                            ? "opacity-100 pointer-events-auto"
                            : "opacity-0 pointer-events-none"
                        }`}
                      >
                        {banner.banner_url ? (
                          <a
                            href={banner.banner_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            tabIndex={index === currentImageIndex ? 0 : -1}
                            aria-label={`Banner link ${index + 1}`}
                            style={{
                              display: "block",
                              width: "100%",
                              height: "100%",
                            }}
                          >
                            {imgElement}
                          </a>
                        ) : (
                          imgElement
                        )}
                      </div>
                    );
                  })}
                  {bannerImages.length > 1 && (
                    <div className="absolute bottom-4 left-0 right-0 flex justify-center">
                      {bannerImages.map((_, index) => (
                        <button
                          key={index}
                          onClick={() => setCurrentImageIndex(index)}
                          className={`w-3 h-3 rounded-full mx-1 ${
                            index === currentImageIndex
                              ? "bg-white border border-gray-300"
                              : "bg-white/50 border border-gray-300"
                          } shadow-md`}
                          aria-label={`Go to image ${index + 1}`}
                        />
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Banner with carousel dots instead of buttons */}
        <div className="w-full relative mobilescreen:block lg:hidden md:block  xsl:h-[350px] xss:h-[250px]">
          <div className="relative w-full">
            {isLoading && <Loader />}
            {bannerImages.length === 0 ? (
              <img
                src={homepage_banner}
                alt="Banner"
                className="w-full h-[700px] md:h-[592px] xsl:h-[350px] xss:h-[250px] object-cover"
              />
            ) : (
              <>
                {bannerImages.map((banner, index) => {
                  const imgElement = (
                    <img
                      src={banner.image}
                      alt={`Banner ${index + 1}`}
                      className="w-full h-[700px] md:h-[592px] xsl:h-[350px] xss:h-[250px] object-cover"
                    />
                  );
                  return (
                    <div
                      key={index}
                      className={`absolute inset-0 w-full transition-opacity duration-500 ${
                        index === currentImageIndex
                          ? "opacity-100 pointer-events-auto"
                          : "opacity-0 pointer-events-none"
                      }`}
                    >
                      {banner.banner_url ? (
                        <a
                          href={banner.banner_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          tabIndex={index === currentImageIndex ? 0 : -1}
                          aria-label={`Banner link ${index + 1}`}
                          style={{
                            display: "block",
                            width: "100%",
                            height: "100%",
                          }}
                        >
                          {imgElement}
                        </a>
                      ) : (
                        imgElement
                      )}
                    </div>
                  );
                })}
              </>
            )}
          </div>

          {/* Empty div for proper spacing in case there are no API images */}
          {isLoading || bannerImages.length === 0 ? null : (
            <div className="h-[700px] md:h-[592px] mobilescreen:h-[480px] w-full invisible"></div>
          )}
        </div>
      </div>
      {/* Section 2: Cards using Grid */}
      <div className="relative top-[-70px] mobilescreen:top-[-50px] 2xl:w-[75%]  lg:w-[80%] laptop:w-[77.9%] laptopmain:w-[83%] laptopitm:w-[85%] md:w-[90%] mobilescreen:w-[95%]  mx-auto">
        {" "}
        {/* Indicator dots for all screen sizes */}
        <div className="mb-2">
          {bannerImages.length > 1 && (
            <div className="flex justify-center py-1">
              {bannerImages.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentImageIndex(index)}
                  className={`w-3 h-3 rounded-full mx-1 ${
                    index === currentImageIndex
                      ? "bg-[#29246D]"
                      : "bg-[#FFFFFF4D]"
                  } shadow-md`}
                  aria-label={`Go to image ${index + 1}`}
                />
              ))}
            </div>
          )}
        </div>
        <div className="grid 2xl:px-5 px-3 mobilescreen:px-[13px] extrasmall:grid-cols-3 xs:grid-cols-3 grid-cols-3 md:grid-cols-3 lg:grid-cols-3 2xl:gap-[67px] lg:gap-[40px] md:gap-[20px] mobilescreen:gap-[10px]">
          {/* Card Data */}
          {[
            {
              img: volunteer,
              number: statistics.volunteer_count
                ? `${statistics.volunteer_count}`
                : "0",
              text: t("COMMON.VOLUNTEER--"),
              borderColor: "border-primary-200",
              textColor: "text-primary-200",
            },
            {
              img: opportunities,
              number: statistics.volunteer_team_count
                ? `${statistics.volunteer_team_count}`
                : "0",
              text: t("COMMON.VOLUNTEER.TEAM"),
              borderColor: "border-primary-300",
              textColor: "text-primary-300",
            },
            {
              img: organizations,
              number: statistics.organization_count
                ? `${statistics.organization_count}`
                : "0",
              text: t("COMMON.ORGANIZATIONS"),
              borderColor: " border-primary-100",
              textColor: " text-primary-100 ",
            },
          ].map((item, index) => (
            <div
              key={index}
              className={` bg-white xs:pb-5 lg:p-3 xss:pb-6 md:p-3 sm:p-6 xss:p-3 p-3 rounded-lg shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)]
                    border-b-[7px] ${item.borderColor} text-center rounded-tl-none rounded-tr-[40px] xss:rounded-tr-[20px] rounded-bl-[40px] xss:rounded-bl-[20px] rounded-br-[40px] xss:rounded-br-[20px] flex flex-col items-center justify-center h-full`}
            >
              <div className="xss:h-[45px]">
                <img
                  src={item.img}
                  alt={item.text}
                  className="w-[75px] 2xl:h-[75px] lg:h-[50px] mobilescreen:w-[46px] xs:w-[40px] xs:h-[40px] mobilescreen:h-[41px] object-contain"
                />
              </div>
              <h2
                className={`lg:text-[40px] xss:text-base md:text-[40px] sm:text-[36px] font-bold ${item.textColor} mt-2`}
              >
                {item.number}
              </h2>
              <p className="xss:h-5  xss:mb-2 text-secondary-102 extrasmall:text-xs 2xl:text-[22px] lg:text-[20px] sm:text-[18px] md:text-[22px] xss:text-[12px] font-semibold pt-3 xss:pt-0 text-center">
                {item.text}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Banner;
