import "./storage/GameStateStorage.js";
import "./network/NetworkSession.js";
import { jsx } from "../vendor/react-jsx-runtime.js";
import { createRoot } from "../vendor/react-dom-client.js";
import App from "./App.js";
createRoot(document.getElementById("root")).render(/* @__PURE__ */ jsx(App, {}));

================================================================================
