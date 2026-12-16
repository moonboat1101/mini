export default defineAppConfig({
  lazyCodeLoading: "requiredComponents",
  pages: [
    "pages/index/index",
    "pages/GenshinCollection/index",
    "pages/GenshinPrediction/index",
    "pages/GenshinGacha/index",
    "pages/HanDou/index",
    "pages/Sudoku/index",
    "pages/Pokemon/index",
    "pages/ScriptRecord/index",
    "pages/GenshinTarot/index",
    "pages/About/index",
  ],
  window: {
    backgroundTextStyle: "dark",
    backgroundColor: "#FFFFFF",
    backgroundColorTop: "#FFFFFF",
    backgroundColorBottom: "#FFFFFF",
    navigationBarBackgroundColor: "#FFFFFF",
    navigationBarTextStyle: "black",
  },
});
