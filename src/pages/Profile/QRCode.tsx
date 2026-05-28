// import { FiDownload } from "react-icons/fi";
// import { IoIosShareAlt } from "react-icons/io";
// import Title from "../../components/Title";
import { useGetQRCodeQuery } from "../../services/authService";
import { useTranslation } from "react-i18next";
import Loader from "../../components/UI/Loader";
// import { toast } from "sonner";
// import { RootState } from "../../store/store";
// import { useSelector } from "react-redux";
import { useLanguage } from "../../context/LanguageContext";

function QRCode() {
  const { data, isLoading, error } = useGetQRCodeQuery();
  const { t } = useTranslation();
  // const isSmallScreen = window.innerWidth <= 991; // Adjust this value based on your design breakpoints
  // const token = useSelector((state: RootState) => state.auth.user.auth_token);
  const { selectedLanguage } = useLanguage();

  if (isLoading) {
    return <Loader />;
  }

  if (error) {
    return <div>Error loading QR Code</div>;
  }

  const qrCodeUrl = data?.qr_code_url || "";
  const name = data?.name || "";
  const manualId = data?.manual_id || "";
  // const volunteerId = data?.volunteer_id || Number("");

  // const handleDownload = () => {
  //   if (!qrCodeUrl) {
  //     console.error("QR Code URL is empty.");
  //     return;
  //   }

  //   fetch(qrCodeUrl)
  //     .then((response) => response.blob())
  //     .then((blob) => {
  //       const url = window.URL.createObjectURL(blob);
  //       const a = document.createElement("a");
  //       a.href = url;
  //       a.download = `${name}_qr_code.png`;
  //       document.body.appendChild(a);
  //       a.click();
  //       document.body.removeChild(a);
  //       window.URL.revokeObjectURL(url);
  //     })
  //     .catch((error) => console.error("Error downloading QR Code:", error));
  // };

  // const handleDownloadQRCode = async (
  //   volunteerId: number,
  //   volunteerName: string = "volunteer_qr_code"
  // ) => {
  //   try {
  //     // Trigger the API call to get the QR code file
  //     const response = await fetch(
  //       `${
  //         import.meta.env.VITE_APP_BACKEND_URL
  //       }/api/download-qr-code/?volunteer_id=${volunteerId}`,
  //       {
  //         method: "GET",
  //         headers: {
  //           Authorization: `Token ${token}`,
  //         },
  //       }
  //     );

  //     if (!response.ok) {
  //       throw new Error(`Failed to fetch QR code: ${response.statusText}`);
  //     }

  //     // Get the filename from the Content-Disposition header, if available
  //     let filename = `${volunteerName}_${Date.now()}.png`; // Default filename
  //     const contentDisposition = response.headers.get("Content-Disposition");
  //     if (contentDisposition) {
  //       const match = contentDisposition.match(/filename="(.+)"/);
  //       if (match && match[1]) {
  //         filename = match[1]; // Use the filename from the backend
  //       }
  //     }

  //     // Convert the response to a blob
  //     const blob = await response.blob();
  //     const blobUrl = window.URL.createObjectURL(blob);

  //     // Create a temporary anchor element to trigger download
  //     const link = document.createElement("a");
  //     link.href = blobUrl;
  //     link.download = filename; // Use the backend-provided filename or fallback
  //     document.body.appendChild(link);
  //     link.click();
  //     document.body.removeChild(link);

  //     // Clean up the blob URL
  //     window.URL.revokeObjectURL(blobUrl);

  //     toast.success("QR code downloaded successfully!");
  //   } catch (err) {
  //     console.error("QR code download error:", err);
  //     toast.error("Failed to download QR code.");
  //   }
  // };

  return (
    <div className="">
      <div className="2xl:w-[75%] laptopmain:w-[83%] laptop:w-[78%] laptopitm:w-[85%] lg:w-[90%]  md:w-[85%]  w-[90%]  mx-auto relative 2xl:py-[70px] laptopmain:py-[50px] laptop:py-[40px] lg:py-[40px] py-[40px]">
        {/* <h2 className="text-start flex">
          <Title text={t("COMMON.QR_CODE")} variant="default" />
        </h2> */}
        <div className="">
          <div className="flex justify-center  mb-8">
            <img
              src={qrCodeUrl}
              alt="QR Code"
              className="2x:h-[433px]  lg:h-[300px]  md:h-[300px]  h-auto w-auto border-[6px] border-[#29246D] rounded-[16px] qrscreenswidth"
              onError={(e) => {
                e.currentTarget.src = "/path/to/fallback/image.png";
              }}
            />
          </div>
          {/* <div className="flex xs:flex-col xs:items-center  justify-center gap-7 mobilescreen:gap-2 mb-8">
            <button
              onClick={() => handleDownloadQRCode(volunteerId, name)}
              className="w-[280px] justify-center 2xl:text-[20px] text-[20px] mobilescreen:text-base xs:text-sm flex items-center 2xl:gap-7 lg:gap-1 gap-1 bg-[#F8F7F9] border border-primary-5 text-primary-5 2xl:2xl:px-5 px-3 2xl:py-4 lg:px-2 px-3 py-3 lg:py-3 rounded-lg font-medium "
            >
              <FiDownload className="font-bold w-6 h-6" />{" "}
              <span className="xs:w-[150px] text-start">
                {t("COMMON.DOWNLOAD_QR")}
              </span>
            </button>
            <button
              onClick={() => {
                if (navigator.share) {
                  navigator
                    .share({
                      title: "My QR Code",
                      url: qrCodeUrl,
                    })
                    .catch((err) => console.error("Share failed:", err));
                }
              }}
              className="w-[280px] justify-center 2xl:text-[20px] text-[20px] mobilescreen:text-base xs:text-sm flex items-center 2xl:gap-7 lg:gap-1 gap-1 bg-[#F8F7F9] border border-primary-5 text-primary-5 2xl:2xl:px-5 px-3 2xl:py-4 lg:px-2 px-3 py-3 lg:py-3 rounded-lg font-medium "
            >
              <IoIosShareAlt className="w-6 h-6 font-bold" />{" "}
              <span className="xs:w-[150px] text-start">
                {t("COMMON.SHARE_QR")}
              </span>
            </button>
          </div> */}
          <div className="text-lg text-primary-5 flex justify-center">
            <div
              className={`${
                selectedLanguage === "ar" ? "text-right" : "text-left"
              }`}
            >
              <p className="font-semibold">
                {t("COMMON.NAME")}
                <span className="pl-2">:</span>
                <span className="pl-2 font-normal">{name}</span>
              </p>
              <p className="font-semibold mt-2">
                {t("COMMON.ID")}
                <span className="pl-2">:</span>
                <span className="pl-2 font-normal">{manualId}</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* <div className="hidden mdscreen:block">
        <OrganizerQRCode />
      </div> */}
    </div>
  );
}

export default QRCode;
