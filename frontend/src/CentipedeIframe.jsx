// src/CentipedeIframe.jsx
import React, { forwardRef } from "react";

const CentipedeIframe = forwardRef((props, ref) => (
  <iframe
    ref={ref}
    src="/centipede.html"
    style={{
      position: "fixed",
      top: 0,
      left: 0,
      width: "100%",
      height: "100%",
      border: "none",
      zIndex: -2,
      pointerEvents: "none",
    }}
    title="centipede"
  />
));

export default CentipedeIframe;
