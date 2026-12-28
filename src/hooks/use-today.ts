import { useEffect, useState } from "react";

/** Today's date (yyyy-mm-dd), read in the browser after load. Empty until then. */
export function useToday(): string {
  const [today, setToday] = useState("");
  useEffect(() => {
    setToday(new Date().toISOString().slice(0, 10));
  }, []);
  return today;
}
