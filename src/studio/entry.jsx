import { createElement } from "react";
import { createRoot } from "react-dom/client";
const root = createRoot(document.getElementById("root"));
if (new URLSearchParams(location.search).has("classic")) {
  Promise.all([import("markdown-it"), import("js-yaml")]).then(([md, yaml]) => {
    window.markdownit = md.default;
    window.jsyaml = yaml;
    const icons = document.createElement("script");
    icons.src = "https://code.iconify.design/3/3.1.1/iconify.min.js";
    document.head.append(icons);
    return Promise.all([import("../App"), import("../components/Toast")]).then(
      ([{ default: App }, { ToastProvider }]) =>
        root.render(createElement(ToastProvider, null, createElement(App))),
    );
  });
} else {
  import("./Studio").then(({ default: Studio }) =>
    root.render(createElement(Studio)),
  );
}
