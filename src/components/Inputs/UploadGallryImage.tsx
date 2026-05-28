import { useRef } from "react";
import uploadicn from "../../assets/auth/uploadgalary.svg";
import { Button } from "./Button";
import { useTranslation } from "react-i18next";
import { useField, ErrorMessage, FormikErrors } from "formik";

interface UploadInputProps {
  className?: string;
  name: string;
  label: string;
  instructions?: string[];
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  setFieldValue?: (
    field: string,
    value: any,
    shouldValidate?: boolean
  ) => Promise<void | FormikErrors<any>>;
  multiple?: boolean;
  accept?: string;
  existingFiles?: Array<{ id: number; image: string }>;
  onRemove?: (index: number, isExistingFile: boolean) => void;
}

const UploadGallryImage: React.FC<UploadInputProps> = ({
  name,
  label,
  // instructions = [],
  onChange,
  setFieldValue,
  multiple = true,
  accept,
  existingFiles = [],
  onRemove,
}) => {
  const [field] = useField(name);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { t } = useTranslation();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    event.preventDefault();
    event.stopPropagation();

    if (onChange) {
      onChange(event);
    }

    if (fileInputRef.current && event.target.files) {
      const newFiles = Array.from(event.target.files);
      if (setFieldValue) {
        if (multiple) {
          const currentFiles = Array.isArray(field.value) ? field.value : [];
          const updatedFiles = [...currentFiles, ...newFiles];
          setFieldValue(name, updatedFiles);
        } else {
          setFieldValue(name, newFiles[0] || null);
        }
      }
      fileInputRef.current.value = "";
    }
  };

  const removeFile = (indexToRemove?: number, isExistingFile?: boolean) => {
    if (!setFieldValue) return;

    if (isExistingFile && indexToRemove !== undefined && onRemove) {
      onRemove(indexToRemove, true);
    } else if (multiple && Array.isArray(field.value)) {
      const updatedFiles = field.value.filter(
        (_: File, index: number) => index !== indexToRemove
      );
      setFieldValue(name, updatedFiles);
    } else {
      setFieldValue(name, null);
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const isImageFile = (file: any) => {
    if (!file) return false;
    if (typeof file === "string") {
      return (
        file.startsWith("data:image") ||
        file.startsWith("http") ||
        file.endsWith(".jpg") ||
        file.endsWith(".jpeg") ||
        file.endsWith(".png")
      );
    }
    if (file instanceof File) {
      return file.type.startsWith("image");
    }
    return false;
  };

  

  

  const hasFiles =
    existingFiles.length > 0 ||
    (field.value &&
      (multiple
        ? Array.isArray(field.value) && field.value.length > 0
        : !!field.value));

  return (
    <div className="text-center pt-8">
      
        <>
          <input
            id={`${name}-input`}
            type="file"
            multiple={multiple}
            accept={accept}
            className="hidden"
            onChange={handleFileChange}
            ref={fileInputRef}
          />
          <Button
            onClick={(e) => {
              e.preventDefault();
              document.getElementById(`${name}-input`)?.click();
            }}
            className="text-primary-5 font-semibold flex bg-white rounded-[50px] py-2 px-[17px] items-center gap-2 "
          >
            <img src={uploadicn} alt="Upload icon" className="h-5 w-5" />
            <p className="text-primary-5"> {label}</p>
          </Button>
        </>
      

      {hasFiles && (
        <div className="mt-4">
          {/* Existing files */}
          {existingFiles.map((file, index) => (
            <div
              key={`existing-${file.id}`}
              className="flex flex-col items-center justify-center absolute top-[50%] xss:top-[53%] md:top-[50%] mdscreen:top-[50%] left-1/2 transform -translate-x-1/2 -translate-y-1/2"
            >
              <div className="w-20 h-20 relative flex items-center justify-center">
                {isImageFile(file.image) ? (
                  <img
                    src={file.image}
                    alt={`Existing file ${index + 1}`}
                    className="object-contain w-[250px] h-[250px] rounded"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gray-200 rounded">
                    <span className="text-xs text-gray-500">
                      {t("COMMON.DOCUMENT")}
                    </span>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => removeFile(index, true)}
                  className="absolute -top-2 -right-5 text-red-500 hover:text-red-700 text-lg font-bold"
                >
                  ✕
                </button>
              </div>
              <span className="text-xs text-white mt-2 truncate w-20">
                {file.image.split("/").pop()}
              </span>
            </div>
          ))}

          {/* Newly uploaded files */}
          {multiple &&
            Array.isArray(field.value) &&
            field.value.map((index: number) => (
              <div
                key={`new-${index}`}
                className="flex flex-col items-center justify-center absolute top-[50%] xss:top-[53%] md:top-[50%] mdscreen:top-[50%] left-1/2 transform -translate-x-1/2 -translate-y-1/2"
              >
                
                {/* <span className="text-xs text-white mt-2 truncate w-20">
                  {file.name}
                </span> */}
              </div>
            ))}
          {!multiple && field.value && !Array.isArray(field.value) && (
            <div
              key="new"
              className="flex flex-col items-center justify-center absolute top-[50%] xss:top-[53%] md:top-[50%] mdscreen:top-[50%]  left-1/2 transform -translate-x-1/2 -translate-y-1/2"
            >
              <div className=" relative flex items-center justify-center">
                {/* <button
                  type="button"
                  onClick={() => removeFile(0)}
                  className="absolute -top-2 -right-5 text-red-500 hover:text-red-700 text-lg font-bold"
                >
                  ✕
                </button> */}
              </div>
              {/* <span className="text-xs text-white mt-2 truncate w-20">
                {field.value.name}
              </span> */}
            </div>
          )}
        </div>
      )}

      <ErrorMessage
        name={name}
        component="div"
        className="text-red-500 text-sm mt-1"
      />
    </div>
  );
};

export default UploadGallryImage;
