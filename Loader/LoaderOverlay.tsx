"use client";
import "./LoaderOverlay.css";

export default function LoaderOverlay() {
  return (
    <div className="loader-overlay">
      <div className="loader-wrapper">
        <div className="glow-circle"></div>

        <div className="loader-container">
          <div className="person">
            <div className="head"></div>
            <div className="body">
              <div className="arms"></div>
            </div>
          </div>
          <div className="person">
            <div className="head"></div>
            <div className="body">
              <div className="arms"></div>
            </div>
          </div>
          <div className="person">
            <div className="head"></div>
            <div className="body">
              <div className="arms"></div>
            </div>
          </div>
        </div>

        <div className="text">LOADING</div>

        <div className="dots">
          <div className="dot"></div>
          <div className="dot"></div>
          <div className="dot"></div>
        </div>
      </div>
    </div>
  );
}
