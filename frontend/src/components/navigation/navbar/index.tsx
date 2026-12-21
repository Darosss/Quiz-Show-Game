import React, { FC, RefObject } from "react";
import styles from "./navbar.module.scss";
import Logo from "./Logo";
import { MenuLinks } from "../menu-links";
import { Button } from "@/components/common";
import { ThemeToggle } from "@/components/common";

type NavbarProps = {
  isOpen: boolean;
  onOpen: () => void;
  toggle: () => void;
  drawerId: string;
  hamburgerRef: RefObject<HTMLButtonElement | null>;
};

const Navbar: FC<NavbarProps> = ({
  isOpen,
  onOpen,
  toggle,
  drawerId,
  hamburgerRef,
}) => {
  return (
    <>
      <div className={styles.wrapper}>
        <div className={styles.inner}>
          <Logo />
          <nav className={styles.desktopNav} aria-label="Primary">
            <MenuLinks />
          </nav>
          <div className={styles.actions}>
            <ThemeToggle />
            <Button
              ref={hamburgerRef}
              defaultButtonType="primary"
              type="button"
              className={styles.hamburgerMenu}
              onClick={toggle}
              aria-label={isOpen ? "Close menu" : "Open menu"}
              aria-expanded={isOpen}
              aria-controls={drawerId}
              aria-haspopup="dialog"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="40"
                height="40"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  fill="currentColor"
                  d="M3 6h18v2H3V6m0 5h18v2H3v-2m0 5h18v2H3v-2Z"
                />
              </svg>
            </Button>
          </div>
        </div>
      </div>
    </>
  );
};

export default Navbar;
