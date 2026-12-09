import logoImg from "@/assets/logo.jpeg";
import ownerImg from "@/assets/owner.jpeg";
import store1 from "@/assets/WhatsApp Image 2026-12-09 at 1.55.40 PM.jpeg";
import store2 from "@/assets/WhatsApp Image 2026-12-09 at 1.59.07 PM.jpeg";
import store3 from "@/assets/WhatsApp Image 2026-12-09 at 1.59.08 PM.jpeg";
import store4 from "@/assets/WhatsApp Image 2026-12-09 at 1.59.09 PM.jpeg";
import store5 from "@/assets/WhatsApp Image 2026-12-09 at 1.59.10 PM.jpeg";

export const SHOP_IMAGES = {
  logo: logoImg,
  owner: ownerImg,
  storeGallery: [store1, store2, store3, store4, store5],
} as const;
