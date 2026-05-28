// import { useState, useRef, useCallback, useEffect } from 'react';
// import { useField, FormikErrors } from 'formik';
// import { useTranslation } from 'react-i18next';
// import Cropper from 'react-easy-crop';
// import { Button } from './Button';
// import type { Point, Area } from 'react-easy-crop';
// import uploadicn from "../../assets/profile/uploadic.svg";
// // import { FaExpand, FaTimes, FaArrowLeft, FaArrowRight } from 'react-icons/fa';

// interface ImageCropUploaderProps {
//   name: string;
//   label: string;
//   accept?: string;
//   instructions?: string[];
//   setFieldValue: (
//     field: string,
//     value: any,
//     shouldValidate?: boolean
//   ) => Promise<void | FormikErrors<any>>;
//   multiple?: boolean;
//   existingFiles?: Array<{ id: number; image: string }>;
//   onRemove?: (index: number, isExistingFile: boolean) => void;
//   frameClassName?: string;
// }

// const createImage = (url: string): Promise<HTMLImageElement> =>
//   new Promise((resolve, reject) => {
//     const image = new Image();
//     image.addEventListener('load', () => resolve(image));
//     image.addEventListener('error', (error) => reject(error));
//     image.src = url;
//   });

// const getCroppedImg = async (
//   imageSrc: string,
//   pixelCrop: Area
// ): Promise<Blob> => {
//   const image = await createImage(imageSrc);
//   const canvas = document.createElement('canvas');
//   const ctx = canvas.getContext('2d');

//   if (!ctx) {
//     throw new Error('Could not get canvas context');
//   }

//   // Set canvas size to the desired crop size
//   canvas.width = pixelCrop.width;
//   canvas.height = pixelCrop.height;

//   // Draw the cropped image onto the canvas
//   ctx.drawImage(
//     image,
//     pixelCrop.x,
//     pixelCrop.y,
//     pixelCrop.width,
//     pixelCrop.height,
//     0,
//     0,
//     pixelCrop.width,
//     pixelCrop.height
//   );

//   // Convert canvas to blob
//   return new Promise((resolve, reject) => {
//     canvas.toBlob((blob) => {
//       if (!blob) {
//         reject(new Error('Canvas is empty'));
//         return;
//       }
//       resolve(blob);
//     }, 'image/jpeg', 0.95);
//   });
// };

// const ImageCropUploader: React.FC<ImageCropUploaderProps> = ({
//   name,
//   label,
//   accept = 'image/jpeg, image/png',
//   instructions = [],
//   setFieldValue,
//   multiple = true,
//   existingFiles = [],
//   // onRemove,
//   frameClassName = 'w-full 2xl:h-[650px] lg:h-[420px] laptopmain:h-[500px] md:h-[400px] mobilescreen:h-[356px] object-cover'
// }) => {
//   const [field] = useField(name);
//   const [previewUrls, setPreviewUrls] = useState<string[]>([]);
//   const [selectedPreview, setSelectedPreview] = useState<string | null>(null);
//   const fileInputRef = useRef<HTMLInputElement>(null);
//   const { t } = useTranslation();

//   // Cropper state
//   const [croppingImage, setCroppingImage] = useState<string | null>(null);
//   const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
//   const [zoom, setZoom] = useState(1);
//   const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
//   const [isCropping, setIsCropping] = useState(false);

//   // Generate preview URLs from existing files
//   useEffect(() => {
//     const existingUrls = existingFiles.map(file => file.image);
//     setPreviewUrls(existingUrls);
    
//     if (existingUrls.length > 0 && !selectedPreview) {
//       setSelectedPreview(existingUrls[0]);
//     }
//   }, [existingFiles]);

//   // Generate preview URLs from newly uploaded files
//   useEffect(() => {
//     if (field.value && Array.isArray(field.value) && field.value.length > 0) {
//       const newUrls = field.value.map((file: File) => 
//         file instanceof File ? URL.createObjectURL(file) : ''
//       ).filter(Boolean);
      
//       // If we have existing files, we need to add the new ones
//       if (existingFiles.length > 0) {
//         const existingUrls = existingFiles.map(file => file.image);
//         const combinedUrls = [...existingUrls, ...newUrls];
//         setPreviewUrls(combinedUrls);
        
//         if (!selectedPreview) {
//           setSelectedPreview(combinedUrls[0]);
//         }
//       } else {
//         setPreviewUrls(newUrls);
//         if (!selectedPreview && newUrls.length > 0) {
//           setSelectedPreview(newUrls[0]);
//         }
//       }
//     }
    
//     // Clean up object URLs when component unmounts
//     return () => {
//       previewUrls.forEach(url => {
//         if (url.startsWith('blob:')) {
//           URL.revokeObjectURL(url);
//         }
//       });
//     };
//   }, [field.value, existingFiles]);
  
//   const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
//     event.preventDefault();
    
//     if (fileInputRef.current && event.target.files && event.target.files.length > 0) {
//       const file = event.target.files[0];
//       const imageUrl = URL.createObjectURL(file);
//       setCroppingImage(imageUrl);
//       setIsCropping(true);
//     }
//   };

//   const onCropComplete = useCallback((_croppedArea: Area, croppedAreaPixels: Area) => {
//     setCroppedAreaPixels(croppedAreaPixels);
//   }, []);

//   const handleCancelCrop = () => {
//     setIsCropping(false);
//     setCroppingImage(null);
//     if (fileInputRef.current) {
//       fileInputRef.current.value = "";
//     }
//   };

//   const handleApplyCrop = async () => {
//     if (croppingImage && croppedAreaPixels) {
//       try {
//         const croppedBlob = await getCroppedImg(croppingImage, croppedAreaPixels);
//         const croppedFile = new File([croppedBlob], "cropped-image.jpg", { type: 'image/jpeg' });
        
