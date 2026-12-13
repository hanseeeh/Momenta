export type StickerAsset = {
  id: string;
  name: string;
  /** PNG transparan di /public/stickers/, idealnya 300–500 px. */
  src: string;
};

// Tambah entri di sini tiap kali naruh file baru di /public/stickers/.
export const STICKERS: StickerAsset[] = [
  // { id: "heart", name: "Heart", src: "/stickers/heart.png" },
];
