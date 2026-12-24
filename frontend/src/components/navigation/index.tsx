"use client";
import React, { useCallback, useEffect, useRef, useState } from "react";
import Navbar from "./navbar";
import Sidebar from "./sidebar";

const Navigation = () => {
  const [isOpen, setIsOpen] = useState(false);
  const hamburgerRef = useRef<HTMLButtonElement>(null);
  const drawerId = "primary-navigation-drawer";

  const open = useCallback(() => {
    setIsOpen(true);
  }, []);

  const close = useCallback(() => {
    setIsOpen(false);
    hamburgerRef.current?.focus();
  }, []);

  const toggle = useCallback(() => {
    setIsOpen((prev) => {
      const next = !prev;
      if (!next) {
        // Returning focus when closing via toggle/escape/backdrop.
        // Use rAF so focus lands after visibility changes.
        requestAnimationFrame(() => hamburgerRef.current?.focus());
      }
      return next;
    });
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setIsOpen(false);
        requestAnimationFrame(() => hamburgerRef.current?.focus());
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  // Close the drawer if viewport grows past mobile breakpoint.
  useEffect(() => {
    const media = window.matchMedia("(max-width: 768px)");
    const handleChange = (event: MediaQueryListEvent) => {
      if (!event.matches) {
        setIsOpen(false);
      }
    };

    media.addEventListener("change", handleChange);
    return () => media.removeEventListener("change", handleChange);
  }, []);

  return (
    <>
      <Sidebar
        id={drawerId}
        isOpen={isOpen}
        onClose={() => {
          setIsOpen(false);
          requestAnimationFrame(() => hamburgerRef.current?.focus());
        }}
      />
      <Navbar
        isOpen={isOpen}
        onOpen={open}
        toggle={toggle}
        drawerId={drawerId}
        hamburgerRef={hamburgerRef}
      />
    </>
  );
};

export default Navigation;
