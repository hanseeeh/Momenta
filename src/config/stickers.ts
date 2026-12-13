export type StickerAsset = {
  id: string;
  name: string;
  /** PNG/SVG transparan di /public/stickers/, idealnya 300–500 px. */
  src: string;
};

// Tambah entri di sini tiap kali naruh file baru di /public/stickers/.
// Yang SVG cuma contoh; ganti dengan PNG desain sendiri.
export const STICKERS: StickerAsset[] = [
  { id: "heart", name: "Heart", src: "/stickers/heart.svg" },
  { id: "star", name: "Star", src: "/stickers/star.svg" },
  { id: "sparkle", name: "Sparkle", src: "/stickers/sparkle.svg" },
  { id: "smile", name: "Smile", src: "/stickers/smile.svg" },
  { id: "crown", name: "Crown", src: "/stickers/crown.svg" },
  { id: "wow", name: "Wow", src: "/stickers/wow.svg" },
];
