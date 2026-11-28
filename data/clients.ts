/**
 * Seven client marks. The originals were WordPress `admin-ajax` exports with no
 * names attached, so they are numbered rather than given invented ones.
 *
 * OUTSTANDING CLIENT ITEM: real company names + permission to display them.
 * Until then `name` is null and the alt text falls back to a neutral
 * description — never a fabricated brand name.
 *
 * Intrinsic sizes are recorded because these are raster marks at wildly
 * different aspect ratios; without them the row reflows on load.
 */

export type Client = {
  file: string;
  name: string | null;
  w: number;
  h: number;
};

export const CLIENTS: ReadonlyArray<Client> = [
  { file: "client-1.png", name: null, w: 173, h: 72 },
  { file: "client-2.png", name: null, w: 262, h: 73 },
  { file: "client-3.png", name: null, w: 244, h: 63 },
  { file: "client-4.png", name: null, w: 178, h: 36 },
  { file: "client-5.png", name: null, w: 256, h: 44 },
  { file: "client-6.png", name: null, w: 241, h: 48 },
  { file: "client-7.png", name: null, w: 213, h: 51 },
] as const;
