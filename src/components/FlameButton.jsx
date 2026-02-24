import React, { useState } from "react";
import { ReactComponent as FlameSVG } from "../assets/flame.svg";

function FlameButton() {
    const [lit, setLit] = useState(false);
  
    return (
      <button
        onClick={() => setLit((v) => !v)}
        className={`p-2 border-2 border-white rounded-md flex items-center justify-center transition-all duration-300 hover:scale-105 ${
          lit ? "bg-white/5 shadow-[0_0_15px_3px_rgba(255,120,0,0.4)]" : ""
        }`}
      >
        <FlameSVG
          width="22"
          height="22"
          className={`transition-all duration-500 ${
            lit
              ? "text-orange-400 animate-flame"
              : "text-white drop-shadow-[0_0_2px_#ffffff80]"
          }`}
        />
      </button>
    );
  }

export default FlameButton;
