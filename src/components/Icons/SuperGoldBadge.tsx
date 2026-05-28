import React from "react";

interface SuperGoldBadgeProps {
  width?: number;
  height?: number;
  className?: string;
}

const SuperGoldBadge: React.FC<SuperGoldBadgeProps> = ({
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
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M19.0031 1.11658C20.8595 0.044778 23.1467 0.0447767 25.0031 1.11658L38.8148 9.09081C40.6712 10.1626 41.8148 12.1434 41.8148 14.287V30.2355C41.8148 32.3791 40.6712 34.3598 38.8148 35.4316L25.0031 43.4059C23.1467 44.4777 20.8595 44.4777 19.0031 43.4059L5.1914 35.4316C3.335 34.3598 2.19141 32.3791 2.19141 30.2355L2.19141 14.287C2.19141 12.1434 3.33499 10.1626 5.19139 9.09082L19.0031 1.11658Z"
          fill="#7705A4"
          style={{ mixBlendMode: "multiply" }}
        />
      </g>
      <g filter="url(#filter0_d_5731_3226)">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M9.21484 19.521H23.8235V47.1205C23.8235 47.8639 23.0412 48.3474 22.3763 48.0149L16.5192 45.0864L10.6621 48.0149C9.99716 48.3474 9.21484 47.8639 9.21484 47.1205V19.521Z"
          fill="#5271FF"
        />
      </g>
      <g filter="url(#filter1_d_5731_3226)">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M20.1641 19.521H34.7728V47.1205C34.7728 47.8639 33.9904 48.3474 33.3255 48.0149L27.4684 45.0864L21.6113 48.0149C20.9464 48.3474 20.1641 47.8639 20.1641 47.1205V19.521Z"
          fill="#5271FF"
        />
      </g>
      <g filter="url(#filter2_d_5731_3226)">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M14.6914 24.0869H29.3001V51.6864C29.3001 52.4298 28.5178 52.9133 27.8529 52.5809L21.9958 49.6523L16.1386 52.5809C15.4737 52.9133 14.6914 52.4298 14.6914 51.6864V24.0869Z"
          fill="white"
        />
      </g>
      <mask
        id="mask0_5731_3226"
        style={{ maskType: "luminance" }}
        maskUnits="userSpaceOnUse"
        x="14"
        y="24"
        width="16"
        height="29"
      >
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M14.6914 24.0869H29.3001V51.6864C29.3001 52.4298 28.5178 52.9133 27.8529 52.5809L21.9958 49.6523L16.1386 52.5809C15.4737 52.9133 14.6914 52.4298 14.6914 51.6864V24.0869Z"
          fill="white"
        />
      </mask>
      <g mask="url(#mask0_5731_3226)">
        <rect
          x="18.3438"
          y="24.0869"
          width="7.30435"
          height="29.2176"
          fill="#8E75FF"
        />
      </g>
      <path
        style={{ mixBlendMode: "multiply" }}
        opacity="0.2"
        fillRule="evenodd"
        clipRule="evenodd"
        d="M20.0029 4.24206C21.2405 3.52752 22.7653 3.52752 24.0029 4.24206L38.1895 12.4327C39.4271 13.1472 40.1895 14.4677 40.1895 15.8968V32.2781C40.1895 33.7072 39.4271 35.0277 38.1895 35.7422L24.003 43.9329C22.7653 44.6474 21.2405 44.6474 20.0029 43.9329L5.8164 35.7422C4.5788 35.0277 3.81641 33.7072 3.81641 32.2781L3.81641 15.8968C3.81641 14.4677 4.5788 13.1472 5.8164 12.4327L20.0029 4.24206Z"
        fill="#7705A4"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M38.427 10.156C38.427 9.74706 38.6759 9.37935 39.0556 9.22749L42.1694 7.98197C42.5635 7.82432 42.9922 8.11457 42.9922 8.53905V22.4976C42.9922 22.9065 42.7432 23.2742 42.3636 23.4261L38.427 25.0008V10.156Z"
        fill="url(#paint0_linear_5731_3226)"
        stroke="url(#paint1_linear_5731_3226)"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <mask
        id="mask1_5731_3226"
        style={{ maskType: "luminance" }}
        maskUnits="userSpaceOnUse"
        x="37"
        y="7"
        width="7"
        height="19"
      >
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M38.427 10.156C38.427 9.74706 38.6759 9.37935 39.0556 9.22749L42.1694 7.98197C42.5635 7.82432 42.9922 8.11457 42.9922 8.53905V22.4976C42.9922 22.9065 42.7432 23.2742 42.3636 23.4261L38.427 25.0008V10.156Z"
          fill="white"
          stroke="white"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </mask>
      <g mask="url(#mask1_5731_3226)">
        <g
          style={{ mixBlendMode: "multiply" }}
          opacity="0.6"
          filter="url(#filter3_i_5731_3226)"
        >
          <path
            d="M38.8849 15.7174L44.0822 13.5519C44.315 13.4549 44.425 13.1876 44.328 12.9549C44.2311 12.7221 43.9638 12.6121 43.7311 12.7091L38.2528 14.9917C38.0827 15.0626 38.8849 15.7174 38.8849 15.7174Z"
            fill="#FABC10"
          />
        </g>
        <g
          style={{ mixBlendMode: "multiply" }}
          opacity="0.6"
          filter="url(#filter4_i_5731_3226)"
        >
          <path
            d="M38.8849 21.1964L44.0822 19.0309C44.315 18.9339 44.425 18.6666 44.328 18.4339C44.2311 18.2012 43.9638 18.0911 43.7311 18.1881L38.2528 20.4707C38.0827 20.5416 38.8849 21.1964 38.8849 21.1964Z"
            fill="#FABC10"
          />
        </g>
        <g opacity="0.04">
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M24.993 1.11658C23.1366 0.044778 20.8494 0.0447767 18.993 1.11658L5.18129 9.09081C3.32489 10.1626 2.1813 12.1434 2.1813 14.287V30.2355C2.1813 32.3791 3.32489 34.3598 5.18129 35.4316L18.993 43.4059C20.8494 44.4777 23.1366 44.4777 24.993 43.4059L38.8047 35.4316C40.6611 34.3598 41.8047 32.3791 41.8047 30.2355L41.8047 14.287C41.8047 12.1434 40.6611 10.1626 38.8047 9.09082L24.993 1.11658Z"
            fill="#7705A4"
            style={{ mixBlendMode: "multiply" }}
          />
        </g>
      </g>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M5.56522 10.156C5.56522 9.74706 5.31627 9.37935 4.93661 9.22749L1.82283 7.98197C1.42872 7.82432 1 8.11457 1 8.53905V22.4976C1 22.9065 1.24895 23.2742 1.62861 23.4261L5.56522 25.0008V10.156Z"
        fill="url(#paint2_linear_5731_3226)"
        stroke="url(#paint3_linear_5731_3226)"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <mask
        id="mask2_5731_3226"
        style={{ maskType: "luminance" }}
        maskUnits="userSpaceOnUse"
        x="0"
        y="7"
        width="7"
        height="19"
      >
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M5.56522 10.156C5.56522 9.74706 5.31627 9.37935 4.93661 9.22749L1.82283 7.98197C1.42872 7.82432 1 8.11457 1 8.53905V22.4976C1 22.9065 1.24895 23.2742 1.62861 23.4261L5.56522 25.0008V10.156Z"
          fill="white"
          stroke="white"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </mask>
      <g mask="url(#mask2_5731_3226)">
        <g
          style={{ mixBlendMode: "multiply" }}
          opacity="0.6"
          filter="url(#filter5_i_5731_3226)"
        >
          <path
            d="M5.10729 15.7174L-0.0900382 13.5519C-0.322774 13.4549 -0.432831 13.1876 -0.335858 12.9549C-0.238885 12.7221 0.0283969 12.6121 0.261132 12.7091L5.73939 14.9917C5.90951 15.0626 5.10729 15.7174 5.10729 15.7174Z"
            fill="#FABC10"
          />
        </g>
        <g
          style={{ mixBlendMode: "multiply" }}
          opacity="0.6"
          filter="url(#filter6_i_5731_3226)"
        >
          <path
            d="M5.10729 21.1964L-0.0900382 19.0309C-0.322774 18.9339 -0.432831 18.6666 -0.335858 18.4339C-0.238885 18.2012 0.0283969 18.0911 0.261132 18.1881L5.73939 20.4707C5.90951 20.5416 5.10729 21.1964 5.10729 21.1964Z"
            fill="#FABC10"
          />
        </g>
        <g opacity="0.04">
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M18.9953 1.11658C20.8517 0.0447781 23.1389 0.0447764 24.9953 1.11658L38.807 9.09081C40.6634 10.1626 41.807 12.1434 41.807 14.287V30.2355C41.807 32.3791 40.6634 34.3598 38.807 35.4316L24.9953 43.4059C23.1389 44.4777 20.8517 44.4777 18.9953 43.4059L5.18358 35.4316C3.32719 34.3598 2.18359 32.3791 2.18359 30.2355L2.18359 14.287C2.18359 12.1434 3.32718 10.1626 5.18358 9.09082L18.9953 1.11658Z"
            fill="#7705A4"
            style={{ mixBlendMode: "multiply" }}
          />
        </g>
      </g>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M34.7801 5.32652C34.7801 4.66214 34.1442 4.18248 33.5053 4.365L21.9975 7.65299L10.4896 4.365C9.85075 4.18248 9.21484 4.66214 9.21484 5.32652V18.5226C9.21484 19.0749 9.66256 19.5226 10.2148 19.5226H33.7801C34.3323 19.5226 34.7801 19.0749 34.7801 18.5226V5.32652Z"
        fill="url(#paint4_linear_5731_3226)"
        stroke="url(#paint5_linear_5731_3226)"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M20 2.41496C21.2376 1.70043 22.7624 1.70043 24 2.41497L38.1865 10.6056C39.4241 11.3201 40.1865 12.6407 40.1865 14.0697V30.451C40.1865 31.8801 39.4241 33.2006 38.1865 33.9151L24 42.1058C22.7624 42.8203 21.2376 42.8203 20 42.1058L5.81346 33.9151C4.57586 33.2006 3.81347 31.8801 3.81347 30.451V14.0697C3.81347 12.6407 4.57586 11.3201 5.81346 10.6056L20 2.41496Z"
        fill="url(#paint6_linear_5731_3226)"
        stroke="#FFF04D"
        strokeOpacity="0.4"
      />
      <g
        style={{ mixBlendMode: "multiply" }}
        opacity="0.8"
        filter="url(#filter7_i_5731_3226)"
      >
        <path
          d="M20.612 4.91918C21.4686 4.42399 22.5247 4.42416 23.3815 4.91918L36.3053 12.3899C37.1618 12.8851 37.6898 13.8001 37.6901 14.7903V20.1731L38.7096 21.7053C38.9331 22.041 38.9331 22.478 38.7096 22.8137L37.6901 24.345V29.7317C37.6899 30.7219 37.1618 31.6368 36.3053 32.1321L23.3815 39.6028C22.5247 40.0979 21.4687 40.098 20.612 39.6028L7.68813 32.1321C6.83191 31.6367 6.30351 30.7218 6.30336 29.7317V24.343L5.28481 22.8137C5.06132 22.478 5.06131 22.041 5.28481 21.7053L6.30336 20.175V14.7903C6.30361 13.8002 6.83186 12.8851 7.68813 12.3899L20.612 4.91918ZM22.9176 5.71996C22.3466 5.39022 21.6429 5.39013 21.0719 5.71996L8.14809 13.1907C7.57707 13.5208 7.22532 14.1311 7.22524 14.7912V20.1819L8.23891 21.7053C8.46244 22.041 8.46244 22.478 8.23891 22.8137L7.22524 24.3362V29.7317C7.22524 30.3919 7.57712 31.002 8.14809 31.3323L21.0719 38.803C21.6429 39.1329 22.3466 39.1329 22.9176 38.803L35.8414 31.3323C36.4126 31.0021 36.7643 30.392 36.7643 29.7317V24.3284L35.7555 22.8137C35.5321 22.4781 35.5321 22.0409 35.7555 21.7053L36.7643 20.1897V14.7912C36.7642 14.131 36.4125 13.5208 35.8414 13.1907L22.9176 5.71996Z"
          fill="#FABC10"
        />
      </g>
      <path
        d="M23.5935 2.71037C22.6047 2.13951 21.3865 2.13951 20.3978 2.71037L5.86345 11.1018C4.87471 11.6727 4.26562 12.7277 4.26562 13.8694L4.26563 30.6523C4.26562 31.794 4.87471 32.849 5.86345 33.4198L20.3978 41.8113C21.3865 42.3821 22.6047 42.3821 23.5935 41.8113L38.1278 33.4198C39.1166 32.849 39.7257 31.794 39.7257 30.6523V13.8694C39.7257 12.7277 39.1166 11.6727 38.1278 11.1018L23.5935 2.71037Z"
        stroke="#F9B307"
      />
      <path
        opacity="0.4"
        d="M23.6016 41.8112C25.3109 40.8243 26.5221 40.125 27.2352 39.7134"
        stroke="white"
        strokeLinecap="round"
      />
      <path
        d="M39.7257 30.6523V13.8694C39.7257 12.7277 39.1166 11.6727 38.1278 11.1018L23.5935 2.71037C22.6047 2.13951 21.3865 2.13951 20.3978 2.71037L5.86345 11.1018C4.87471 11.6727 4.26562 12.7277 4.26562 13.8694L4.26563 30.6523"
        stroke="#FAC00E"
        strokeLinecap="round"
      />
      <path
        opacity="0.6"
        d="M39.7257 13.8694C39.7257 12.7277 39.1166 11.6727 38.1278 11.1018L23.5935 2.71037C22.6047 2.13951 21.3865 2.13951 20.3978 2.71037L5.86345 11.1018C4.87471 11.6727 4.26562 12.7277 4.26562 13.8694"
        stroke="#FDDB3D"
        strokeLinecap="round"
      />
      <path
        opacity="0.6"
        d="M23.5956 2.71037C22.6069 2.13951 21.3887 2.13951 20.4 2.71037C20.4 2.71037 15.5552 5.50752 13.1328 6.9061"
        stroke="white"
        strokeLinecap="round"
      />
      <path
        d="M20.407 2.71045C20.407 2.71045 17.843 4.19082 16.7734 4.80832"
        stroke="white"
        strokeLinecap="round"
      />
      <g filter="url(#filter8_d_5731_3226)">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M20.9993 8.22921C21.6181 7.87194 22.3805 7.87194 22.9993 8.22921L33.6508 14.3789C34.2696 14.7362 34.6508 15.3964 34.6508 16.1109V28.4103C34.6508 29.1249 34.2696 29.7851 33.6508 30.1424L22.9993 36.2921C22.3805 36.6493 21.6181 36.6493 20.9993 36.2921L10.3478 30.1424C9.72902 29.7851 9.34782 29.1249 9.34782 28.4103V16.1109C9.34782 15.3964 9.72902 14.7362 10.3478 14.3789L20.9993 8.22921Z"
          fill="url(#paint7_linear_5731_3226)"
        />
        <path
          d="M20.749 7.79639C21.5225 7.34983 22.4755 7.34989 23.249 7.79639L33.9004 13.9458C34.6739 14.3924 35.1504 15.2177 35.1504 16.1108V28.4106C35.1503 29.3037 34.6738 30.1292 33.9004 30.5757L23.249 36.7251C22.4756 37.1715 21.5224 37.1716 20.749 36.7251L10.0977 30.5757C9.32425 30.1292 8.84777 29.3037 8.84766 28.4106V16.1108C8.84769 15.2177 9.32424 14.3924 10.0977 13.9458L20.749 7.79639Z"
          stroke="#F5900D"
          strokeOpacity="0.1"
          style={{ mixBlendMode: "multiply" }}
        />
      </g>
      <mask
        id="mask3_5731_3226"
        style={{ maskType: "luminance" }}
        maskUnits="userSpaceOnUse"
        x="9"
        y="7"
        width="26"
        height="30"
      >
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M20.9993 8.22921C21.6181 7.87194 22.3805 7.87194 22.9993 8.22921L33.6508 14.3789C34.2696 14.7362 34.6508 15.3964 34.6508 16.1109V28.4103C34.6508 29.1249 34.2696 29.7851 33.6508 30.1424L22.9993 36.2921C22.3805 36.6493 21.6181 36.6493 20.9993 36.2921L10.3478 30.1424C9.72902 29.7851 9.34782 29.1249 9.34782 28.4103V16.1109C9.34782 15.3964 9.72902 14.7362 10.3478 14.3789L20.9993 8.22921Z"
          fill="white"
        />
      </mask>
      <g mask="url(#mask3_5731_3226)">
        <g style={{ mixBlendMode: "multiply" }} opacity="0.3">
          <path
            d="M22.002 22.2573L22.0029 22.2593H22.0049L29.752 9.34814L34.917 14.5132L22.0049 22.2593L36.6094 18.6089V25.9126L22.0059 22.2622L22.0068 22.2642L34.9121 30.0073L29.7471 35.1724L22.0098 22.2778L25.6582 36.8696H18.3535L22.0039 22.2671L22.001 22.2632L14.2559 35.1733L9.09082 30.0083L22 22.2622V22.2603L22.001 22.2593L22.002 22.2603V22.2593H22.001L22 22.2583L9.09082 14.5132L14.2559 9.34814L21.999 22.2524L18.3496 7.65186H25.6543L22.002 22.2573ZM22 22.2603L7.39062 25.9126V18.6079L22 22.2603Z"
            fill="#FFD640"
          />
        </g>
        <path
          opacity="0.4"
          d="M33.5165 14.8247L22.6911 8.5746C22.2673 8.32995 21.7453 8.32995 21.3215 8.5746C20.0483 9.30967 19.1462 9.83051 18.6152 10.1371C17.5099 10.7752 16.6078 11.2961 15.9088 11.6996C14.706 12.3941 12.9017 13.4358 10.4961 14.8247"
          stroke="white"
          strokeLinecap="round"
        />
        <path
          opacity="0.4"
          d="M33.5192 29.6655L22.6938 35.9156C22.27 36.1603 21.748 36.1603 21.3242 35.9156"
          stroke="white"
          strokeLinecap="round"
        />
        <path
          d="M21.3235 8.57373C20.0504 9.3088 19.1483 9.82964 18.6172 10.1363"
          stroke="white"
          strokeLinecap="round"
        />
      </g>
      <g filter="url(#filter9_d_5731_3226)">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M21.9958 14.0439L29.3001 22.2614L21.9958 30.4788L14.6914 22.2614L21.9958 14.0439Z"
          fill="white"
        />
        <path
          d="M21.9961 13.0439C22.2816 13.044 22.5535 13.1665 22.7432 13.3799L30.0479 21.5967C30.3846 21.9755 30.3845 22.5469 30.0479 22.9258L22.7432 31.1436C22.5535 31.3568 22.2815 31.4784 21.9961 31.4785C21.7105 31.4785 21.4378 31.357 21.248 31.1436L13.9443 22.9258C13.6076 22.5469 13.6076 21.9756 13.9443 21.5967L21.248 13.3799C21.4378 13.1664 21.7105 13.0439 21.9961 13.0439Z"
          stroke="white"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </g>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M21.9958 14.0439L29.3001 22.2614H14.6914L21.9958 14.0439Z"
        fill="url(#paint8_linear_5731_3226)"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M21.9958 30.4792L29.3001 22.2617H14.6914L21.9958 30.4792Z"
        fill="url(#paint9_linear_5731_3226)"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M21.9944 14.0439L18.4727 22.2614H25.5161L21.9944 14.0439Z"
        fill="url(#paint10_linear_5731_3226)"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M21.9944 30.4792L18.4727 22.2617H25.5161L21.9944 30.4792Z"
        fill="url(#paint11_linear_5731_3226)"
      />
      <g filter="url(#filter10_d_5731_3226)">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M31.9645 16.5811L31.4903 16.3941C31.2003 16.2798 31.058 15.9519 31.1723 15.6619C31.2297 15.5165 31.3449 15.4013 31.4903 15.3439L31.9645 15.1569C32.5113 14.9412 32.9442 14.5084 33.1598 13.9616L33.3468 13.4874C33.4612 13.1974 33.789 13.055 34.079 13.1694C34.2245 13.2268 34.3397 13.3419 34.397 13.4874L34.5841 13.9616C34.7997 14.5084 35.2326 14.9412 35.7794 15.1569L36.2536 15.3439C36.5436 15.4583 36.6859 15.7861 36.5716 16.0761C36.5142 16.2216 36.399 16.3368 36.2536 16.3941L35.7794 16.5811C35.2326 16.7968 34.7997 17.2297 34.5841 17.7765L34.397 18.2507C34.2827 18.5407 33.9549 18.683 33.6648 18.5687C33.5194 18.5113 33.4042 18.3961 33.3468 18.2507L33.1598 17.7765C32.9442 17.2297 32.5113 16.7968 31.9645 16.5811Z"
          fill="white"
        />
      </g>
      <g filter="url(#filter11_d_5731_3226)">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M13.4256 30.9517L13.1094 30.827C12.9161 30.7508 12.8212 30.5322 12.8974 30.3389C12.9357 30.2419 13.0125 30.1652 13.1094 30.1269L13.4256 30.0022C13.7901 29.8585 14.0787 29.5699 14.2224 29.2053L14.3471 28.8892C14.4234 28.6959 14.6419 28.601 14.8352 28.6772C14.9322 28.7155 15.009 28.7922 15.0472 28.8892L15.1719 29.2053C15.3157 29.5699 15.6043 29.8585 15.9688 30.0022L16.2849 30.1269C16.4783 30.2032 16.5732 30.4217 16.4969 30.615C16.4587 30.712 16.3819 30.7888 16.2849 30.827L15.9688 30.9517C15.6043 31.0955 15.3157 31.3841 15.1719 31.7486L15.0472 32.0647C14.971 32.2581 14.7525 32.353 14.5591 32.2767C14.4621 32.2385 14.3854 32.1617 14.3471 32.0647L14.2224 31.7486C14.0787 31.3841 13.7901 31.0955 13.4256 30.9517Z"
          fill="white"
        />
      </g>
      <g filter="url(#filter12_d_5731_3226)">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M8.0837 17.8321L7.68856 17.6763C7.44689 17.5809 7.32824 17.3078 7.42355 17.0661C7.47137 16.9449 7.56733 16.8489 7.68856 16.8011L8.0837 16.6452C8.53938 16.4655 8.90009 16.1048 9.07981 15.6491L9.23565 15.254C9.33096 15.0123 9.60414 14.8937 9.84581 14.989C9.96704 15.0368 10.063 15.1328 10.1108 15.254L10.2667 15.6491C10.4464 16.1048 10.8071 16.4655 11.2628 16.6452L11.6579 16.8011C11.8996 16.8964 12.0182 17.1696 11.9229 17.4113C11.8751 17.5325 11.7791 17.6285 11.6579 17.6763L11.2628 17.8321C10.8071 18.0118 10.4464 18.3725 10.2667 18.8282L10.1108 19.2234C10.0155 19.465 9.74232 19.5837 9.50065 19.4884C9.37942 19.4406 9.28346 19.3446 9.23565 19.2234L9.07981 18.8282C8.90009 18.3725 8.53938 18.0118 8.0837 17.8321Z"
          fill="white"
        />
      </g>
      <g filter="url(#filter13_d_5731_3226)">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M31.5487 31.2901L31.3116 31.1966C31.1666 31.1394 31.0954 30.9755 31.1526 30.8305C31.1813 30.7577 31.2388 30.7002 31.3116 30.6715L31.5487 30.578C31.8221 30.4701 32.0385 30.2537 32.1463 29.9803L32.2398 29.7432C32.297 29.5982 32.4609 29.527 32.6059 29.5842C32.6787 29.6129 32.7362 29.6705 32.7649 29.7432L32.8584 29.9803C32.9663 30.2537 33.1827 30.4701 33.4561 30.578L33.6932 30.6715C33.8382 30.7287 33.9094 30.8926 33.8522 31.0376C33.8235 31.1103 33.7659 31.1679 33.6932 31.1966L33.4561 31.2901C33.1827 31.3979 32.9663 31.6143 32.8584 31.8877L32.7649 32.1248C32.7077 32.2698 32.5438 32.341 32.3988 32.2838C32.3261 32.2552 32.2685 32.1976 32.2398 32.1248L32.1463 31.8877C32.0385 31.6143 31.8221 31.3979 31.5487 31.2901Z"
          fill="white"
        />
      </g>
      <defs>
        <filter
          id="filter0_d_5731_3226"
          x="7.21484"
          y="19.521"
          width="18.6094"
          height="32.6006"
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
            values="0 0 0 0 0.309804 0 0 0 0 0.247059 0 0 0 0 0.866667 0 0 0 0.2 0"
          />
          <feBlend
            mode="darken"
            in2="BackgroundImageFix"
            result="effect1_dropShadow_5731_3226"
          />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="effect1_dropShadow_5731_3226"
            result="shape"
          />
        </filter>
        <filter
          id="filter1_d_5731_3226"
          x="18.1641"
          y="19.521"
          width="18.6094"
          height="32.6006"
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
            values="0 0 0 0 0.309804 0 0 0 0 0.247059 0 0 0 0 0.866667 0 0 0 0.2 0"
          />
          <feBlend
            mode="darken"
            in2="BackgroundImageFix"
            result="effect1_dropShadow_5731_3226"
          />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="effect1_dropShadow_5731_3226"
            result="shape"
          />
        </filter>
        <filter
          id="filter2_d_5731_3226"
          x="12.6914"
          y="24.0869"
          width="18.6094"
          height="32.6006"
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
            values="0 0 0 0 0.309804 0 0 0 0 0.247059 0 0 0 0 0.866667 0 0 0 0.2 0"
          />
          <feBlend
            mode="darken"
            in2="BackgroundImageFix"
            result="effect1_dropShadow_5731_3226"
          />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="effect1_dropShadow_5731_3226"
            result="shape"
          />
        </filter>
        <filter
          id="filter3_i_5731_3226"
          x="38.2305"
          y="12.6738"
          width="6.13281"
          height="4.04346"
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
            values="0 0 0 0 0.976471 0 0 0 0 0.713726 0 0 0 0 0.0352941 0 0 0 1 0"
          />
          <feBlend
            mode="normal"
            in2="shape"
            result="effect1_innerShadow_5731_3226"
          />
        </filter>
        <filter
          id="filter4_i_5731_3226"
          x="38.2305"
          y="18.1528"
          width="6.13281"
          height="4.04346"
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
            values="0 0 0 0 0.976471 0 0 0 0 0.713726 0 0 0 0 0.0352941 0 0 0 1 0"
          />
          <feBlend
            mode="normal"
            in2="shape"
            result="effect1_innerShadow_5731_3226"
          />
        </filter>
        <filter
          id="filter5_i_5731_3226"
          x="-0.371094"
          y="12.6738"
          width="6.13281"
          height="4.04346"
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
            values="0 0 0 0 0.976471 0 0 0 0 0.713726 0 0 0 0 0.0352941 0 0 0 1 0"
          />
          <feBlend
            mode="normal"
            in2="shape"
            result="effect1_innerShadow_5731_3226"
          />
        </filter>
        <filter
          id="filter6_i_5731_3226"
          x="-0.371094"
          y="18.1528"
          width="6.13281"
          height="4.04346"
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
            values="0 0 0 0 0.976471 0 0 0 0 0.713726 0 0 0 0 0.0352941 0 0 0 1 0"
          />
          <feBlend
            mode="normal"
            in2="shape"
            result="effect1_innerShadow_5731_3226"
          />
        </filter>
        <filter
          id="filter7_i_5731_3226"
          x="5.11719"
          y="4.54785"
          width="33.7617"
          height="36.4263"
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
            values="0 0 0 0 0.976471 0 0 0 0 0.713726 0 0 0 0 0.0352941 0 0 0 1 0"
          />
          <feBlend
            mode="normal"
            in2="shape"
            result="effect1_innerShadow_5731_3226"
          />
        </filter>
        <filter
          id="filter8_d_5731_3226"
          x="6.34766"
          y="5.96143"
          width="31.3047"
          height="34.5986"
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
            result="effect1_dropShadow_5731_3226"
          />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="effect1_dropShadow_5731_3226"
            result="shape"
          />
        </filter>
        <filter
          id="filter9_d_5731_3226"
          x="10.6914"
          y="11.0439"
          width="22.6094"
          height="24.4351"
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
            result="effect1_dropShadow_5731_3226"
          />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="effect1_dropShadow_5731_3226"
            result="shape"
          />
        </filter>
        <filter
          id="filter10_d_5731_3226"
          x="29.1328"
          y="11.1299"
          width="9.47656"
          height="9.47852"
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
            result="effect1_dropShadow_5731_3226"
          />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="effect1_dropShadow_5731_3226"
            result="shape"
          />
        </filter>
        <filter
          id="filter11_d_5731_3226"
          x="10.8711"
          y="26.6509"
          width="7.65234"
          height="7.65234"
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
            result="effect1_dropShadow_5731_3226"
          />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="effect1_dropShadow_5731_3226"
            result="shape"
          />
        </filter>
        <filter
          id="filter12_d_5731_3226"
          x="5.39062"
          y="12.9561"
          width="8.56641"
          height="8.56543"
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
            result="effect1_dropShadow_5731_3226"
          />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="effect1_dropShadow_5731_3226"
            result="shape"
          />
        </filter>
        <filter
          id="filter13_d_5731_3226"
          x="29.1328"
          y="27.5645"
          width="6.73828"
          height="6.73926"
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
            result="effect1_dropShadow_5731_3226"
          />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="effect1_dropShadow_5731_3226"
            result="shape"
          />
        </filter>
        <linearGradient
          id="paint0_linear_5731_3226"
          x1="42.9922"
          y1="7.65283"
          x2="42.9922"
          y2="25.0008"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#F7C71A" />
          <stop offset="1" stopColor="#FBAA00" />
        </linearGradient>
        <linearGradient
          id="paint1_linear_5731_3226"
          x1="42.9922"
          y1="7.65283"
          x2="42.9922"
          y2="25.0008"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#FFDF6B" />
          <stop offset="1" stopColor="#F8A60A" />
        </linearGradient>
        <linearGradient
          id="paint2_linear_5731_3226"
          x1="1"
          y1="7.65283"
          x2="1"
          y2="25.0008"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#F7C71A" />
          <stop offset="1" stopColor="#FBAA00" />
        </linearGradient>
        <linearGradient
          id="paint3_linear_5731_3226"
          x1="1"
          y1="7.65283"
          x2="1"
          y2="25.0008"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#FFDF6B" />
          <stop offset="1" stopColor="#F8A60A" />
        </linearGradient>
        <linearGradient
          id="paint4_linear_5731_3226"
          x1="9.21484"
          y1="4.32373"
          x2="9.21484"
          y2="19.5226"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#F7C71A" />
          <stop offset="1" stopColor="#FBAA00" />
        </linearGradient>
        <linearGradient
          id="paint5_linear_5731_3226"
          x1="9.21484"
          y1="4.32373"
          x2="9.21484"
          y2="19.5226"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#FFDF6B" />
          <stop offset="1" stopColor="#F8A60A" />
        </linearGradient>
        <linearGradient
          id="paint6_linear_5731_3226"
          x1="1"
          y1="1.26025"
          x2="1"
          y2="43.2605"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#FDE046" />
          <stop offset="1" stopColor="#F9B800" />
        </linearGradient>
        <linearGradient
          id="paint7_linear_5731_3226"
          x1="7.39062"
          y1="7.65186"
          x2="7.39062"
          y2="36.8694"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#FFF550" />
          <stop offset="1" stopColor="#FFD541" />
        </linearGradient>
        <linearGradient
          id="paint8_linear_5731_3226"
          x1="14.6914"
          y1="14.0439"
          x2="14.6914"
          y2="22.2614"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#5271FF" />
          <stop offset="1" stopColor="#6984FF" />
        </linearGradient>
        <linearGradient
          id="paint9_linear_5731_3226"
          x1="14.6914"
          y1="22.2617"
          x2="14.6914"
          y2="30.4792"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#294EFB" />
          <stop offset="1" stopColor="#5271FF" />
        </linearGradient>
        <linearGradient
          id="paint10_linear_5731_3226"
          x1="18.4727"
          y1="14.0439"
          x2="18.4727"
          y2="22.2614"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#D8CFFF" />
          <stop offset="0.000100017" stopColor="#92A5FF" />
        </linearGradient>
        <linearGradient
          id="paint11_linear_5731_3226"
          x1="21.9944"
          y1="22.2617"
          x2="21.9944"
          y2="30.4792"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#826BEB" />
          <stop offset="1" stopColor="#8E75FF" />
        </linearGradient>
      </defs>
    </svg>
  );
};

export default SuperGoldBadge;
