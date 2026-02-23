import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Button from "react-bootstrap/Button";
import Modal from "react-bootstrap/Modal";
import Image from "react-bootstrap/Image";

const TENOR_GIF =
  "https://media.tenor.com/cJhzOTWcYCoAAAAj/%E5%BF%AB%E4%B9%90-%E8%B7%B3%E8%88%9E.gif";

export default function App(): JSX.Element {
  const params = useMemo(() => new URLSearchParams(window.location.search), []);

  // Support base64-encoded query strings when mode=base64
  const decodeBase64 = (s: string): string | null => {
    try {
      // Normalize URL-safe base64
      const normalized = s.replace(/-/g, "+").replace(/_/g, "/");
      const pad = normalized.length % 4;
      const padded = normalized + (pad ? "=".repeat(4 - pad) : "");
      const decoded = atob(padded);
      // Convert binary string to UTF-8
      const percentEncoded = decoded
        .split("")
        .map((c) => "%" + c.charCodeAt(0).toString(16).padStart(2, "0"))
        .join("");
      return decodeURIComponent(percentEncoded);
    } catch (e) {
      return null;
    }
  };

  const rawQ = params.get("q") || "";
  const mode = params.get("mode") || "";
  const text = useMemo(() => {
    if (!rawQ) return "Will you be my valentine?";
    if (mode === "base64") {
      const dec = decodeBase64(rawQ);
      return dec ?? rawQ;
    }
    return rawQ;
  }, [rawQ, mode]);

  const [showGif, setShowGif] = useState(false);
  const [gifSrc, setGifSrc] = useState(TENOR_GIF);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const noBtnRef = useRef<HTMLButtonElement | null>(null);
  const [noPos, setNoPos] = useState({ left: 0, top: 0 });

  useEffect(() => {
    // Initialize No button in center of buttons area
    const init = () => {
      const container = containerRef.current;
      const btn = noBtnRef.current;
      if (!container || !btn) return;
      const cRect = container.getBoundingClientRect();
      const bRect = btn.getBoundingClientRect();
      const maxLeft = Math.max(0, cRect.width - bRect.width);
      const leftCenteredAt60 = Math.round(cRect.width * 0.65 - bRect.width / 2);
      const left = Math.min(Math.max(0, leftCenteredAt60), maxLeft);
      setNoPos({
        left,
        top: Math.round((cRect.height - bRect.height) / 2),
      });
    };
    init();
    window.addEventListener("resize", init);
    return () => window.removeEventListener("resize", init);
  }, []);

  const moveNoButton = useCallback(() => {
    const container = containerRef.current;
    const btn = noBtnRef.current;
    if (!container || !btn) return;

    const MIN_DIST = 80; // minimal displacement in pixels

    const cRect = container.getBoundingClientRect();
    const bRect = btn.getBoundingClientRect();
    const maxLeft = Math.max(0, cRect.width - bRect.width);
    const maxTop = Math.max(0, cRect.height - bRect.height);

    let left = Math.round(Math.random() * maxLeft);
    let top = Math.round(Math.random() * maxTop);

    const dx = left - noPos.left;
    const dy = top - noPos.top;
    let dist = Math.sqrt(dx * dx + dy * dy);

    // Try a few times to find a point at least MIN_DIST away
    let attempts = 0;
    while (dist < MIN_DIST && attempts < 10) {
      left = Math.round(Math.random() * maxLeft);
      top = Math.round(Math.random() * maxTop);
      const ndx = left - noPos.left;
      const ndy = top - noPos.top;
      dist = Math.sqrt(ndx * ndx + ndy * ndy);
      attempts += 1;
    }

    // If we still didn't find a far-enough spot, push it deterministically
    if (dist < MIN_DIST) {
      const angle = Math.random() * Math.PI * 2;
      left = Math.round(
        Math.min(Math.max(0, noPos.left + Math.cos(angle) * MIN_DIST), maxLeft),
      );
      top = Math.round(
        Math.min(Math.max(0, noPos.top + Math.sin(angle) * MIN_DIST), maxTop),
      );
    }

    setNoPos({ left, top });
  }, [noPos]);

  const handleNoEnter = () => {
    // Respect reduced motion preference using CSS; still update pos for layout
    moveNoButton();
  };

  const handleYes = () => setShowGif(true);

  const handleGifError = () => {
    // Fallback to local file if Tenor fails (user can place file at /happy-dance.gif)
    if (gifSrc !== "/happy-dance.gif") setGifSrc("/happy-dance.gif");
  };

  return (
    <div className="d-flex flex-column justify-content-center align-items-center min-vh-100 app-viewport">
      <div className="text-center px-3">
        <h1 className="display-4 center-text">{text}</h1>
      </div>

      <div ref={containerRef} className="buttons-area mt-4">
        <div className="d-flex align-items-center gap-3">
          <Button
            style={{ position: "relative", zIndex: 2 }}
            variant="success"
            size="lg"
            onClick={handleYes}
            aria-label="Yes"
          >
            Yes
          </Button>
          <div className="spacer" />
        </div>
        <div
          className="no-button"
          style={{ left: noPos.left, top: noPos.top, zIndex: 1 }}
        >
          <Button
            ref={noBtnRef}
            variant="danger"
            size="lg"
            onMouseEnter={handleNoEnter}
            onTouchStart={handleNoEnter}
            tabIndex={-1}
            aria-label="No"
          >
            No
          </Button>
        </div>
      </div>

      <Modal show={showGif} onHide={() => setShowGif(false)} centered>
        <Modal.Body className="d-flex justify-content-center">
          <Image
            src={gifSrc}
            alt="Happy dance"
            fluid
            onError={handleGifError}
          />
        </Modal.Body>
      </Modal>
      <div className="tip-button">
        <i>Was it a yes?</i>
        <a
          className=""
          href="https://tipme.in.th/coffeeandteawastaken"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Tip me"
        >
          <img
            src="https://www.owlstown.com/assets/icons/bmc-yellow-button-941f96a1.png"
            alt="Tip me"
          />
        </a>
      </div>
    </div>
  );
}
