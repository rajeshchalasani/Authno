import React, { useEffect, useRef } from "react";
import Quill from "quill";
import "quill/dist/quill.snow.css"; // or 'quill.bubble.css'

const QuillEditor = ({ value, onChange, onBlur }) => {
  const editorRef = useRef(null);
  const quillRef = useRef(null);

  useEffect(() => {
    if (editorRef.current && !quillRef.current) {
      quillRef.current = new Quill(editorRef.current, {
        theme: "snow",
        modules: {
          toolbar: [
            [{ header: [1, 2, 3, 4, 5, 6, false] }],
            ["bold", "italic", "underline", "strike"],
            [{ list: "ordered" }, { list: "bullet" }],
            ["link", "image"],
            ["clean"],
          ],
        },
      });

      quillRef.current.on("text-change", (delta, oldDelta, source) => {
        if (source === "user") {
          onChange(quillRef.current.root.innerHTML);
        }
      });

      quillRef.current.root.addEventListener("blur", () => {
        onBlur();
      });
    }

    // Set initial content
    if (quillRef.current && value !== quillRef.current.root.innerHTML) {
        const delta = quillRef.current.clipboard.convert(value);
        quillRef.current.setContents(delta, 'silent');
    }

  }, [value, onChange, onBlur]);

  return <div ref={editorRef} style={{ minHeight: "400px", backgroundColor: "#0f0f10", color: "white" }} />;
};

export default QuillEditor;
