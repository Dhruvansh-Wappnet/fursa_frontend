import leftarrow from "../../../assets/auth/rightarrow.svg";
import scanner from "../../../assets/auth/scanner.svg";
import { Formik, Form } from "formik";
import qrline from "../../../assets/auth/qrline.png";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import jsQR from "jsqr";
import { useState, useRef, useEffect } from "react";
import { useMarkVolunteerAttendanceMutation } from "../../../services/authService";
import { useLanguage } from "../../../context/LanguageContext";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import Loader from "../../../components/UI/Loader";

function ScanQR() {
  const initialValues = { qrCodeImage: null };
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [markAttendance, { isLoading }] = useMarkVolunteerAttendanceMutation();
  const { selectedLanguage } = useLanguage();
  const [qrScannerOpen, setQrScannerOpen] = useState(true);
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const opportunityId =
    location.state?.opportunity_id || searchParams.get("opportunity_id");
  const eventId = location.state?.event_id || searchParams.get("event_id");
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationRef = useRef<number | null>(null);

  const extractQRFromFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = function (e) {
      const img = new Image();
      img.onload = function () {
        const canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, img.width, img.height);
        const imageData = ctx.getImageData(0, 0, img.width, img.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height);
        if (code) {
          handleScannedQR(code.data);
        } else {
          toast.error(t("COMMON.NO_QR_FOUNDED"));
          setQrScannerOpen(true);
        }
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const startScanner = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
      }
      scanQRCode();
    } catch (err) {
      console.error("Error accessing camera:", err);
      toast.error(t("COMMON.NO_CAMERA_PERMISSIONS"));
      setQrScannerOpen(false);
    }
  };

  const scanQRCode = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d", { willReadFrequently: true });

    const scan = () => {
      if (video.readyState === video.HAVE_ENOUGH_DATA) {
        canvas.height = video.videoHeight;
        canvas.width = video.videoWidth;
        context?.drawImage(video, 0, 0, canvas.width, canvas.height);

        const imageData = context?.getImageData(
          0,
          0,
          canvas.width,
          canvas.height
        );
        if (imageData) {
          try {
            const code = jsQR(
              imageData.data,
              imageData.width,
              imageData.height
            );
            if (code) {
              handleScannedQR(code.data);
              return;
            }
          } catch (err) {
            console.error("QR scanning error:", err);
          }
        }
      }
      animationRef.current = requestAnimationFrame(scan);
    };

    scan();
  };

  const handleScannedQR = async (qrData: string) => {
    stopScanner();
    setQrScannerOpen(false);

    // Extract UUID from the verification URL
    let volunteerUuid = qrData;

    try {
      // Check if the scanned data is a URL
      if (qrData.includes('/verify-report/')) {
        // Extract UUID from the URL
        const urlParts = qrData.split('/verify-report/');
        if (urlParts.length > 1) {
          volunteerUuid = urlParts[1];
        }
      }

      await markAttendance({
        opportunity_id: opportunityId,
        volunteer_uuid: volunteerUuid,
        event_id: eventId,
      }).unwrap();
      toast.success(t("COMMON.TOAST.ATTENDANCE_MARKED_SUCCESS"));
      // Reload the page to ensure UI state is properly updated
      setTimeout(() => {
        setQrScannerOpen(true);
      }, 2500);
    } catch (err: any) {
      if (err?.data?.errors && Object.keys(err.data.errors).length > 0) {
        // Handle errors object if it exists
        const errors = err.data.errors;
        Object.keys(errors).forEach((key) => {
          const errorMessage =
            errors[key][selectedLanguage] ||
            t("COMMON.TOAST.ATTENDANCE_MARKED_FAILED");
          toast.error(errorMessage);
        });
      } else if (err?.data?.data?.registration) {
        // Handle nested registration error messages
        const errorMessage =
          err.data.data.registration[selectedLanguage] ||
          t("COMMON.TOAST.ATTENDANCE_MARKED_FAILED");
        toast.error(errorMessage);
      } else if (err?.data?.message_en || err?.data?.message_ar) {
        // Handle top-level message_en or message_ar
        const errorMessage =
          err.data[`message_${selectedLanguage}`] ||
          t("COMMON.TOAST.ATTENDANCE_MARKED_FAILED");
        toast.error(errorMessage);
      } else {
        // Fallback for any other error cases
        toast.error(t("COMMON.TOAST.ATTENDANCE_MARKED_FAILED"));
      }

      setTimeout(() => {
        setQrScannerOpen(true);
      }, 2500);
    }
  };

  const stopScanner = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
  };

  useEffect(() => {
    if (qrScannerOpen) {
      startScanner();
    }

    return () => {
      stopScanner();
    };
  }, [qrScannerOpen]);

  if (isLoading) {
    return <Loader />;
  }

  return (
    <div className="organize-modal" id="qrContainer">
      <div className="modal-content relative pb-5">
        <Formik
          initialValues={initialValues}
          onSubmit={(values) => {
            if (values.qrCodeImage) {
              extractQRFromFile(values.qrCodeImage);
            }
          }}
        >
          {() => (
            <Form>
              <div className="pt-5 flex flex-col items-center">
                <div
                  className="close w-full cursor-pointer"
                  onClick={() => navigate(-1)}
                >
                  <img src={leftarrow} alt="Close" />
                </div>
                <h2 className="text-2xl font-bold pb-5 pt-10">
                  {t("COMMON.SCAN_QR_CODE")}
                </h2>
                <p className="pb-[55px] text-lg font-normal xss:w-[65%] extrasmall:w-[90%]">
                  {t("COMMON.PLEASE_SCAN_QR_CODE")}
                  {/* <span className="highlight">{t("COMMON.ATTENDANCE")}</span> */}
                </p>

                {!qrScannerOpen ? (
                  <div className="qr-scan-area relative flex justify-center items-center">
                    <img src={scanner} alt="Scanner" className="relative" />
                    <img
                      src={qrline}
                      className="absolute z-20 scan-line"
                      alt="Scan line"
                    />
                  </div>
                ) : (
                  <div className="camera-container relative ">
                    <video
                      ref={videoRef}
                      className="w-full max-w-md h-auto  rounded-lg "
                      autoPlay
                      playsInline
                      muted
                    />

                    <canvas ref={canvasRef} className="hidden" />
                    <img
                      src={qrline}
                      className="absolute z-20 scan-line"
                      alt="Scan line"
                    />
                    <div className="absolute -inset-1 rounded-3xl pointer-events-none">
                      <div className="absolute -top-0 -left-0 w-16 h-16 border-l-[6px] border-t-[6px] rounded-tl-3xl border-white"></div>
                      <div className="absolute -top-0 -right-0 w-16 h-16 border-r-[6px] border-t-[6px] rounded-tr-3xl border-white"></div>
                      <div className="absolute -bottom-0 -left-0 w-16 h-16 border-l-[6px] border-b-[6px] rounded-bl-3xl border-white"></div>
                      <div className="absolute -bottom-0 right-0 w-16 h-16 border-r-[6px] border-b-[6px] rounded-br-3xl border-white"></div>
                    </div>
                  </div>
                )}

                {/* <div className="flex flex-col items-center gap-4 mt-6">
                  <div className="w-full max-w-md">
                    <UploadGallryImage
                      name="qrCodeImage"
                      label={t("COMMON.UPLOAD_FROM_GALLERY")}
                      instructions={["Supported formats: PNG, JPG"]}
                      setFieldValue={setFieldValue}
                      multiple={false}
                      accept="image/png, image/jpeg"
                      onChange={(event) => {
                        const file = event.target.files?.[0] || null;
                        setFieldValue("qrCodeImage", file);
                        if (file) {
                          stopScanner(); // ✅ stop camera
                          setQrScannerOpen(false); // ✅ hide camera UI
                          extractQRFromFile(file);
                        } else {
                        }
                      }}
                    />
                  </div>
                </div> */}
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
}

export default ScanQR;
