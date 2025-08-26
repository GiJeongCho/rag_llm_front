// import {useState} from "react";
import styles from "./HomePage.module.scss"
// import type {Route} from "../../../.react-router/types/app/routes/HomePage/+types/HomePage";

export function meta() {
    return [
        {title: "CoreIQ Business"},
        // { name: "description", content: "CoreIQ 스타일 가이드 적용" },
    ];
}


const HomePage = () => {
    // const [currentPage, setCurrentPage] = useState("home");


    return (
        <>
            <section className={styles.home}>
                <h1 className={styles.home_title}>
                    CoreIQ
                </h1>
            </section>
        </>
    );
};

export default HomePage;
