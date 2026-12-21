"use client";

import { useEffect, useId, useRef } from "react";
import type { HomeImage } from "@/data/home-assets";
import styles from "./home-renewal.module.css";

type ScreenLightboxProps = {
  image: HomeImage | null;
  onClose: () => void;
};

export function ScreenLightbox({ image, onClose }: ScreenLightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    if (image) {
      if (!dialog.open) {
        dialog.showModal();
      }
      dialog.scrollTop = 0;
      return;
    }

    if (dialog.open) {
      dialog.close();
    }
  }, [image]);

  return (
    <dialog
      ref={dialogRef}
      className={styles.lightbox}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className={styles.lightboxBar}>
        <p id={titleId}>画面を拡大しています</p>
        <button type="button" className={styles.lightboxClose} onClick={onClose}>
          閉じる
        </button>
      </div>
      {image ? (
        // Native img keeps the original capture pixels in the dialog.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image.src} alt={image.alt} width={image.width} height={image.height} />
      ) : null}
    </dialog>
  );
}

type ExpandableScreenProps = {
  image: HomeImage;
  fullImage?: HomeImage;
  crop?: "practice" | "record" | "none";
  priority?: boolean;
  className?: string;
  onExpand: (image: HomeImage) => void;
};

export function ExpandableScreen({
  image,
  fullImage,
  crop = "none",
  priority = false,
  className = "",
  onExpand,
}: ExpandableScreenProps) {
  const cropClass =
    crop === "practice" ? styles.cropPractice : crop === "record" ? styles.cropRecord : "";

  return (
    <div className={`${styles.screenFigure} ${className}`}>
      <button
        type="button"
        className={styles.screenButton}
        onClick={() => onExpand(fullImage ?? image)}
      >
        <span className={`${styles.screenFrame} ${cropClass}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={image.src}
            alt={image.alt}
            width={image.width}
            height={image.height}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
          />
        </span>
        <span className={styles.expandLabel}>画面を拡大する</span>
      </button>
    </div>
  );
}