//         if (multiple) {
//           const currentFiles = Array.isArray(field.value) ? field.value : [];
//           const updatedFiles = [...currentFiles, croppedFile];
//           setFieldValue(name, updatedFiles);
          
//           // Add new preview URL
//           const newUrl = URL.createObjectURL(croppedBlob);
//           setPreviewUrls(prev => [...prev, newUrl]);
//           setSelectedPreview(newUrl);
//         } else {
//           setFieldValue(name, croppedFile);
          
//           const newUrl = URL.createObjectURL(croppedBlob);
//           setPreviewUrls([newUrl]);
//           setSelectedPreview(newUrl);
//         }
        
//         setIsCropping(false);
//         setCroppingImage(null);
        
//         if (fileInputRef.current) {
//           fileInputRef.current.value = "";
//         }
//       } catch (error) {
//         console.error('Error cropping image:', error);
//       }
//     }
//   };

//   return (
//     <div className="border rounded-xl bg-[#29246D]/[0.03] text-center uplods">
//       <div className="borderitm m-4 border-spacing-6 p-7">
//         <div className="flex justify-center gap-1 items-center mb-4">
//           <img src={uploadicn} className="h-5 w-5" />
//           <label className="text-[#1A1E25] text-lg font-semibold">
//             {label}
//           </label>
//         </div>
        
//         {instructions.length > 0 && (
//           <p className="text-sm text-gray-500 mt-1 mb-4">
//             {instructions.map((instruction, index) => (
//               <span className="text-[#1E1E1E]/70 text-lg xs:text-sm" key={index}>
//                 • {instruction}
//                 <br />
//               </span>
//             ))}
//           </p>
//         )}
        
//         {/* Cropping Modal */}
//         {isCropping && croppingImage && (
//           <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
//             <div className="bg-white rounded-lg p-4 max-w-3xl w-full">
//               <h3 className="text-xl font-semibold mb-4">{t("COMMON.CROP_IMAGE")}</h3>
              
//               <div className="relative h-80 mb-4">
//                 <Cropper
//                   image={croppingImage}
//                   crop={crop}
//                   zoom={zoom}
//                   aspect={16/9}
//                   onCropChange={setCrop}
//                   onZoomChange={setZoom}
//                   onCropComplete={onCropComplete}
//                 />
//               </div>
              
//               <div className="mb-4">
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   {t("COMMON.ZOOM")}
//                 </label>
//                 <input
//                   type="range"
//                   min={1}
//                   max={3}
//                   step={0.1}
//                   value={zoom}
//                   onChange={(e) => setZoom(Number(e.target.value))}
//                   className="w-full"
//                 />
//               </div>
              
//               <div className="flex justify-end gap-2">
//                 <Button
//                   type="button"
//                   variant="secondarys"
//                   size="medium"
//                   onClick={handleCancelCrop}
//                 >
//                   {t("COMMON.CANCEL")}
//                 </Button>
//                 <Button
//                   type="button"
//                   variant="primary"
//                   size="medium"
//                   onClick={handleApplyCrop}
//                 >
//                   {t("COMMON.APPLY")}
//                 </Button>
//               </div>
//             </div>
//           </div>
//         )}
        
//         {/* Preview Frame */}
//         {!isCropping && (
//           <>
//             <div className="mb-6">
//               <h4 className="text-sm font-medium text-[#1A1E25] mb-2">
//                 {t("COMMON.IMAGE_PREVIEW")}
//               </h4>
//               <div className="mx-auto relative border border-gray-200 rounded-lg overflow-hidden" 
//                   style={{ maxWidth: '100%' }}>
//                 {selectedPreview ? (
//                   <img 
//                     src={selectedPreview} 
//                     alt="Preview" 
//                     className={frameClassName}
//                   />
//                 ) : (
//                   <div className={`${frameClassName} bg-gray-100 flex items-center justify-center`}>
//                     <span className="text-gray-400">{t("COMMON.NO_IMAGE_SELECTED")}</span>
//                   </div>
//                 )}
//               </div>
//             </div>
            
//             {/* Thumbnails for multiple images */}
//             {multiple && previewUrls.length > 1 && (
//               <div className="mb-6">
//                 <h4 className="text-sm font-medium text-[#1A1E25] mb-2">
//                   {t("COMMON.AVAILABLE_IMAGES")}
//                 </h4>
//                 <div className="flex flex-wrap gap-2 justify-center">
//                   {previewUrls.map((url, index) => (
//                     <div 
//                       key={index}
//                       className={`w-16 h-16 rounded-md overflow-hidden cursor-pointer border-2 ${
//                         selectedPreview === url ? 'border-primary-5' : 'border-transparent'
//                       }`}
//                       onClick={() => setSelectedPreview(url)}
//                     >
//                       <img 
//                         src={url} 
//                         alt={`Thumbnail ${index + 1}`} 
//                         className="w-full h-full object-cover"
//                       />
//                     </div>
//                   ))}
//                 </div>
//               </div>
//             )}
            
//             {/* File Input */}
//             <input
//               id={`${name}-input`}
//               type="file"
//               accept={accept}
//               className="hidden"
//               onChange={handleFileChange}
//               ref={fileInputRef}
//             />
            
//             <div className="flex justify-center pt-4">
//               <Button
//                 type="button"
//                 variant="secondarys"
//                 size="medium"
//                 onClick={(e) => {
//                   e.preventDefault();
//                   fileInputRef.current?.click();
//                 }}
//               >
//                 {t("COMMON.UPLOAD")}
//               </Button>
//             </div>
//           </>
//         )}
//       </div>
//     </div>
//   );
// };

// export default ImageCropUploader;
