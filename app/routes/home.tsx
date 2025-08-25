import { useState } from "react";
import type { Route } from "./+types/Home";
import CSSVariables from "./(public)/CSSVariables";
import styles from "./Home.module.scss"
import api from "~/shared/api";
import { useLoaderData } from "react-router";
export function meta({ }: Route.MetaArgs) {
  return [
    { title: "CoreIQ Business" },
    // { name: "description", content: "CoreIQ 스타일 가이드 적용" },
  ];
}


const Home = () => {
  const [currentPage, setCurrentPage] = useState("home");

  // if (currentPage === "css-variables") {
  //   return <CSSVariables onBack={() => setCurrentPage("home")} />;
  // }

  return (
    <>
      <section className={styles.home}>
        {/*
        <p className={styles.home_desc}>스타일 가이드가 적용된 PPS-RAG 프론트엔드</p>

        <button
          onClick={() => setCurrentPage("css-variables")}
          className={styles.home_cta}
        >
          CSS Variables 보기
        </button> */}
        <h1 className={styles.home_title}>
        CoreIQ
        </h1>
      </section>
    </>
  );
};

export default Home;
