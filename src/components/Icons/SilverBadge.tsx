import React from "react";

interface SilverBadgeProps {
  width?: number;
  height?: number;
  className?: string;
}

const SilverBadge: React.FC<SilverBadgeProps> = ({
  width = 40,
  height = 40,
  className = "mobilescreen:w-[70px] mobilescreen:h-[70px]",
}) => {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 50 50"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <g opacity="0.1">
        <ellipse
          cx="21"
          cy="21"
          rx="21"
          ry="21"
          fill="#50C22B"
          style={{ mixBlendMode: "multiply" }}
        />
      </g>
      <g filter="url(#filter0_d_5737_3301)">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M13.3633 21H28.636V51.7909C28.636 52.5451 27.8329 53.0279 27.1669 52.6741L20.9996 49.3977L14.8324 52.6741C14.1664 53.0279 13.3633 52.5451 13.3633 51.7909V21Z"
          fill="#29246D"
        />
      </g>
      <ellipse
        style={{ mixBlendMode: "multiply" }}
        opacity="0.2"
        cx="21.0011"
        cy="22.9088"
        rx="19.0909"
        ry="19.0909"
        fill="#62CF3F"
      />
      <ellipse
        cx="21.0011"
        cy="20.9996"
        rx="19.0909"
        ry="19.0909"
        fill="url(#paint0_linear_5737_3301)"
      />
      <mask
        id="mask0_5737_3301"
        style={{ maskType: "luminance" }}
        maskUnits="userSpaceOnUse"
        x="1"
        y="1"
        width="40"
        height="40"
      >
        <ellipse
          cx="21.0011"
          cy="20.9996"
          rx="19.0909"
          ry="19.0909"
          fill="white"
        />
      </mask>
      <g mask="url(#mask0_5737_3301)">
        <path
          d="M2.38672 20.9995C2.38672 31.2795 10.7203 39.6132 21.0004 39.6132C31.2804 39.6132 39.614 31.2795 39.614 20.9995"
          stroke="#64788F"
        />
        <g style={{ mixBlendMode: "multiply" }} opacity="0.12">
          <path
            d="M33.4141 24.5817L44.6325 13.3633"
            stroke="#78A2A9"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
        <g style={{ mixBlendMode: "multiply" }} opacity="0.12">
          <path
            d="M28.6328 14.0822L39.8513 2.86377"
            stroke="#78A2A9"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
        <g style={{ mixBlendMode: "multiply" }} opacity="0.12">
          <path
            d="M-6.67969 32.218L4.53876 20.9995"
            stroke="#78A2A9"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
        <g style={{ mixBlendMode: "multiply" }} opacity="0.12">
          <path
            d="M35.3203 11.218L46.5388 -0.000488281"
            stroke="#78A2A9"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
        <g style={{ mixBlendMode: "multiply" }} opacity="0.12">
          <path
            d="M0 29.3542L11.2184 18.1357"
            stroke="#78A2A9"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
        <g style={{ mixBlendMode: "multiply" }} opacity="0.12">
          <path
            d="M16.2305 40.8088L27.4489 29.5903"
            stroke="#78A2A9"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
        <g style={{ mixBlendMode: "multiply" }} opacity="0.12">
          <path
            d="M31.5039 34.1271L42.7224 22.9087"
            stroke="#78A2A9"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
        <path
          d="M34.1622 34.1617C37.5306 30.7933 39.614 26.1399 39.614 20.9999C39.614 10.7198 31.2804 2.38623 21.0004 2.38623C10.7203 2.38623 2.38672 10.7198 2.38672 20.9999C2.38672 26.1399 4.47012 30.7933 7.83853 34.1617"
          stroke="#8B99AF"
          strokeLinecap="round"
        />
        <path
          opacity="0.4"
          d="M39.614 20.9999C39.614 10.7198 31.2804 2.38623 21.0004 2.38623C10.7203 2.38623 2.38672 10.7198 2.38672 20.9999"
          stroke="#CCD8EA"
          strokeLinecap="round"
        />
        <path
          opacity="0.2"
          d="M20.997 2.38623C17.5051 2.38623 14.2377 3.34778 11.4453 5.02056"
          stroke="white"
          strokeLinecap="round"
        />
        <path
          opacity="0.6"
          d="M17.6711 2.68262C16.7847 2.84259 15.9201 3.06532 15.082 3.34606"
          stroke="white"
          strokeLinecap="round"
        />
      </g>
      <g filter="url(#filter1_d_5737_3301)">
        <circle
          cx="21.0018"
          cy="20.9998"
          r="14.3182"
          fill="url(#paint1_linear_5737_3301)"
        />
        <circle
          cx="21.0018"
          cy="20.9998"
          r="14.8182"
          stroke="#64788F"
          strokeOpacity="0.06"
        />
      </g>
      <mask
        id="mask1_5737_3301"
        style={{ maskType: "luminance" }}
        maskUnits="userSpaceOnUse"
        x="6"
        y="6"
        width="30"
        height="30"
      >
        <circle cx="21.0018" cy="20.9998" r="14.3182" fill="white" />
      </mask>
      <g mask="url(#mask1_5737_3301)">
        <g style={{ mixBlendMode: "multiply" }} opacity="0.12">
          <path
            d="M28.6367 12.173L39.8552 0.95459"
            stroke="#78A2A9"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
        <g style={{ mixBlendMode: "multiply" }} opacity="0.12">
          <path
            d="M35.3242 9.30927L46.5427 -1.90918"
            stroke="#78A2A9"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
        <g style={{ mixBlendMode: "multiply" }} opacity="0.12">
          <path
            d="M0 27.446L11.2184 16.2275"
            stroke="#78A2A9"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
        <g style={{ mixBlendMode: "multiply" }} opacity="0.12">
          <path
            d="M16.2305 38.9001L27.4489 27.6816"
            stroke="#78A2A9"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
        <g style={{ mixBlendMode: "multiply" }} opacity="0.12">
          <path
            d="M33.4141 22.673L44.6325 11.4546"
            stroke="#78A2A9"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
        <path
          opacity="0.6"
          d="M21.001 7.15918C19.1244 7.15918 17.335 7.53266 15.7031 8.20934"
          stroke="white"
          strokeLinecap="round"
        />
      </g>
      <g filter="url(#filter2_d_5737_3301)">
        <path
          d="M15.5273 21.0005L20.9999 13.9644L26.4724 21.0005L20.9999 28.0366L15.5273 21.0005Z"
          fill="white"
        />
        <path
          d="M21 12.9644C21.3084 12.9644 21.5996 13.1067 21.7891 13.3501L27.2617 20.3862C27.5426 20.7473 27.5426 21.2536 27.2617 21.6147L21.7891 28.6509C21.5996 28.8943 21.3084 29.0366 21 29.0366C20.6916 29.0366 20.4004 28.8942 20.2109 28.6509L14.7383 21.6147C14.4574 21.2536 14.4574 20.7473 14.7383 20.3862L20.2109 13.3501L20.2861 13.2642C20.473 13.0736 20.7299 12.9644 21 12.9644Z"
          stroke="white"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </g>
      <g filter="url(#filter3_i_5737_3301)">
        <path
          d="M15.5273 21.0005L20.9999 13.9644L26.4724 21.0005L20.9999 28.0366L15.5273 21.0005Z"
          fill="url(#paint2_linear_5737_3301)"
        />
      </g>
      <defs>
        <filter
          id="filter0_d_5737_3301"
          x="11.3633"
          y="21"
          width="19.2734"
          height="35.7925"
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
            values="0 0 0 0 0.603922 0 0 0 0 0.713726 0 0 0 0 0.356863 0 0 0 0.2 0"
          />
          <feBlend
            mode="darken"
            in2="BackgroundImageFix"
            result="effect1_dropShadow_5737_3301"
          />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="effect1_dropShadow_5737_3301"
            result="shape"
          />
        </filter>
        <filter
          id="filter1_d_5737_3301"
          x="1.68359"
          y="2.68164"
          width="38.6367"
          height="38.6362"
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
          <feGaussianBlur stdDeviation="2" />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0.279884 0 0 0 0 0.409586 0 0 0 0 0.470833 0 0 0 0.2 0"
          />
          <feBlend
            mode="normal"
            in2="BackgroundImageFix"
            result="effect1_dropShadow_5737_3301"
          />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="effect1_dropShadow_5737_3301"
            result="shape"
          />
        </filter>
        <filter
          id="filter2_d_5737_3301"
          x="11.5273"
          y="10.9644"
          width="18.9453"
          height="22.0723"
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
            values="0 0 0 0 0.19669 0 0 0 0 0.27695 0 0 0 0 0.483333 0 0 0 0.2 0"
          />
          <feBlend
            mode="normal"
            in2="BackgroundImageFix"
            result="effect1_dropShadow_5737_3301"
          />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="effect1_dropShadow_5737_3301"
            result="shape"
          />
        </filter>
        <filter
          id="filter3_i_5737_3301"
          x="15.5273"
          y="13.9644"
          width="10.9453"
          height="15.0723"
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
            values="0 0 0 0 0.324977 0 0 0 0 0.428027 0 0 0 0 0.579167 0 0 0 0.4 0"
          />
          <feBlend
            mode="normal"
            in2="shape"
            result="effect1_innerShadow_5737_3301"
          />
        </filter>
        <linearGradient
          id="paint0_linear_5737_3301"
          x1="1.91016"
          y1="1.90869"
          x2="1.91016"
          y2="40.0905"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#ABB7CC" />
          <stop offset="1" stopColor="#76879C" />
        </linearGradient>
        <linearGradient
          id="paint1_linear_5737_3301"
          x1="6.68359"
          y1="6.68164"
          x2="6.68359"
          y2="35.318"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#C6D1E4" />
          <stop offset="1" stopColor="#A4B1C4" />
        </linearGradient>
        <linearGradient
          id="paint2_linear_5737_3301"
          x1="15.5273"
          y1="13.9644"
          x2="15.5273"
          y2="28.0366"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#A3B0C5" />
          <stop offset="1" stopColor="#7A8AA1" />
        </linearGradient>
      </defs>
    </svg>
  );
};

export default SilverBadge;
