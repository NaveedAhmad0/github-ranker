import "dotenv/config";
import { createApp } from "./app";
const PORT = parseInt(process.env.PORT ?? "3000", 10);

createApp().listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Token ${process.env.GITHUB_TOKEN ? "Present" : "Not Present"}`);
});
