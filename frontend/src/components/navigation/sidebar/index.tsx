import { useEffect, useRef } from "react";
import styles from "./sidebar.module.scss";
import { MenuLinks } from "../menu-links";
import { Button } from "@/components/common";
import { ThemeToggle } from "@/components/common";
import type { JSX } from "react";

type SidebarProps = {
  id: string;
  isOpen: boolean;
  onClose: () => void;
};

const Sidebar = ({ id, isOpen, onClose }: SidebarProps): JSX.Element | null => {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    // Move focus into the drawer when it opens.
    closeButtonRef.current?.focus();
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  return (
    <div className={styles.overlay} aria-hidden={false}>
      <button
        type="button"
        className={styles.backdrop}
        aria-label="Close menu"
        onClick={onClose}
        tabIndex={-1}
      />
      <div
        id={id}
        className={styles.wrapper}
        role="dialog"
        aria-modal="true"
        aria-label="Site navigation"
      >
        <div className={styles.drawerHeader}>
          <span className={styles.drawerTitle}>Menu</span>
          <div className={styles.drawerHeaderActions}>
            <ThemeToggle />
            <Button
              ref={closeButtonRef}
              className={styles.closeButton}
              onClick={onClose}
              defaultButtonType="danger"
              aria-label="Close menu"
              type="button"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="48"
                height="48"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  fill="currentColor"
                  d="M19 6.41L17.59 5L12 10.59L6.41 5L5 6.41L10.59 12L5 17.59L6.41 19L12 13.41L17.59 19L19 17.59L13.41 12L19 6.41Z"
                />
              </svg>
            </Button>
          </div>
        </div>
        <nav className={styles.drawerNav} aria-label="Primary">
          <MenuLinks onClickLink={onClose} />
        </nav>
      </div>
    </div>
  );
};

export default Sidebar;
