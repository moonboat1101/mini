import { PropsWithChildren } from "react";
import { wxCloud } from "./services/cloud";
import "./styles/iconfont.less";
import "./styles/theme.less";

wxCloud?.init({ traceUser: true });

function App({ children }: PropsWithChildren<any>) {
  return children;
}

export default App;
