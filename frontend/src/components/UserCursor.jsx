import React, { useEffect, useRef, useState } from 'react';

/**
 * UserCursor — React Bits Pro Collaborator Cursor Component
 * 
 * Features:
 * - Live collaborator cursor with customizable name tag pill ("LensBite")
 * - Butter-smooth spring / lerp physics via requestAnimationFrame
 * - Direction-aware tilt with smooth angular damping
 * - Zero React re-renders on pointer movement (direct transform mutation via refs)
 * - Safe touch & mobile detection (coarse pointer bypass)
 * - Click bounce / pulse feedback
 * 
 * @param {Object} props
 * @param {string} [props.name="LensBite"] - Name displayed in the collaborator pill
 * @param {string} [props.color="#16A34A"] - Primary color for arrow & tag pill
 * @param {string} [props.textColor="#FFFFFF"] - Pill text color
 * @param {number} [props.size=24] - Size of the cursor arrow in pixels
 * @param {number} [props.tilt=-15] - Resting tilt angle in degrees
 * @param {boolean} [props.directionAwareTilt=true] - Smoothly tilt based on velocity direction
 * @param {boolean} [props.showLabel=true] - Whether to display the name tag pill
 * @param {boolean} [props.hideNativeCursor=false] - Hide OS cursor inside container
 * @param {string} [props.trigger="always"] - "always" | "hover" | "press"
 * @param {boolean} [props.fullScreen=true] - Cover entire viewport
 */
export default function UserCursor({
  name = 'LensBite',
  color = '#16A34A',
  textColor = '#FFFFFF',
  size = 24,
  tilt = -15,
  directionAwareTilt = true,
  showLabel = true,
  hideNativeCursor = false,
  trigger = 'always',
  fullScreen = true,
}) {
  const cursorRef = useRef(null);
  const arrowRef = useRef(null);
  const pillRef = useRef(null);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  useEffect(() => {
    // Detect coarse pointer (mobile / touch devices) to prevent interfering with touch
    const mql = window.matchMedia('(pointer: coarse)');
    if (mql.matches || 'ontouchstart' in window) {
      setIsTouchDevice(true);
      return;
    }

    const state = {
      mouseX: -100,
      mouseY: -100,
      currX: -100,
      currY: -100,
      vx: 0,
      vy: 0,
      currTilt: tilt,
      targetTilt: tilt,
      isVisible: trigger === 'always',
      isPressed: false,
      rafId: null,
    };

    // Smooth physics constants
    const LERP = 0.22;
    const TILT_LERP = 0.15;

    const onPointerMove = (e) => {
      state.mouseX = e.clientX;
      state.mouseY = e.clientY;
      if (!state.isVisible && trigger !== 'press') {
        state.isVisible = true;
      }
    };

    const onPointerDown = () => {
      state.isPressed = true;
      if (trigger === 'press') state.isVisible = true;
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${state.currX}px, ${state.currY}px, 0) scale(0.92)`;
      }
    };

    const onPointerUp = () => {
      state.isPressed = false;
      if (trigger === 'press') state.isVisible = false;
    };

    const onMouseLeave = () => {
      state.isVisible = false;
    };

    const onMouseEnter = () => {
      if (trigger === 'always') state.isVisible = true;
    };

    // Continuous 60-120Hz Animation Frame Loop
    const loop = () => {
      state.rafId = requestAnimationFrame(loop);

      if (!cursorRef.current) return;

      // Update positions with lerp physics
      const prevX = state.currX;
      const prevY = state.currY;
      state.currX += (state.mouseX - state.currX) * LERP;
      state.currY += (state.mouseY - state.currY) * LERP;

      const vx = state.currX - prevX;
      const vy = state.currY - prevY;
      const speed = Math.hypot(vx, vy);

      // Calculate direction-aware tilt
      if (directionAwareTilt && speed > 1.2) {
        const motionAngle = Math.atan2(vy, vx) * (180 / Math.PI);
        // Normalize angle difference towards resting angle
        state.targetTilt = motionAngle * 0.25 + tilt * 0.75;
      } else {
        state.targetTilt = tilt;
      }

      state.currTilt += (state.targetTilt - state.currTilt) * TILT_LERP;

      // Apply transforms directly to DOM elements (zero React re-renders)
      const scale = state.isPressed ? 0.92 : 1;
      cursorRef.current.style.transform = `translate3d(${state.currX}px, ${state.currY}px, 0) scale(${scale})`;
      cursorRef.current.style.opacity = state.isVisible && state.currX > -50 ? '1' : '0';

      if (arrowRef.current) {
        arrowRef.current.style.transform = `rotate(${state.currTilt}deg)`;
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    document.addEventListener('mouseenter', onMouseEnter);

    loop();

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('mouseleave', onMouseLeave);
      document.removeEventListener('mouseenter', onMouseEnter);
      if (state.rafId) cancelAnimationFrame(state.rafId);
    };
  }, [tilt, directionAwareTilt, trigger]);

  // Don't render custom cursor on touch/mobile devices
  if (isTouchDevice) return null;

  return (
    <div
      className={`pointer-events-none z-[99999] overflow-visible select-none ${
        fullScreen ? 'fixed inset-0' : 'absolute inset-0'
      } ${hideNativeCursor ? 'cursor-none' : ''}`}
      aria-hidden="true"
    >
      <div
        ref={cursorRef}
        className="absolute top-0 left-0 will-change-transform transition-opacity duration-200 flex items-start"
        style={{
          transform: 'translate3d(-100px, -100px, 0)',
          opacity: 0,
        }}
      >
        {/* SVG Collaborator Pointer Arrow */}
        <div
          ref={arrowRef}
          className="will-change-transform origin-top-left drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)]"
          style={{ width: size, height: size }}
        >
          <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <polygon
              points="2,2 2,19 7,14 11,22 14.5,20.5 10.5,13 18,13"
              fill={color}
              stroke="#FFFFFF"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* Collaborator Name Tag Pill */}
        {showLabel && (
          <div
            ref={pillRef}
            className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wide shadow-lg shadow-black/25 backdrop-blur-md border border-white/30 whitespace-nowrap -ml-1 mt-3"
            style={{
              backgroundColor: color,
              color: textColor,
            }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
            <span>{name}</span>
          </div>
        )}
      </div>
    </div>
  );
}

