import React, { useState, useEffect } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import TextAlign from "@tiptap/extension-text-align";
import Underline from "@tiptap/extension-underline";
import Strike from "@tiptap/extension-strike";
import Color from "@tiptap/extension-color";
import TextStyle from "@tiptap/extension-text-style";
import { FieldProps } from "formik";
import { useLanguage } from "../../context/LanguageContext";

// Import custom SVG icons
import undo from "../../assets/description_icons/undo.svg";
import redo from "../../assets/description_icons/redo.svg";
import bold from "../../assets/description_icons/bold_line.svg";
import italic from "../../assets/description_icons/italic_line.svg";
import underline from "../../assets/description_icons/underline_line.svg";
import strike from "../../assets/description_icons/strikethrough_line.svg";
import list from "../../assets/description_icons/list_check_line.svg";
import orderList from "../../assets/description_icons/list_ordered_line.svg";
import line from "../../assets/description_icons/line.svg";
import { FaAlignRight, FaAlignCenter, FaAlignLeft } from "react-icons/fa6";
import {
  MdOutlineKeyboardArrowUp,
  MdOutlineKeyboardArrowDown,
} from "react-icons/md";

interface RichTextEditorProps extends FieldProps {
  label: string;
  placeholder?: string;
}

const RichTextEditor: React.FC<RichTextEditorProps> = ({
  field,
  form,
  label,
}) => {
  const { name, value } = field;
  const { setFieldValue, setFieldTouched, errors, touched } = form;
  const { selectedLanguage } = useLanguage();

  const [isFocused, setIsFocused] = useState(false);
  const [hasContent, setHasContent] = useState(false);
  const [currentColor, setCurrentColor] = useState("#29246D");
  const [isAlignOpen, setIsAlignOpen] = useState(false);
  const [currentAlign, setCurrentAlign] = useState(
    selectedLanguage === "ar" ? "right" : "left"
  );

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        bulletList: {
          HTMLAttributes: {
            class: `list-disc ${selectedLanguage === "ar" ? "pr-5" : "pl-5"}`,
          },
        },
        orderedList: {
          HTMLAttributes: {
            class: `list-decimal ${selectedLanguage === "ar" ? "pr-5" : "pl-5"
              }`,
          },
        },
        heading: false,
        blockquote: false,
        code: false,
        codeBlock: false,
        horizontalRule: false,
        dropcursor: false,
        gapcursor: false,
      }),
      TextAlign.configure({ types: ["paragraph"] }),
      Underline,
      Strike,
      TextStyle,
      Color,
    ],
    editorProps: {
      attributes: {
        dir: selectedLanguage === "ar" ? "rtl" : "ltr",
      },
    },
    content: value || "",
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      setFieldValue(name, html);
      setHasContent(!editor.isEmpty);
    },
    onFocus: () => {
      setIsFocused(true);
    },
    onBlur: () => {
      setIsFocused(false);
      setFieldTouched(name, true);
    },
  });

  // Initialize hasContent based on initial value and sync editor content
  useEffect(() => {
    if (editor) {
      // Check if value is not empty or just an empty paragraph
      const isContentPresent = !!value && value !== "<p></p>";
      setHasContent(isContentPresent);
      if (value !== editor.getHTML()) {
        editor.commands.setContent(value || "");
      }
    }
  }, [editor, value]);

  const errorMessage =
    touched[name] && errors[name] ? String(errors[name]) : null;

  const toggleColor = () => {
    const newColor = currentColor === "#29246D" ? "#000000" : "#29246D";
    setCurrentColor(newColor);
    if (editor) {
      editor.chain().focus().setColor(newColor).run();
    }
  };

  const handleAlignSelect = (alignment: string) => {
    if (editor) {
      editor.chain().focus().setTextAlign(alignment).run();
      setCurrentAlign(alignment);
    }
    setIsAlignOpen(false);
  };

  const renderCurrentAlignIcon = () => {
    switch (currentAlign) {
      case "left":
        return <FaAlignLeft className="w-[18px] h-[17px]" />;
      case "center":
        return <FaAlignCenter className="w-[18px] h-[17px]" />;
      case "right":
        return <FaAlignRight className="w-[18px] h-[17px]" />;
      default:
        return <FaAlignLeft className="w-[18px] h-[17px]" />;
    }
  };

  return (
    <div className="mb-4 relative">
      <div className="border rounded-2xl bg-[#29246D]/[0.03]">
        {editor && (
          <div className="p-2 flex items-center space-x-2">
            <div className="editorbtn flex items-center">
              <button
                type="button"
                onClick={() => editor.chain().focus().undo().run()}
                className="p-1 rounded hover:bg-gray-200"
              >
                <img src={undo} alt="undo" className="w-[18px] h-[14px]" />
              </button>
              <button
                type="button"
                onClick={() => editor.chain().focus().redo().run()}
                className="p-1 rounded hover:bg-gray-200"
              >
                <img src={redo} alt="redo" className="w-[18px] h-[14px]" />
              </button>
              <span className="p-1 rounded">
                <img src={line} alt="line" className="w-[8px] h-[20px]" />
              </span>
              <button
                type="button"
                onClick={() => editor.chain().focus().toggleBold().run()}
                className={`p-1 rounded ${editor.isActive("bold")
                  ? "bg-gray-300 hover:bg-gray-300"
                  : "hover:bg-gray-200"
                  }`}
              >
                <img src={bold} alt="bold" className="w-[24px] h-[24px]" />
              </button>
              <button
                type="button"
                onClick={() => editor.chain().focus().toggleItalic().run()}
                className={`p-1 rounded ${editor.isActive("italic")
                  ? "bg-gray-300 hover:bg-gray-300"
                  : "hover:bg-gray-200"
                  }`}
              >
                <img src={italic} alt="italic" className="w-[24px] h-[24px]" />
              </button>
              <button
                type="button"
                onClick={() => editor.chain().focus().toggleUnderline().run()}
                className={`p-1 rounded ${editor.isActive("underline")
                  ? "bg-gray-300 hover:bg-gray-300"
                  : "hover:bg-gray-200"
                  }`}
              >
                <img
                  src={underline}
                  alt="underline"
                  className="w-[24px] h-[24px]"
                />
              </button>
              <button
                type="button"
                onClick={() => editor.chain().focus().toggleStrike().run()}
                className={`p-1 rounded ${editor.isActive("strike")
                  ? "bg-gray-300 hover:bg-gray-300"
                  : "hover:bg-gray-200"
                  }`}
              >
                <img src={strike} alt="strike" className="w-[24px] h-[24px]" />
              </button>
              <span className="p-1 rounded">
                <img src={line} alt="line2" className="w-[8px] h-[20px]" />
              </span>
              <button
                type="button"
                onClick={() => editor.chain().focus().toggleBulletList().run()}
                className={`p-1 rounded ${editor.isActive("bulletList")
                  ? "bg-gray-300 hover:bg-gray-300"
                  : "hover:bg-gray-200"
                  }`}
              >
                <img
                  src={list}
                  alt="bullet list"
                  className="w-[24px] h-[24px]"
                />
              </button>
              <button
                type="button"
                onClick={() => editor.chain().focus().toggleOrderedList().run()}
                className={`p-1 rounded ${editor.isActive("orderedList")
                  ? "bg-gray-300 hover:bg-gray-300"
                  : "hover:bg-gray-200"
                  }`}
              >
                <img
                  src={orderList}
                  alt="ordered list"
                  className="w-[24px] h-[24px]"
                />
              </button>
              <div className="relative flex items-center">
                <div className="p-1 rounded">{renderCurrentAlignIcon()}</div>
                <button
                  type="button"
                  onClick={() => setIsAlignOpen(!isAlignOpen)}
                  className="p-1 rounded hover:bg-gray-200"
                >
                  {isAlignOpen ? (
                    <MdOutlineKeyboardArrowUp className="w-[18px] h-[18px]" />
                  ) : (
                    <MdOutlineKeyboardArrowDown className="w-[18px] h-[18px]" />
                  )}
                </button>
                {isAlignOpen && (
                  <div className="absolute -bottom-10 left-0 bg-white border rounded shadow-lg z-10 flex space-x-2 p-1">
                    <button
                      type="button"
                      onClick={() => handleAlignSelect("left")}
                      className={`p-1 rounded ${currentAlign === "left"
                        ? "bg-gray-300 hover:bg-gray-300"
                        : "hover:bg-gray-100"
                        }`}
                    >
                      <FaAlignLeft className="w-[18px] h-[17px]" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAlignSelect("center")}
                      className={`p-1 rounded ${currentAlign === "center"
                        ? "bg-gray-300 hover:bg-gray-300"
                        : "hover:bg-gray-100"
                        }`}
                    >
                      <FaAlignCenter className="w-[18px] h-[17px]" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAlignSelect("right")}
                      className={`p-1 rounded ${currentAlign === "right"
                        ? "bg-gray-300 hover:bg-gray-300"
                        : "hover:bg-gray-100"
                        }`}
                    >
                      <FaAlignRight className="w-[18px] h-[17px]" />
                    </button>
                  </div>
                )}
              </div>
              <span className="p-1 rounded">
                <img src={line} alt="line3" className="w-[8px] h-[20px]" />
              </span>
              <button
                type="button"
                onClick={toggleColor}
                className="p-1 rounded hover:bg-gray-200 w-[19px] h-[19px] xss:h-[18px] xss:w-[20px]"
                style={{
                  backgroundColor: currentColor,
                  borderRadius: "50%",
                  border: "1px solid #ccc",
                }}
                title={
                  currentColor === "#29246D"
                    ? "Switch to Black"
                    : "Switch to Navy Blue"
                }
              ></button>
            </div>
          </div>
        )}
        <div className="">
          <EditorContent
            editor={editor}
            className={`p-3 min-h-[100px] text-primary-5 placeholder:text-primary-5 placeholder:text-lg pt-0 ${selectedLanguage === "ar" ? "text-right" : "text-left"
              }`}
          />
        </div>
      </div>
      <label
        className={`absolute transition-all duration-200 text-primary-5 font-medium ${selectedLanguage === "ar" ? "right-[15px]" : "left-[15px]"
          } ${isFocused || hasContent
            ? "top-[2px] text-sm px-1"
            : "top-10 text-base"
          }`}
      >
        {label}
      </label>
      {errorMessage && (
        <div className="text-red-500 text-sm mt-1">{errorMessage}</div>
      )}
    </div>
  );
};

export default RichTextEditor;
