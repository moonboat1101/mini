export const wxCloud = (globalThis as any).wx?.cloud;

export const cloudFunctions = {
  tarot: "genshinTarot",
  collection: "genshinCollection",
  prediction: "genshinPrediction",
} as const;
