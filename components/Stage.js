import { useRef, useSyncExternalStore } from "react";
import Picture from "./Picture";
import styles from "../styles/Picture.module.css";

const never = () => () => {};

// The whole picture, never cropped, framed like an atlas plate.
export default function Stage({ image }) {
  const stage = useRef(null);
  // iPhones can't put an element full screen, so the button is hidden there.
  const canExpand = useSyncExternalStore(never, () => document.fullscreenEnabled, () => false);
  const toggle = () => (document.fullscreenElement ? document.exitFullscreen() : stage.current.requestFullscreen());

  if (image.embed) {
    return (
      <figure className={styles.stage}>
        <iframe className={styles.video} src={image.embed} title={image.title} allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
      </figure>
    );
  }

  return (
    <figure className={styles.stage} ref={stage}>
      <div className={styles.frame}>
        <Picture src={image.url} alt={image.title} width={1600} height={1200} sizes="(min-width: 960px) 60vw, 100vw" priority />
      </div>
      {image.url && canExpand && (
        <button type="button" className={styles.expand} onClick={toggle}>Full screen</button>
      )}
    </figure>
  );
}
