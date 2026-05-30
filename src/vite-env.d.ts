/// <reference types="vite/client" />

interface Window {
  electron: {
    platform: NodeJS.Platform;
    openRepositoryFolder(): Promise<string | null>;
    selectCloneTarget(): Promise<string | null>;
    git: {
      log(repoPath: string): Promise<unknown>;
      branches(repoPath: string): Promise<unknown>;
      status(repoPath: string): Promise<unknown>;
      clone(url: string, localPath: string): Promise<void>;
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
      checkout(repoPath: string, branch: string): Promise<void>;
      createBranch(repoPath: string, name: string, checkoutImmediately: boolean): Promise<void>;
      mergeBranch(repoPath: string, source: string): Promise<void>;
      deleteBranch(repoPath: string, name: string): Promise<void>;
      remoteInfo(repoPath: string): Promise<{
        currentBranch: string;
        trackingBranch: string;
        remotes: string[];
        ahead: number;
        behind: number;
        incoming: Array<{ hash: string; date: string; message: string; author_name: string; author_email: string; refs: string }>;
        outgoing: Array<{ hash: string; date: string; message: string; author_name: string; author_email: string; refs: string }>;
      }>;
      filteredLog(
        repoPath: string,
        branch: string,
        author: string
      ): Promise<
        Array<{
          hash: string;
          date: string;
          message: string;
          refs: string;
          author_name: string;
          author_email: string;
        }>
      >;
      graphLog(repoPath: string): Promise<
        Array<{
          hash: string;
          parents: string[];
          date: string;
          message: string;
          refs: string;
          author_name: string;
          author_email: string;
        }>
      >;
      stashList(repoPath: string): Promise<
        Array<{
          index: number;
          ref: string;
          message: string;
          branch: string;
          date: string;
        }>
      >;
      stashSave(repoPath: string, message: string): Promise<void>;
      stashPop(repoPath: string, index: number): Promise<void>;
      stashApply(repoPath: string, index: number): Promise<void>;
      stashDrop(repoPath: string, index: number): Promise<void>;
      init(repoPath: string): Promise<void>;
      addRemote(repoPath: string, name: string, url: string): Promise<void>;
      setRemoteUrl(repoPath: string, name: string, url: string): Promise<void>;
      getRemoteUrl(repoPath: string, name: string): Promise<string>;
      getConfig(repoPath: string, key: string): Promise<string>;
      setConfig(repoPath: string, key: string, value: string): Promise<void>;
      getUniqueAuthors(repoPath: string): Promise<Array<{ name: string; email: string }>>;
      rewriteAuthors(
        repoPath: string,
        mappings: Array<{ oldName: string; oldEmail: string; newName: string; newEmail: string }>
      ): Promise<void>;
    };
  };
}
