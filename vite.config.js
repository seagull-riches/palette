import { defineConfig } from "vite";

const isGitHubActions = process.env.GITHUB_ACTIONS === "true";
const repository = process.env.GITHUB_REPOSITORY ?? "";
const repoName = repository.includes("/") ? repository.split("/")[1] : "";

export default defineConfig({
  // Build with repo subpath in CI so GitHub Pages works under <user>.github.io/<repo>/.
  base: isGitHubActions && repoName ? `/${repoName}/` : "/"
});

