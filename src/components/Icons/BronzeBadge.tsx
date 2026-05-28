import React from "react";

interface BronzeBadgeProps {
  width?: number;
  height?: number;
  className?: string;
}

const BronzeBadge: React.FC<BronzeBadgeProps> = ({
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
          cx="24"
          cy="22"
          rx="21"
          ry="21"
          fill="#F3A02A"
          style={{ mixBlendMode: "multiply" }}
        />
      </g>
      <ellipse
        style={{ mixBlendMode: "multiply" }}
        opacity="0.2"
        cx="24.0011"
        cy="23.9088"
        rx="19.0909"
        ry="19.0909"
        fill="#F0BA6E"
      />
      <g filter="url(#filter0_d_5731_3090)">
        <ellipse
          cx="24.005"
          cy="21.9996"
          rx="19.0909"
          ry="19.0909"
          fill="url(#paint0_linear_5731_3090)"
        />
      </g>
      <mask
        id="mask0_5731_3090"
        style={{ maskType: "luminance" }}
        maskUnits="userSpaceOnUse"
        x="4"
        y="2"
        width="40"
        height="40"
      >
        <ellipse
          cx="24.005"
          cy="21.9996"
          rx="19.0909"
          ry="19.0909"
          fill="white"
        />
      </mask>
      <g mask="url(#mask0_5731_3090)">
        <path
          d="M5.39062 21.999C5.39062 32.279 13.7242 40.6126 24.0043 40.6126C34.2843 40.6126 42.6179 32.279 42.6179 21.999"
          stroke="#DA913B"
        />
        <path
          d="M37.168 35.1615C40.5364 31.7931 42.6198 27.1397 42.6198 21.9996C42.6198 19.1988 42.0011 16.5424 40.8931 14.1597"
          stroke="#E1A04B"
          strokeLinecap="round"
        />
        <path
          d="M38.6996 10.5742C35.2937 6.1999 29.9776 3.38623 24.0043 3.38623C13.7242 3.38623 5.39062 11.7198 5.39062 21.9999C5.39062 27.1399 7.47403 31.7933 10.8424 35.1617"
          stroke="#E1A04B"
          strokeLinecap="round"
        />
        <path
          opacity="0.6"
          d="M38.7044 10.5804C35.2987 6.20258 29.9803 3.38623 24.0042 3.38623C17.9941 3.38623 12.6493 6.23469 9.24609 10.6553"
          stroke="#FFC875"
          strokeLinecap="round"
        />
        <path
          opacity="0.8"
          d="M24.0048 3.38623C20.5129 3.38623 17.2455 4.34778 14.4531 6.02056"
          stroke="#FFECD0"
          strokeLinecap="round"
        />
        <g style={{ mixBlendMode: "multiply" }} opacity="0.2">
          <rect
            x="27.6641"
            y="26.445"
            width="9.45454"
            height="33.3182"
            rx="4.72727"
            transform="rotate(45 27.6641 26.445)"
            stroke="#EBB570"
            strokeWidth="2"
          />
        </g>
        <g style={{ mixBlendMode: "multiply" }} opacity="0.2">
          <path
            d="M28.3863 32.2487C29.0479 32.9106 29.0474 33.9838 28.3856 34.6456L9.92346 53.1077C9.26166 53.7695 8.18854 53.77 7.52662 53.1084C6.86472 52.4465 6.86472 51.3727 7.52662 50.7108L25.9887 32.2487C26.6506 31.5868 27.7244 31.5868 28.3863 32.2487Z"
            stroke="#EBB570"
            strokeWidth="2"
          />
        </g>
        <g style={{ mixBlendMode: "multiply" }} opacity="0.2">
          <path
            d="M6.11668 14.7477C10.6447 19.2757 10.6447 26.6171 6.11668 31.1451L1.65445 35.6073C-2.8736 40.1353 -10.2149 40.1354 -14.743 35.6073C-19.271 31.0793 -19.271 23.738 -14.743 19.2099L-10.2807 14.7477C-5.75271 10.2197 1.58864 10.2197 6.11668 14.7477Z"
            stroke="#EBB570"
            strokeWidth="2"
          />
        </g>
        <g style={{ mixBlendMode: "multiply" }} opacity="0.2">
          <rect
            x="41.0312"
            y="-4.10043"
            width="9.45454"
            height="33.3182"
            rx="4.72727"
            transform="rotate(45 41.0312 -4.10043)"
            stroke="#EBB570"
            strokeWidth="2"
          />
        </g>
        <g style={{ mixBlendMode: "multiply" }} opacity="0.2">
          <path
            d="M44.3745 -0.757625C45.0362 -0.0957038 45.0357 0.977419 44.3739 1.63922L23.2118 22.8013C22.55 23.4631 21.4768 23.4636 20.8149 22.802C20.153 22.1401 20.153 21.0664 20.8149 20.4045L41.977 -0.757625C42.6389 -1.41952 43.7126 -1.41952 44.3745 -0.757625Z"
            stroke="#EBB570"
            strokeWidth="2"
          />
        </g>
      </g>
      <g filter="url(#filter1_d_5731_3090)">
        <ellipse
          cx="24.0018"
          cy="21.9998"
          rx="14.3182"
          ry="14.3182"
          fill="url(#paint1_linear_5731_3090)"
        />
        <path
          d="M24.002 7.18164C32.1857 7.18174 38.8203 13.8162 38.8203 22C38.8202 30.1837 32.1857 36.8183 24.002 36.8184C15.8182 36.8184 9.18369 30.1838 9.18359 22C9.18359 13.8161 15.8181 7.18164 24.002 7.18164Z"
          stroke="#D78834"
          strokeOpacity="0.06"
        />
      </g>
      <mask
        id="mask1_5731_3090"
        style={{ maskType: "luminance" }}
        maskUnits="userSpaceOnUse"
        x="9"
        y="7"
        width="30"
        height="30"
      >
        <ellipse
          cx="24.0018"
          cy="21.9998"
          rx="14.3182"
          ry="14.3182"
          fill="white"
        />
      </mask>
      <g mask="url(#mask1_5731_3090)">
        <g style={{ mixBlendMode: "multiply" }} opacity="0.2">
          <path
            d="M8.02684 14.7472C12.5549 19.2752 12.5548 26.6166 8.02684 31.1446L3.5646 35.6068C-0.963446 40.1348 -8.30478 40.1349 -12.8328 35.6068C-17.3608 31.0788 -17.3608 23.7375 -12.8328 19.2094L-8.37059 14.7472C-3.84255 10.2192 3.4988 10.2192 8.02684 14.7472Z"
            stroke="#EBB570"
            strokeWidth="2"
          />
        </g>
        <g style={{ mixBlendMode: "multiply" }} opacity="0.2">
          <rect
            x="43.2578"
            y="-10.9505"
            width="9.45454"
            height="33.3182"
            rx="4.72727"
            transform="rotate(45 43.2578 -10.9505)"
            stroke="#EBB570"
            strokeWidth="2"
          />
        </g>
        <g style={{ mixBlendMode: "multiply" }} opacity="0.2">
          <rect
            x="28.625"
            y="24.5353"
            width="9.45454"
            height="33.3182"
            rx="4.72727"
            transform="rotate(45 28.625 24.5353)"
            stroke="#EBB570"
            strokeWidth="2"
          />
        </g>
        <g style={{ mixBlendMode: "multiply" }} opacity="0.2">
          <path
            d="M46.523 -7.84259C47.1846 -7.18066 47.1841 -6.10754 46.5223 -5.44574L28.0602 13.0164C27.3984 13.6782 26.3253 13.6787 25.6633 13.0171C25.0014 12.3552 25.0014 11.2814 25.6633 10.6195L44.1255 -7.84259C44.7873 -8.50448 45.8611 -8.50448 46.523 -7.84259Z"
            stroke="#EBB570"
            strokeWidth="2"
          />
        </g>
        <g style={{ mixBlendMode: "multiply" }} opacity="0.2">
          <path
            d="M29.0347 30.507C29.6963 31.1689 29.6958 32.2421 29.034 32.9039L10.5719 51.366C9.9101 52.0278 8.83697 52.0283 8.17505 51.3667C7.51316 50.7048 7.51316 49.631 8.17505 48.9691L26.6372 30.507C27.2991 29.8451 28.3728 29.8451 29.0347 30.507Z"
            stroke="#EBB570"
            strokeWidth="2"
          />
        </g>
        <path
          opacity="0.8"
          d="M23.9971 8.15918C22.1205 8.15918 20.3311 8.53266 18.6992 9.20934"
          stroke="#FFECD0"
          strokeLinecap="round"
        />
      </g>
      <g filter="url(#filter2_d_5731_3090)">
        <path
          d="M21.4545 18.8698L23.8888 15.3179L26.3231 18.8698L30.4534 20.0873L27.8275 23.5001L27.9459 27.8044L23.8888 26.3617L19.8317 27.8044L19.9501 23.5001L17.3242 20.0873L21.4545 18.8698Z"
          fill="white"
        />
        <path
          d="M23.8887 14.3179C24.2185 14.3179 24.5274 14.4804 24.7139 14.7524L26.9473 18.0112L30.7363 19.1284C31.0524 19.2217 31.3023 19.4645 31.4043 19.7778C31.5062 20.0914 31.447 20.4354 31.2461 20.6968L28.8369 23.8276L28.9453 27.7769C28.9544 28.1065 28.8009 28.4199 28.5342 28.6138C28.2675 28.8076 27.922 28.8569 27.6113 28.7466L23.8887 27.4224L20.167 28.7466C19.8564 28.857 19.5109 28.8074 19.2441 28.6138C18.9773 28.4199 18.823 28.1065 18.832 27.7769L18.9395 23.8276L16.5312 20.6968C16.3304 20.4354 16.2712 20.0913 16.373 19.7778C16.475 19.4645 16.725 19.2217 17.041 19.1284L20.8301 18.0112L23.0635 14.7524L23.1396 14.6558C23.3281 14.4425 23.6002 14.3179 23.8887 14.3179Z"
          stroke="white"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </g>
      <g filter="url(#filter3_i_5731_3090)">
        <path
          d="M21.4545 18.8698L23.8888 15.3179L26.3231 18.8698L30.4534 20.0873L27.8275 23.5001L27.9459 27.8044L23.8888 26.3617L19.8317 27.8044L19.9501 23.5001L17.3242 20.0873L21.4545 18.8698Z"
          fill="url(#paint2_linear_5731_3090)"
        />
      </g>
      <defs>
        <filter
          id="filter0_d_5731_3090"
          x="0.914062"
          y="0.908691"
          width="46.1836"
          height="46.1816"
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
          <feGaussianBlur stdDeviation="2" />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0.752941 0 0 0 0 0.266667 0 0 0 0 0.266667 0 0 0 0.2 0"
          />
          <feBlend
            mode="normal"
            in2="BackgroundImageFix"
            result="effect1_dropShadow_5731_3090"
          />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="effect1_dropShadow_5731_3090"
            result="shape"
          />
        </filter>
        <filter
          id="filter1_d_5731_3090"
          x="6.68359"
          y="5.68164"
          width="34.6367"
          height="34.6362"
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
            values="0 0 0 0 0.643137 0 0 0 0 0.301509 0 0 0 0 0.0196078 0 0 0 0.2 0"
          />
          <feBlend
            mode="normal"
            in2="BackgroundImageFix"
            result="effect1_dropShadow_5731_3090"
          />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="effect1_dropShadow_5731_3090"
            result="shape"
          />
        </filter>
        <filter
          id="filter2_d_5731_3090"
          x="13.3242"
          y="12.3179"
          width="21.1289"
          height="20.4868"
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
            values="0 0 0 0 0.643137 0 0 0 0 0.262856 0 0 0 0 0.0196078 0 0 0 0.2 0"
          />
          <feBlend
            mode="normal"
            in2="BackgroundImageFix"
            result="effect1_dropShadow_5731_3090"
          />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="effect1_dropShadow_5731_3090"
            result="shape"
          />
        </filter>
        <filter
          id="filter3_i_5731_3090"
          x="17.3242"
          y="15.3179"
          width="13.1289"
          height="13.4863"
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
            values="0 0 0 0 0.921569 0 0 0 0 0.447059 0 0 0 0 0.105882 0 0 0 0.4 0"
          />
          <feBlend
            mode="normal"
            in2="shape"
            result="effect1_innerShadow_5731_3090"
          />
        </filter>
        <linearGradient
          id="paint0_linear_5731_3090"
          x1="4.91406"
          y1="2.90869"
          x2="4.91406"
          y2="41.0905"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#F9C685" />
          <stop offset="1" stopColor="#DB963B" />
        </linearGradient>
        <linearGradient
          id="paint1_linear_5731_3090"
          x1="9.68359"
          y1="7.68164"
          x2="9.68359"
          y2="36.318"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#FDDA9D" />
          <stop offset="1" stopColor="#EFB35E" />
        </linearGradient>
        <linearGradient
          id="paint2_linear_5731_3090"
          x1="17.3242"
          y1="15.3179"
          x2="17.3242"
          y2="27.8044"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#FD9B41" />
          <stop offset="1" stopColor="#F48224" />
        </linearGradient>
      </defs>
    </svg>
  );
};

export default BronzeBadge;
