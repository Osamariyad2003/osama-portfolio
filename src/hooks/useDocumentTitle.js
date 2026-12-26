import { useEffect } from "react";

const DEFAULT_TITLE = "Osama Riyad — Software Engineer";

export default function useDocumentTitle(pageTitle) {
  useEffect(() => {
    document.title = pageTitle ? `${pageTitle} — Osama Riyad` : DEFAULT_TITLE;
  }, [pageTitle]);
}
