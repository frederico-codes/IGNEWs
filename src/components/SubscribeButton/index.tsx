import { useSession, signIn } from "next-auth/react";
import styles from "./styles.module.scss";
import { api } from "@/src/services/api";
import { useRouter } from "next/router";

interface SubscribeButtonProps {
  priceId: string;
}

export function SubscribeButton({ priceId }: SubscribeButtonProps) {
  const { data: session } = useSession();
  const router = useRouter()

  async function handleSubscribe() {
    if (!session) {
      signIn("github");
      return;
    }

    if(session.activeSubscription){
      router.push('/posts')
      return
    }

    try {
      const response = await api.post("/subscribe");
      const { url } = response.data;

      window.location.href = url;
    } catch (err) {
      if(err instanceof Error){
        alert(err.message);
      }else{
        alert('Erro ao realizar assinatura.')
      }
    }
  }

  return (
    <button
      type="button"
      className={styles.subscribeButton}
      onClick={handleSubscribe}
    >
      Subscribe now
    </button>
  );
}
