// "use client";

// import { useState, useEffect, type KeyboardEvent } from "react";
// import { useField } from "formik";
// import { X } from "lucide-react";
// import { useTranslation } from "react-i18next";
// import { cn } from "../../helpers/HelperFunctions";
// import { useLanguage } from "../../context/LanguageContext";

// interface TagsInputProps {
//   name: string;
//   label?: string;
//   placeholder?: string;
//   className?: string;
//   initialTags?: string[];
//   onChange?: (tags: string[]) => void;
// }

// export default function TagsInput({
//   name,
//   label,
//   placeholder = "Add tags...",
//   className = "",
//   initialTags = [],
//   onChange,
// }: TagsInputProps) {
//   const { t } = useTranslation();
//   const [field, meta, helpers] = useField(name);
//   const [inputValue, setInputValue] = useState("");
//   const [tags, setTags] = useState<string[]>(initialTags);
//   const [isFocused, setIsFocused] = useState(false);
//   const { selectedLanguage } = useLanguage();
//   const isRtl = selectedLanguage === "ar";

//   useEffect(() => {
//     // Update field value when tags change
//     helpers.setValue(tags);
//     if (onChange) {
//       onChange(tags);
//     }
//   }, [tags, helpers, onChange]);

//   const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
//     // Add tag on space or enter
//     if ((e.key === " " || e.key === "Enter") && inputValue.trim()) {
//       e.preventDefault();
//       const newTag = inputValue.trim();
//       if (!tags.includes(newTag)) {
//         const newTags = [...tags, newTag];
//         setTags(newTags);
//       }
//       setInputValue("");
//     }
//     // Remove last tag on backspace if input is empty
//     else if (e.key === "Backspace" && !inputValue && tags.length > 0) {
//       const newTags = tags.slice(0, -1);
//       setTags(newTags);
//     }
//   };

//   const removeTag = (tagToRemove: string) => {
//     const newTags = tags.filter((tag) => tag !== tagToRemove);
//     setTags(newTags);
//   };

//   return (
//     <div className="mb-4">
//       {label && (
//         <p className="text-secondary-100 2xl:text-[25px] lg:text-lg md:text-lg xss:text-sm font-semibold mb-2">
//           {label}
//         </p>
//       )}

//       <div
//         className={cn(
//           "flex flex-wrap items-center gap-2 p-3 border rounded-2xl min-h-[48px] bg-[#29246D]/[0.03]",
//           meta.touched && meta.error
//             ? "border-red-500"
//             : "border-[#29246D1A]/10",
//           isFocused ? "ring-1 ring-primary-5" : "",
//           className
//         )}
//         dir={isRtl ? "rtl" : "ltr"}
//       >
//         {tags.map((tag, index) => (
//           <div
//             key={index}
//             className="flex items-center bg-[#29246D] text-white px-3 py-1 rounded-md text-sm"
//           >
//             <span>{tag}</span>
//             <button
//               type="button"
//               onClick={() => removeTag(tag)}
//               className="ml-2 focus:outline-none"
//             >
//               <X className="h-4 w-4" />
//             </button>
//           </div>
//         ))}

//         <input
//           type="text"
//           value={inputValue}
//           onChange={(e) => setInputValue(e.target.value)}
//           onKeyDown={handleKeyDown}
//           onFocus={() => setIsFocused(true)}
//           onBlur={() => {
//             setIsFocused(false);
//             helpers.setTouched(true);
//             // Add current input as tag if not empty
//             if (inputValue.trim()) {
//               const newTag = inputValue.trim();
//               if (!tags.includes(newTag)) {
//                 setTags([...tags, newTag]);
//               }
//               setInputValue("");
//             }
//           }}
//           placeholder={tags.length === 0 ? placeholder : ""}
//           className={cn(
//             "flex-grow bg-transparent outline-none min-w-[120px]",
//             isRtl ? "text-right" : "text-left"
//           )}
//         />
//       </div>

//       {meta.touched && meta.error && (
//         <div className="text-red-500 text-sm mt-1">{meta.error}</div>
//       )}
//     </div>
//   );
// }
