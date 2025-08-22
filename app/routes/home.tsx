import { useState } from "react";
import type { Route } from "./+types/Home";
import CSSVariables from "./public/CSSVariables";
import styles from "./Home.module.scss"
import api from "~/shared/api";
import { useLoaderData } from "react-router";
export function meta({ }: Route.MetaArgs) {
  return [
    { title: "CoreIQ - PPS-RAG Frontend" },
    { name: "description", content: "CoreIQ 스타일 가이드 적용" },
  ];
}


export default function Home() {
  const [currentPage, setCurrentPage] = useState("home");

  if (currentPage === "css-variables") {
    return <CSSVariables onBack={() => setCurrentPage("home")} />;
  }

  return (
    <>
      <section className={styles.home}>
        <h1 className={styles.home__title}>CoreIQ</h1>
        <p className={styles.home__desc}>스타일 가이드가 적용된 PPS-RAG 프론트엔드</p>

        <button
          onClick={() => setCurrentPage("css-variables")}
          className={styles.home__cta}
        >
          CSS Variables 보기
        </button>
      </section>
    </>
  );
}
