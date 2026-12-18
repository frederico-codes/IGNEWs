import { getPrismicClient } from "@/src/services/prismic";
import { GetStaticPaths, GetStaticProps} from "next";
import { asText, asHTML } from "@prismicio/client";
import Head from "next/head";
import styles from '../post.module.scss'
import type { RichTextField } from "@prismicio/client";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useRouter } from "next/router";
import { useEffect } from "react";

interface PostPreviewProps{
  post:{
    slug: string
    title: string
    content:string
    updatedAt: string
  }
}

export default function PostPreview({post} : PostPreviewProps){
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if(session?.activeSubscription){
      router.push(`/posts/${post.slug}`)
    }
  }, [session, router, post.slug])

  if (status === "loading" || session?.activeSubscription) {
    return null;
  }

  return(
    <>
      <Head>
        <title>{ post.title } | Ignews</title>
      </Head>
      <main className={styles.container}>
        <article className={styles.post}>
          <h1>{ post.title }</h1>
          <time>{post.updatedAt}</time>
          <div className={`${styles.postContent} ${styles.previewContent} `}dangerouslySetInnerHTML={{ __html:post.content}}/>
          <div className={styles.continueReading}>
            Wanna continue reading? 
            <Link href='/'>Subscribe now 😍</Link>
          </div>
        </article>
      </main>    
    </>

  )
}

export const getStaticPaths: GetStaticPaths = () => {
  return{
    paths:[],
    fallback: 'blocking'
  }
}

export const getStaticProps: GetStaticProps = async ({params}) => {
  const  slug  = params?.slug

  if(typeof slug !== "string"){
    return{
      notFound:true
    }
  }

  const prismic = getPrismicClient()

  const response = await prismic.getByUID('publication', String(slug), {})

  const post = {
    slug,
    title: asText(response.data.title),
    content: asHTML(response.data.content.slice(0,1) as RichTextField),
    updatedAt: new Date(response.last_publication_date).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    })
    

  }

  return{
    props:{post},
    redirect:60 * 30,//30 minutos
  }
}