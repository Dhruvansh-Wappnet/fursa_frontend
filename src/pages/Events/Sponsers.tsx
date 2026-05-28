import Carousel from "react-multi-carousel";

import sponsor1img from "../../assets/homepage/sponsor1.png";
import sponsor2img from "../../assets/homepage/sponsor2.png";
import sponsor3img from "../../assets/homepage/sponsor3.png";
import sponsor4img from "../../assets/homepage/sponsor4.png";
import sponsor5img from "../../assets/homepage/sponsor5.png";
import "react-multi-carousel/lib/styles.css";
import { useTranslation } from "react-i18next";
const sponsors = [
  { id: 1, src: sponsor1img, alt: "Sponsor 1" },
  { id: 2, src: sponsor2img, alt: "Sponsor 2" },
  { id: 3, src: sponsor3img, alt: "Sponsor 3" },
  { id: 4, src: sponsor4img, alt: "Sponsor 4" },
  { id: 5, src: sponsor5img, alt: "Sponsor 5" },
];

const responsive = {
  superLargeDesktop: {
    breakpoint: { max: 4000, min: 1200 },
    items: 2,
  },
  desktop: {
    breakpoint: { max: 1200, min: 768 },
    items: 2,
  },
  tablet: {
    breakpoint: { max: 768, min: 601 },
    items: 2,
  },
  tablet1: {
    breakpoint: { max: 600, min: 480 },
    items: 2,
  },
  mobile: {
    breakpoint: { max: 500, min: 400 }, // Fixed
    items: 2,
  },
  mobile1: {
    breakpoint: { max: 400, min: 320 },
    items: 1,
  },
};

const Sponsors = () => {
  const { t } = useTranslation();
  return (
    <div className="sponsors">
      <div className="mb-[25px] 2xl:mb-[50px] laptop:mb-[40px] lg:mb-[24px] md:mb-[30px]">
        <h2
          className="text-center 2xl:text-[32px] laptopmain:text-[28px] lg:text-[28px]  text-[28px] font-bold 
      text-primary-5   "
        >
          {t("COMMON.OPPORTUNITY_SPONSOR")}
        </h2>
      </div>
      <Carousel
        responsive={responsive}
        infinite
        autoPlay={true}
        autoPlaySpeed={1500}
        arrows={false}
        showDots
        removeArrowOnDeviceType={["tablet", "mobile"]}
      >
        {sponsors.map((sponsor) => (
          <div
            key={sponsor.id}
            className="mobilescreen:flex mobilescreen:justify-center"
          >
            <img
              src={sponsor.src}
              alt={sponsor.alt}
              className="lg:w-[177px] md:w-[177px] mobilescreen:w-[170px] mobilescreen:h-[75px] h-auto object-contain"
            />
          </div>
        ))}
      </Carousel>
    </div>
  );
};

export default Sponsors;
