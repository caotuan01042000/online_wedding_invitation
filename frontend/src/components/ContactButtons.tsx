import { SiMessenger, SiZalo } from "react-icons/si";
import styles from "./ContactButtons.module.css";

const MESSENGER_URL = process.env.NEXT_PUBLIC_MESSENGER_URL;
const ZALO_URL = process.env.NEXT_PUBLIC_ZALO_URL;

export default function ContactButtons() {
  return (
    <div className={styles.wrapper}>
      <a
        href={MESSENGER_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={`${styles.button} ${styles.messenger}`}
        aria-label="Nhắn tin qua Messenger"
        title="Nhắn tin qua Messenger"
      >
        <SiMessenger size={26} aria-hidden="true" />
      </a>
      <a
        href={ZALO_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={`${styles.button} ${styles.zalo}`}
        aria-label="Nhắn tin qua Zalo"
        title="Nhắn tin qua Zalo"
      >
        <SiZalo size={32} aria-hidden="true" />
      </a>
    </div>
  );
}