/// <reference types="vite/client" />

interface Window {
  electron: {
    platform: NodeJS.Platform;
    openRepositoryFolder(): Promise<string | null>;
    git: {
      log(repoPath: string): Promise<unknown>;
      branches(repoPath: string): Promise<unknown>;
      status(repoPath: string): Promise<unknown>;
      changedFiles(
        repoPath: string,
        commitHash: string
      ): Promise<
        Array<{
          path: string;
          status: "added" | "modified" | "deleted";
        }>
      >;
      diff(repoPath: string, commitHash: string, filePath: string): Promise<string>;
      inspect(repoPath: string): Promise<{
        repoPath: string;
        log: {
          all: Array<{
            hash: string;
            date: string;
            message: string;
            refs: string;
            author_name: string;
            author_email: string;
          }>;
          latest: {
            hash: string;
            date: string;
            message: string;
            refs: string;
            author_name: string;
            author_email: string;
          } | null;
          total: number;
        };
      }>;
    };
  };
}
