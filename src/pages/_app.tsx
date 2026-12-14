import type { AppProps } from "next/app";
import '../styles/global.css'
import { Header } from "../components/Header";
import { SessionProvider as NextAuthProvider } from "next-auth/react";

function MyApp({ Component, pageProps }: AppProps) {
  return (
    <NextAuthProvider session={pageProps.session}>
      <Header />
      <Component {...pageProps} />;
    </NextAuthProvider>
  );
}

export default MyApp;
