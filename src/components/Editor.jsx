import { memo } from "react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";

const Editor = memo(({ content, onChange }) => {
  const quillModules = {
    toolbar: [
      [{ header: [1, 2, 3, false] }],
      ["bold", "italic", "underline", "strike"],
      [{ list: "ordered" }, { list: "bullet" }],
      [{ indent: "-1" }, { indent: "+1" }],
      [{ align: [] }],
      ["link"],
      ["clean"],
    ],
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden h-full flex flex-col">
      <div className="px-5 py-4 border-b border-gray-200 bg-gray-50">
        <h2 className="text-base font-semibold text-gray-900">
          Letter Content
        </h2>
        <p className="mt-0.5 text-xs text-gray-500">
          Write your letter content below
        </p>
      </div>
      <div className="p-5 flex-1 flex flex-col min-h-0">
        <ReactQuill
          theme="snow"
          value={content}
          onChange={onChange}
          placeholder="Start typing your letter content here... The preview will update automatically as you type."
          className="quill-editor flex-1 flex flex-col"
          modules={quillModules}
          style={{ height: "100%" }}
        />
      </div>
    </div>
  );
});

Editor.displayName = "Editor";

export default Editor;

