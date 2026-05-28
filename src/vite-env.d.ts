/// <reference types="vite/client" />

interface Window {
  electron: {
    platform: NodeJS.Platform;
    openRepositoryFolder(): Promise<string | null>;
    git: {
      log(repoPath: string): Promise<unknown>;
      branches(repoPath: string): Promise<unknown>;
      status(repoPath: string): Promise<unknown>;
      statusDetails(repoPath: string): Promise<unknown>;
      stage(repoPath: string, filePath?: string): Promise<unknown>;
      unstage(repoPath: string, filePath?: string): Promise<unknown>;
      commit(repoPath: string, summary: string, description?: string): Promise<unknown>;
      fetch(repoPath: string): Promise<unknown>;
      pull(repoPath: string): Promise<unknown>;
      push(repoPath: string): Promise<unknown>;
      workingDiff(repoPath: string, filePath: string, staged: boolean): Promise<string>;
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
      compareBranches(
        repoPath: string,
        baseBranch: string,
        compareBranch: string
      ): Promise<{
        baseBranch: string;
        compareBranch: string;
        ahead: number;
        behind: number;
        baseOnly: Array<{
          hash: string;
          date: string;
          message: string;
          refs: string;
          author_name: string;
          author_email: string;
        }>;
        compareOnly: Array<{
          hash: string;
          date: string;
          message: string;
          refs: string;
          author_name: string;
          author_email: string;
        }>;
      }>;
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
        branches: {
          all: string[];
          current: string;
        };
        staged: Array<{
          path: string;
          status: "added" | "modified" | "deleted" | "renamed";
        }>;
        unstaged: Array<{
          path: string;
          status: "added" | "modified" | "deleted" | "renamed";
        }>;
      }>;
    };
  };
}
