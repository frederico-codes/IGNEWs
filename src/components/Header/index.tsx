import Link from "next/link";
import { SignInButton } from "../SignInButton";
import styles from "./styles.module.scss";
import { useRouter } from "next/router";

export function Header() {
  const { asPath } = useRouter()

  return (
    <header className={styles.headerContainer}>
      <div className={styles.headerContent}>
        <img src="/images/ig.news.svg" alt="logo" />
        <nav>
          <Link
          href='/' className={asPath === '/' ? styles.active : ''}>
          Home
          </Link>
          <Link 
          href='/posts' 
          className={asPath === '/posts' ? styles.active : ''}>
            Posts
          </Link>
        </nav>

        <SignInButton/>
      </div>
    </header>
  );
}
