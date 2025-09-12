// app/shared/ui/Markdown/ClientStreamdown.tsx
import { lazy, Suspense, useEffect, useRef } from "react";
import styles from "./Markdown.module.scss";
import classNames from "classnames/bind";

const cx = classNames.bind(styles);

const StreamdownLazy = lazy(() =>
  import("streamdown").then((m) => ({ default: m.Streamdown }))
);

const ClientStreamdown = ({ children }: { children: string }) => {
    const rootRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        const root = rootRef.current;
        if (!root) return;
        root.querySelectorAll('[data-streamdown="code-block"].dark\\:hidden, [data-streamdown="code-block"] .dark\\:hidden')
          .forEach(el => el.remove());
        root.querySelectorAll('[data-streamdown="code-block"].dark\\:block, [data-streamdown="code-block"] .dark\\:block')
          .forEach(el => {
            (el as HTMLElement).style.display = "block";
            (el as HTMLElement).classList.remove("hidden");
          });
      }, [children]);

    return (
    <Suspense
      fallback={
        <div className={cx("markdown")}>
          <pre style={{ whiteSpace: "pre-wrap" }}>{children}</pre>
        </div>
      }
    >
        <div ref ={rootRef} className={cx("markdown")}>
        <StreamdownLazy
            key={`sd-${children?.length || 0}`}
            parseIncompleteMarkdown={true}
            components={{p: "div"}}
            shikiTheme={["github-dark", "github-dark"]}
            allowedImagePrefixes={["*"]}
            allowedLinkPrefixes={["*"]}
        >
            {children}
        </StreamdownLazy>
      </div>
    </Suspense>
  );
}
export default ClientStreamdown;