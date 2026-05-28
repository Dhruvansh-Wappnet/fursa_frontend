import React from "react";

interface GoldBadgeProps {
  width?: number;
  height?: number;
  className?: string;
}

const GoldBadge: React.FC<GoldBadgeProps> = ({
  width = 50,
  height = 50,
  className = "mobilescreen:w-[70px] mobilescreen:h-[70px]",
}) => {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 140 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <g opacity="0.1">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M71.9943 24.5336C73.8507 23.4618 76.1379 23.4618 77.9943 24.5336L117.2 47.1688C119.056 48.2406 120.2 50.2214 120.2 52.365V97.6353C120.2 99.7789 119.056 101.76 117.2 102.831L77.9943 125.467C76.1379 126.538 73.8507 126.538 71.9943 125.467L32.7891 102.831C30.9327 101.76 29.7891 99.7789 29.7891 97.6353L29.7891 52.365C29.7891 50.2214 30.9327 48.2406 32.7891 47.1688L71.9943 24.5336Z"
          fill="#5271FF"
          style={{ mixBlendMode: "multiply" }}
        />
      </g>
      <g filter="url(#filter0_d_2058_3136)">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M60.5625 68.75L89.43 85.4167L54.8451 145.319C54.468 145.973 53.5312 145.989 53.1313 145.35L44.0067 130.759L26.8084 130.152C26.0547 130.126 25.6005 129.306 25.9776 128.653L60.5625 68.75Z"
          fill="#FC9555"
        />
      </g>
      <mask
        id="mask0_2058_3136"
        style={{ maskType: "luminance" }}
        maskUnits="userSpaceOnUse"
        x="25"
        y="68"
        width="65"
        height="78"
      >
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M60.5625 68.75L89.43 85.4167L54.8451 145.319C54.468 145.973 53.5312 145.989 53.1313 145.35L44.0067 130.759L26.8084 130.152C26.0547 130.126 25.6005 129.306 25.9776 128.653L60.5625 68.75Z"
          fill="white"
        />
      </mask>
      <g mask="url(#mask0_2058_3136)">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M51.1094 101.784L65.5431 110.118L46.7931 142.593L32.3594 134.26L51.1094 101.784Z"
          fill="white"
        />
      </g>
      <g filter="url(#filter1_d_2058_3136)">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M89.4297 68.75L60.5622 85.4167L95.147 145.319C95.5241 145.973 96.461 145.989 96.8609 145.35L105.986 130.759L123.184 130.152C123.938 130.126 124.392 129.306 124.015 128.653L89.4297 68.75Z"
          fill="#FC9555"
        />
      </g>
      <mask
        id="mask1_2058_3136"
        style={{ maskType: "luminance" }}
        maskUnits="userSpaceOnUse"
        x="60"
        y="68"
        width="65"
        height="78"
      >
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M89.4297 68.75L60.5622 85.4167L95.147 145.319C95.5241 145.973 96.461 145.989 96.8609 145.35L105.986 130.759L123.184 130.152C123.938 130.126 124.392 129.306 124.015 128.653L89.4297 68.75Z"
          fill="white"
        />
      </mask>
      <g mask="url(#mask1_2058_3136)">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M98.8828 101.784L84.4491 110.118L103.199 142.593L117.633 134.26L98.8828 101.784Z"
          fill="white"
        />
      </g>
      <path
        style={{ mixBlendMode: "multiply" }}
        opacity="0.2"
        fillRule="evenodd"
        clipRule="evenodd"
        d="M72.9971 32.4046C74.2347 31.6901 75.7594 31.6901 76.9971 32.4046L114.494 54.0535C115.732 54.7681 116.494 56.0886 116.494 57.5176V100.815C116.494 102.245 115.732 103.565 114.494 104.28L76.9971 125.929C75.7595 126.643 74.2347 126.643 72.9971 125.929L35.5 104.28C34.2624 103.565 33.5 102.245 33.5 100.815L33.5 57.5176C33.5 56.0886 34.2624 54.7681 35.5 54.0535L72.9971 32.4046Z"
        fill="#5271FF"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M73.0026 28.2382C74.2402 27.5237 75.765 27.5237 77.0026 28.2382L114.5 49.8871C115.737 50.6017 116.5 51.9222 116.5 53.3512V96.6491C116.5 98.0782 115.737 99.3987 114.5 100.113L77.0026 121.762C75.765 122.477 74.2402 122.477 73.0026 121.762L35.5056 100.113C34.268 99.3987 33.5056 98.0782 33.5056 96.6491V53.3512C33.5056 51.9222 34.2679 50.6017 35.5056 49.8871L73.0026 28.2382Z"
        fill="url(#paint0_linear_2058_3136)"
        stroke="#FFF04D"
        strokeOpacity="0.4"
      />
      <mask
        id="mask2_2058_3136"
        style={{ maskType: "luminance" }}
        maskUnits="userSpaceOnUse"
        x="33"
        y="27"
        width="84"
        height="96"
      >
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M73.0026 28.2382C74.2402 27.5237 75.765 27.5237 77.0026 28.2382L114.5 49.8871C115.737 50.6017 116.5 51.9222 116.5 53.3512V96.6491C116.5 98.0782 115.737 99.3987 114.5 100.113L77.0026 121.762C75.765 122.477 74.2402 122.477 73.0026 121.762L35.5056 100.113C34.268 99.3987 33.5056 98.0782 33.5056 96.6491V53.3512C33.5056 51.9222 34.2679 50.6017 35.5056 49.8871L73.0026 28.2382Z"
          fill="white"
          stroke="white"
        />
      </mask>
      <g mask="url(#mask2_2058_3136)">
        <path
          d="M78.6481 30.3914C76.392 29.0889 73.6125 29.0889 71.3564 30.3914L38.1927 49.5385C35.9367 50.8411 34.5469 53.2482 34.5469 55.8533L34.5469 94.1475C34.5469 96.7525 35.9367 99.1597 38.1927 100.462L71.3564 119.609C73.6125 120.912 76.392 120.912 78.6481 119.609L111.812 100.462C114.068 99.1597 115.458 96.7525 115.458 94.1475V55.8533C115.458 53.2482 114.068 50.8411 111.812 49.5385L78.6481 30.3914Z"
          stroke="#F9B607"
          strokeLinecap="round"
        />
        <path
          d="M115.458 94.1475V55.8533C115.458 53.2482 114.068 50.8411 111.812 49.5385L78.6481 30.3914C76.392 29.0889 73.6125 29.0889 71.3564 30.3914L38.1927 49.5385C35.9367 50.8411 34.5469 53.2482 34.5469 55.8533L34.5469 94.1475"
          stroke="#FBC618"
          strokeLinecap="round"
        />
        <path
          opacity="0.6"
          d="M115.458 55.8533C115.458 53.2482 114.068 50.8411 111.812 49.5385L78.6481 30.3914C76.392 29.0889 73.6125 29.0889 71.3564 30.3914L38.1927 49.5385C35.9367 50.8411 34.5469 53.2482 34.5469 55.8533"
          stroke="#FFF24E"
          strokeLinecap="round"
        />
        <path
          opacity="0.4"
          d="M78.647 30.3914C76.3909 29.0889 73.6113 29.0889 71.3553 30.3914C71.3553 30.3914 60.3007 36.7738 54.7734 39.965"
          stroke="white"
          strokeLinecap="round"
        />
        <path
          d="M71.3534 30.3911C71.3534 30.3911 65.5029 33.7689 63.0625 35.1779"
          stroke="white"
          strokeLinecap="round"
        />
        <path
          opacity="0.4"
          d="M78.6484 119.609C82.5488 117.357 85.3124 115.762 86.9394 114.822"
          stroke="white"
          strokeLinecap="round"
        />
      </g>
      <g filter="url(#filter2_d_2058_3136)">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M73.9974 42.2439C74.6162 41.8866 75.3786 41.8866 75.9974 42.2439L102.865 57.7558C103.484 58.1131 103.865 58.7733 103.865 59.4879V90.5118C103.865 91.2263 103.484 91.8866 102.865 92.2439L75.9974 107.756C75.3786 108.113 74.6162 108.113 73.9974 107.756L47.1299 92.2439C46.5111 91.8866 46.1299 91.2263 46.1299 90.5118V59.4879C46.1299 58.7733 46.5111 58.1131 47.1299 57.7558L73.9974 42.2439Z"
          fill="url(#paint1_linear_2058_3136)"
        />
        <path
          d="M73.7471 41.811C74.5205 41.3645 75.4736 41.3645 76.2471 41.811L103.115 57.3228C103.889 57.7694 104.365 58.5947 104.365 59.4878V90.5122C104.365 91.4052 103.889 92.2307 103.115 92.6772L76.2471 108.189C75.4736 108.635 74.5205 108.635 73.7471 108.189L46.8799 92.6772C46.1065 92.2307 45.63 91.4052 45.6299 90.5122V59.4878C45.6299 58.5947 46.1064 57.7693 46.8799 57.3228L73.7471 41.811Z"
          stroke="#F5900D"
          strokeOpacity="0.1"
          style={{ mixBlendMode: "multiply" }}
        />
      </g>
      <mask
        id="mask3_2058_3136"
        style={{ maskType: "luminance" }}
        maskUnits="userSpaceOnUse"
        x="46"
        y="41"
        width="58"
        height="68"
      >
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M73.9974 42.2439C74.6162 41.8866 75.3786 41.8866 75.9974 42.2439L102.865 57.7558C103.484 58.1131 103.865 58.7733 103.865 59.4879V90.5118C103.865 91.2263 103.484 91.8866 102.865 92.2439L75.9974 107.756C75.3786 108.113 74.6162 108.113 73.9974 107.756L47.1299 92.2439C46.5111 91.8866 46.1299 91.2263 46.1299 90.5118V59.4879C46.1299 58.7733 46.5111 58.1131 47.1299 57.7558L73.9974 42.2439Z"
          fill="white"
        />
      </mask>
      <g mask="url(#mask3_2058_3136)">
        <g style={{ mixBlendMode: "multiply" }} opacity="0.3">
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M74.9974 74.9997L83.3307 41.6665H66.6641L74.9974 74.9997ZM74.9974 74.9997L92.675 45.537L104.46 57.3221L74.9974 74.9997ZM74.9974 74.9997L57.3197 45.537L45.5346 57.3221L74.9974 74.9997ZM74.9974 74.9997L108.331 66.6665V83.3332L74.9974 74.9997ZM74.9974 74.9997L104.46 92.6775L92.6751 104.463L74.9974 74.9997ZM74.9974 74.9997L83.3307 108.333H66.6641L74.9974 74.9997ZM74.9974 74.9997L57.3197 104.463L45.5346 92.6775L74.9974 74.9997ZM74.9974 74.9997L41.6641 83.3332V66.6665L74.9974 74.9997Z"
            fill="#FFD640"
          />
        </g>
        <path
          opacity="0.4"
          d="M101.261 58.0322L76.5602 43.7712C75.5933 43.213 74.4021 43.213 73.4352 43.7712C70.5302 45.4484 68.4718 46.6369 67.26 47.3365C64.7382 48.7925 62.6798 49.9809 61.0848 50.9017C58.3403 52.4863 54.2235 54.8631 48.7344 58.0322"
          stroke="white"
          strokeLinecap="round"
        />
        <path
          d="M73.433 43.771C70.528 45.4482 68.4696 46.6366 67.2578 47.3363"
          stroke="white"
          strokeLinecap="round"
        />
      </g>
      <g filter="url(#filter3_d_2058_3136)">
        <path
          d="M69.6864 67.6872L74.9993 59.9351L80.3122 67.6872L89.3268 70.3446L83.5958 77.793L83.8542 87.1875L74.9993 84.0387L66.1445 87.1875L66.4029 77.793L60.6719 70.3446L69.6864 67.6872Z"
          fill="white"
        />
        <path
          d="M74.999 58.9351C75.3288 58.9351 75.6378 59.0976 75.8242 59.3696L80.9355 66.8276L89.6094 69.3853C89.9257 69.4785 90.1764 69.722 90.2783 70.0356C90.3801 70.3493 90.3202 70.6933 90.1191 70.9546L84.6055 78.1206L84.8535 87.1597C84.8626 87.4893 84.7091 87.8027 84.4424 87.9966C84.1756 88.1904 83.8302 88.2398 83.5195 88.1294L74.999 85.0991L66.4795 88.1294C66.1687 88.2399 65.8235 88.1904 65.5566 87.9966C65.2898 87.8027 65.1355 87.4894 65.1445 87.1597L65.3926 78.1206L59.8789 70.9546C59.6778 70.6932 59.6188 70.3493 59.7207 70.0356C59.8226 69.7221 60.0725 69.4786 60.3887 69.3853L69.0615 66.8276L74.1748 59.3696L74.25 59.2729C74.4384 59.0597 74.7106 58.9351 74.999 58.9351Z"
          stroke="white"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </g>
      <g filter="url(#filter4_i_2058_3136)">
        <path
          d="M69.6864 67.6872L74.9993 59.9351L80.3122 67.6872L89.3268 70.3446L83.5958 77.793L83.8542 87.1875L74.9993 84.0387L66.1445 87.1875L66.4029 77.793L60.6719 70.3446L69.6864 67.6872Z"
          fill="url(#paint2_linear_2058_3136)"
        />
      </g>
      <g filter="url(#filter5_d_2058_3136)">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M95.6477 59.9584L94.5658 59.5316C93.904 59.2707 93.5792 58.5227 93.8402 57.861C93.9711 57.529 94.2338 57.2663 94.5658 57.1354L95.6477 56.7086C96.8954 56.2166 97.8831 55.2289 98.3751 53.9812L98.8019 52.8993C99.0628 52.2375 99.8108 51.9127 100.473 52.1737C100.804 52.3046 101.067 52.5673 101.198 52.8993L101.625 53.9812C102.117 55.2289 103.105 56.2166 104.352 56.7086L105.434 57.1354C106.096 57.3963 106.421 58.1443 106.16 58.806C106.029 59.138 105.766 59.4007 105.434 59.5316L104.352 59.9584C103.105 60.4504 102.117 61.4381 101.625 62.6858L101.198 63.7677C100.937 64.4295 100.189 64.7543 99.5275 64.4933C99.1955 64.3624 98.9328 64.0997 98.8019 63.7677L98.3751 62.6858C97.8831 61.4381 96.8954 60.4504 95.6477 59.9584Z"
          fill="white"
        />
      </g>
      <g filter="url(#filter6_d_2058_3136)">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M53.3511 92.7499L52.6298 92.4654C52.1886 92.2914 51.9721 91.7928 52.146 91.3516C52.2333 91.1303 52.4085 90.9552 52.6298 90.8679L53.3511 90.5834C54.1829 90.2554 54.8413 89.5969 55.1694 88.7651L55.4538 88.0438C55.6278 87.6027 56.1265 87.3861 56.5676 87.5601C56.7889 87.6474 56.9641 87.8226 57.0514 88.0438L57.3358 88.7651C57.6639 89.5969 58.3223 90.2554 59.1541 90.5834L59.8754 90.8679C60.3166 91.0419 60.5331 91.5406 60.3592 91.9817C60.2719 92.203 60.0967 92.3782 59.8754 92.4654L59.1541 92.7499C58.3223 93.078 57.6639 93.7364 57.3358 94.5682L57.0514 95.2895C56.8774 95.7306 56.3787 95.9472 55.9376 95.7732C55.7163 95.686 55.5411 95.5108 55.4538 95.2895L55.1694 94.5682C54.8413 93.7364 54.1829 93.078 53.3511 92.7499Z"
          fill="white"
        />
      </g>
      <g filter="url(#filter7_d_2058_3136)">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M50.6326 60.9585L50.2719 60.8162C50.0513 60.7292 49.9431 60.4799 50.0301 60.2593C50.0737 60.1487 50.1613 60.0611 50.2719 60.0174L50.6326 59.8752C51.0485 59.7112 51.3777 59.382 51.5417 58.9661L51.684 58.6054C51.7709 58.3848 52.0203 58.2766 52.2408 58.3636C52.3515 58.4072 52.4391 58.4948 52.4827 58.6054L52.625 58.9661C52.789 59.382 53.1182 59.7112 53.5341 59.8752L53.8947 60.0174C54.1153 60.1044 54.2236 60.3538 54.1366 60.5743C54.093 60.685 54.0054 60.7726 53.8947 60.8162L53.5341 60.9585C53.1182 61.1225 52.789 61.4517 52.625 61.8676L52.4827 62.2282C52.3957 62.4488 52.1464 62.5571 51.9258 62.4701C51.8152 62.4265 51.7276 62.3389 51.684 62.2282L51.5417 61.8676C51.3777 61.4517 51.0485 61.1225 50.6326 60.9585Z"
          fill="white"
        />
      </g>
      <g filter="url(#filter8_d_2058_3136)">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M94.6989 95.6044L94.1579 95.3911C93.827 95.2606 93.6646 94.8866 93.7951 94.5557C93.8605 94.3898 93.9919 94.2584 94.1579 94.1929L94.6989 93.9796C95.3227 93.7335 95.8165 93.2397 96.0626 92.6158L96.2759 92.0749C96.4064 91.744 96.7804 91.5816 97.1113 91.7121C97.2772 91.7775 97.4086 91.9089 97.4741 92.0749L97.6874 92.6158C97.9335 93.2397 98.4273 93.7335 99.0511 93.9796L99.5921 94.1929C99.923 94.3234 100.085 94.6974 99.9549 95.0283C99.8895 95.1942 99.7581 95.3256 99.5921 95.3911L99.0511 95.6044C98.4273 95.8505 97.9335 96.3443 97.6874 96.9681L97.4741 97.5091C97.3436 97.84 96.9696 98.0024 96.6387 97.8719C96.4728 97.8065 96.3414 97.6751 96.2759 97.5091L96.0626 96.9681C95.8165 96.3443 95.3227 95.8505 94.6989 95.6044Z"
          fill="white"
        />
      </g>
      <defs>
        <filter
          id="filter0_d_2058_3136"
          x="23.8438"
          y="68.75"
          width="67.5859"
          height="81.0693"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feColorMatrix
            in="SourceAlpha"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            result="hardAlpha"
          />
          <feOffset dy="2" />
          <feGaussianBlur stdDeviation="1" />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0.333333 0 0 0 0 0.615373 0 0 0 0 0.819608 0 0 0 0.2 0"
          />
          <feBlend
            mode="darken"
            in2="BackgroundImageFix"
            result="effect1_dropShadow_2058_3136"
          />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="effect1_dropShadow_2058_3136"
            result="shape"
          />
        </filter>
        <filter
          id="filter1_d_2058_3136"
          x="58.5625"
          y="68.75"
          width="67.5859"
          height="81.0693"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feColorMatrix
            in="SourceAlpha"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            result="hardAlpha"
          />
          <feOffset dy="2" />
          <feGaussianBlur stdDeviation="1" />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0.333333 0 0 0 0 0.615373 0 0 0 0 0.819608 0 0 0 0.2 0"
          />
          <feBlend
            mode="darken"
            in2="BackgroundImageFix"
            result="effect1_dropShadow_2058_3136"
          />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="effect1_dropShadow_2058_3136"
            result="shape"
          />
        </filter>
        <filter
          id="filter2_d_2058_3136"
          x="43.1328"
          y="39.9761"
          width="63.7344"
          height="72.0479"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feColorMatrix
            in="SourceAlpha"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            result="hardAlpha"
          />
          <feOffset dy="1" />
          <feGaussianBlur stdDeviation="1" />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0.927721 0 0 0 0 0.665867 0 0 0 0 0.0535899 0 0 0 0.4 0"
          />
          <feBlend
            mode="normal"
            in2="BackgroundImageFix"
            result="effect1_dropShadow_2058_3136"
          />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="effect1_dropShadow_2058_3136"
            result="shape"
          />
        </filter>
        <filter
          id="filter3_d_2058_3136"
          x="56.6719"
          y="56.9351"
          width="36.6562"
          height="35.2524"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feColorMatrix
            in="SourceAlpha"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            result="hardAlpha"
          />
          <feOffset dy="1" />
          <feGaussianBlur stdDeviation="1" />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0.996078 0 0 0 0 0.733333 0 0 0 0 0.105882 0 0 0 1 0"
          />
          <feBlend
            mode="normal"
            in2="BackgroundImageFix"
            result="effect1_dropShadow_2058_3136"
          />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="effect1_dropShadow_2058_3136"
            result="shape"
          />
        </filter>
        <filter
          id="filter4_i_2058_3136"
          x="60.6719"
          y="59.9351"
          width="28.6562"
          height="28.2524"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="BackgroundImageFix"
            result="shape"
          />
          <feColorMatrix
            in="SourceAlpha"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            result="hardAlpha"
          />
          <feOffset dy="1" />
          <feGaussianBlur stdDeviation="0.5" />
          <feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1" />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 1 0 0 0 0 0.634454 0 0 0 0 0 0 0 0 0.4 0"
          />
          <feBlend
            mode="normal"
            in2="shape"
            result="effect1_innerShadow_2058_3136"
          />
        </filter>
        <filter
          id="filter5_d_2058_3136"
          x="91.75"
          y="50.0835"
          width="16.5"
          height="16.5"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feColorMatrix
            in="SourceAlpha"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            result="hardAlpha"
          />
          <feOffset />
          <feGaussianBlur stdDeviation="1" />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 1 0 0 0 0 0.94902 0 0 0 0 0.305882 0 0 0 1 0"
          />
          <feBlend
            mode="normal"
            in2="BackgroundImageFix"
            result="effect1_dropShadow_2058_3136"
          />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="effect1_dropShadow_2058_3136"
            result="shape"
          />
        </filter>
        <filter
          id="filter6_d_2058_3136"
          x="50.0859"
          y="85.5"
          width="12.3359"
          height="12.3335"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feColorMatrix
            in="SourceAlpha"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            result="hardAlpha"
          />
          <feOffset />
          <feGaussianBlur stdDeviation="1" />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 1 0 0 0 0 0.94902 0 0 0 0 0.305882 0 0 0 1 0"
          />
          <feBlend
            mode="normal"
            in2="BackgroundImageFix"
            result="effect1_dropShadow_2058_3136"
          />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="effect1_dropShadow_2058_3136"
            result="shape"
          />
        </filter>
        <filter
          id="filter7_d_2058_3136"
          x="48"
          y="56.3335"
          width="8.16406"
          height="8.1665"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feColorMatrix
            in="SourceAlpha"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            result="hardAlpha"
          />
          <feOffset />
          <feGaussianBlur stdDeviation="1" />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 1 0 0 0 0 0.94902 0 0 0 0 0.305882 0 0 0 1 0"
          />
          <feBlend
            mode="normal"
            in2="BackgroundImageFix"
            result="effect1_dropShadow_2058_3136"
          />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="effect1_dropShadow_2058_3136"
            result="shape"
          />
        </filter>
        <filter
          id="filter8_d_2058_3136"
          x="91.75"
          y="89.667"
          width="10.25"
          height="10.25"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feColorMatrix
            in="SourceAlpha"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            result="hardAlpha"
          />
          <feOffset />
          <feGaussianBlur stdDeviation="1" />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 1 0 0 0 0 0.94902 0 0 0 0 0.305882 0 0 0 1 0"
          />
          <feBlend
            mode="normal"
            in2="BackgroundImageFix"
            result="effect1_dropShadow_2058_3136"
          />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="effect1_dropShadow_2058_3136"
            result="shape"
          />
        </filter>
        <linearGradient
          id="paint0_linear_2058_3136"
          x1="27.0859"
          y1="27.0835"
          x2="27.0859"
          y2="122.917"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#FDE046" />
          <stop offset="1" stopColor="#F9B800" />
        </linearGradient>
        <linearGradient
          id="paint1_linear_2058_3136"
          x1="41.6641"
          y1="41.6665"
          x2="41.6641"
          y2="108.333"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#FFF550" />
          <stop offset="1" stopColor="#FFD541" />
        </linearGradient>
        <linearGradient
          id="paint2_linear_2058_3136"
          x1="59.9345"
          y1="59.9351"
          x2="59.9345"
          y2="90.0646"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#FFE674" />
          <stop offset="1" stopColor="#FCA50E" />
        </linearGradient>
      </defs>
    </svg>
  );
};

export default GoldBadge;
