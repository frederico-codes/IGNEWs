import type { InferGetStaticPropsType, GetStaticPropsContext } from "next";
import { SliceZone } from "@prismicio/react";
import { getPrismicClient } from "../services/prismic";
import { components } from "../slices";

type Params = { uid: string };

export async function getStaticProps({
  params,
  previewData,
}: GetStaticPropsContext<Params>) {
  if (!params) {
    return { notFound: true };
  }

  const client = getPrismicClient();
  const page = await client.getByUID("page", params.uid);

  return { props: { page } };
}

export default function Page({
  page,
}: InferGetStaticPropsType<typeof getStaticProps>) {
  return <SliceZone slices={page.data.slices} components={components} />;
}

export async function getStaticPaths() {
  const client = getPrismicClient();
  const pages = await client.getAllByType("page");

  return {
    paths: pages.map((page) => ({ params: { uid: page.uid } })),
    fallback: false,
  };
}
