/// <reference types="vite/client" />

interface Window {
  electron: {
    platform: NodeJS.Platform;
    git: {
      log(repoPath: string): Promise<unknown>;
      branches(repoPath: string): Promise<unknown>;
      status(repoPath: string): Promise<unknown>;
      inspect(repoPath: string): Promise<unknown>;
    };
  };
}
