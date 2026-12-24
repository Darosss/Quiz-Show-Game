"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import Link from "next/link";
import styles from "./navbar.module.scss";

const Logo = () => {
  const [showButton, setShowButton] = useState(false);

  useEffect(() => {
    const changeNavButton = () => {
      if (window.scrollY >= 400 && window.innerWidth < 768) {
        setShowButton(true);
      } else {
        setShowButton(false);
      }
    };

    changeNavButton();
    window.addEventListener("scroll", changeNavButton);
    window.addEventListener("resize", changeNavButton);
    return () => {
      window.removeEventListener("scroll", changeNavButton);
      window.removeEventListener("resize", changeNavButton);
    };
  }, []);

  return (
    <Link
      href="/"
      className={styles.logoLink}
      style={{ display: showButton ? "none" : "block" }}
      aria-label="Quiz Show home"
    >
      <Image
        src="/images/logo.png"
        alt="Logo"
        sizes="(max-width: 768px) 72px, 96px"
        fill
        priority={true}
      />
    </Link>
  );
};

export default Logo;
