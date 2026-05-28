import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useGetSponsorsQuery } from "../../services/authService";
import Title from "../../components/Title";

const Sponsors = () => {
  const { t } = useTranslation();
  const { data, isLoading } = useGetSponsorsQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });

  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [shouldScroll, setShouldScroll] = useState(false);

  // Adjust scroll speed
  const animationDuration = data?.data?.length ? data.data.length * 2 : 20;

  useEffect(() => {
    if (!containerRef.current || !contentRef.current) return;

    const containerWidth = containerRef.current.offsetWidth;
    const contentWidth = contentRef.current.scrollWidth;

    // Enable scrolling only if content is wider than container
    setShouldScroll(contentWidth > containerWidth);
  }, [data]);

  return (
    <div className="w-full relative 2xl:pb-[70px] lg:pb-[40px] mobilescreen:pb-[40px] pb-[40px] mx-auto 2xl:px-0 sponsors">
      <style>
        {`
          .marquee-container {
            width: 100%;
            overflow: hidden;
            white-space: nowrap;
            direction: ltr;
          }

          .marquee {
            display: inline-flex;
            animation: pingpong linear infinite;
            animation-direction: alternate;
          }

          @keyframes pingpong {
            0% {
              transform: translateX(0%);
            }
            100% {
              transform: translateX(calc(-100% + 100vw));
            }
          }

          @media (max-width: 768px) {
            .marquee {
              gap: 1rem;
            }
          }
        `}
      </style>

      <div className="mb-[25px] 2xl:mb-[50px] laptop:mb-[40px] lg:mb-[24px] md:mb-[30px]">
        <h2>
          <Title
            text={t("COMMON.FORSA.SPONSOR")}
            variant="default"
            hasMargin={false}
          />
        </h2>
      </div>

      {data?.data?.length > 0 ? (
        isLoading ? (
          <p className="text-center mb-5">{t("COMMON.LOADING")}</p>
        ) : (
          <div className="marquee-container overflow-hidden" ref={containerRef}>
            <div
              ref={contentRef}
              className={`flex flex-nowrap gap-6 items-center ${shouldScroll ? "marquee" : "justify-center"}`}
              style={shouldScroll ? { animationDuration: `${animationDuration}s` } : {}}
            >
              {data.data.map(
                (sponsor: { id: number; sponsor_logo: string; org_name: string }) => (
                  <div
                    key={`sponsor-${sponsor.id}`}
                    className="flex-shrink-0 flex justify-center items-center"
                    style={{ minWidth: "170px" }}
                  >
                    <img
                      src={sponsor.sponsor_logo}
                      alt={`${sponsor.org_name} logo`}
                      className="w-[170px] h-[90px] object-contain"
                    />
                  </div>
                )
              )}
            </div>
          </div>

        )
      ) : (
        <p className="text-center mb-5">{t("COMMON.NO_SPONSORS")}</p>
      )}
    </div>
  );
};

export default Sponsors;
