import { createApp } from "vue";
import { createPinia } from "pinia";
import App from "./App.vue";
import './styles/tailwind.css'
import "./style.sass";
import router from "./router/index.ts";
import { invoke } from "@tauri-apps/api/core";

async function bootstrap() {
  try {
    const path = await invoke<string>("initialize_storage");
    console.log("WAIfu storage initialized:", path);
    const app = createApp(App);

    app.use(createPinia());
    app.use(router)

    app.mount("#app");
  } catch (error) {
    console.error("Failed to initialize storage:", error);
  }
}
bootstrap();

