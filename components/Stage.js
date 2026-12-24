import { useRef, useSyncExternalStore } from "react";
import Picture from "./Picture";
import styles from "../styles/Picture.module.css";

const never = () => () => {};

// The whole picture, never cropped, over a blurred copy that fills the leftover space.
export default function Stage({ image }) {
  const stage = useRef(null);
  // iPhones can't put an element full screen, so the button is hidden there.
  const canExpand = useSyncExternalStore(never, () => document.fullscreenEnabled, () => false);
  const toggle = () => (document.fullscreenElement ? document.exitFullscreen() : stage.current.requestFullscreen());

  if (image.embed) {
    return (
      <figure className={styles.stage}>
        <iframe src={image.embed} title={image.title} allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
      </figure>
    );
  }

  return (
    <figure className={styles.stage} ref={stage}>
      {image.url && (
        <span className={styles.backdrop} aria-hidden="true">
          <Picture src={image.url} alt="" fill sizes="20vw" />
        </span>
      )}
      <Picture src={image.url} alt={image.title} fill sizes="100vw" priority />
      {image.url && canExpand && (
        <button type="button" className={styles.expand} onClick={toggle}>Full screen</button>
      )}
    </figure>
  );
}
