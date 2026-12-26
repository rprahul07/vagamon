import { useEffect } from "react";

const HOME_TITLE = document.title;

/** Names the browser tab while a page is open, and restores it afterwards. */
export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = `${title} | VagamonHub`;
    return () => {
      document.title = HOME_TITLE;
    };
  }, [title]);
}
