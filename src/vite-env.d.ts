/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_GITHUB_REPO?: string;
  readonly VITE_APP_NAME?: string;
  readonly VITE_ASSET_MATCH?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
