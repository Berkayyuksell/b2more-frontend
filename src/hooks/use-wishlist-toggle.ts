"use client";

import { useRouter } from "next/navigation";
import axios from "axios";
import { wishlistApi } from "@/lib/services";
import { useAuthStore } from "@/store/auth-store";

export function useWishlistToggle() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);

  const toggleWishlist = async (
    productId: number,
    inWishlist: boolean,
  ): Promise<boolean | null> => {
    if (!user) {
      router.push("/login");
      return null;
    }

    const next = !inWishlist;
    try {
      await wishlistApi.toggle({ product_id: productId, toggle: next });
      return next;
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 401) {
        router.push("/login");
        return null;
      }
      throw err;
    }
  };

  return { toggleWishlist };
}
