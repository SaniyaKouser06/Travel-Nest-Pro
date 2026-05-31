import { useEffect, useState } from "react";
import { homestaysApi } from "@/lib/api";
import { getAllHomestays, HOMESTAY_UPDATED_EVENT_NAME } from "@/lib/homestayStore";
import { adaptHomestay, type FrontendHomestay } from "@/lib/homestayApiAdapter";

export const useHomestays = () => {
  const [homestays, setHomestays] = useState<FrontendHomestay[]>(() => getAllHomestays());

  useEffect(() => {
    let ignore = false;

    const mergeHomestays = (primary: FrontendHomestay[], secondary: FrontendHomestay[]) => {
      const map = new Map<string, FrontendHomestay>();
      [...primary, ...secondary].forEach((item) => map.set(String(item.id), item));
      return Array.from(map.values());
    };

    const refreshHomestays = async () => {
      const fallbackHomestays = getAllHomestays();

      try {
        const response = await homestaysApi.getAll();
        if (!ignore && Array.isArray(response)) {
          const apiHomestays = response.map(adaptHomestay);
          setHomestays(mergeHomestays(apiHomestays, fallbackHomestays));
        }
      } catch {
        if (!ignore) {
          setHomestays(fallbackHomestays);
        }
      }
    };

    refreshHomestays();

    const handleHomestaysUpdated = () => {
      void refreshHomestays();
    };

    window.addEventListener(HOMESTAY_UPDATED_EVENT_NAME, handleHomestaysUpdated);

    return () => {
      ignore = true;
      window.removeEventListener(HOMESTAY_UPDATED_EVENT_NAME, handleHomestaysUpdated);
    };
  }, []);

  return homestays;
};
