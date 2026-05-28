import simpleGit from "simple-git";

const repoPath = "E:\\portfolio-projects\\Twig";

async function inspectRepo(path) {
  const git = simpleGit(path);

  const [log, branches, status] = await Promise.all([
    git.log(),
    git.branch(),
    git.status()
  ]);

  console.log("Repository:", path);
  console.log("\nCommit Log:");
  console.log(JSON.stringify(log, null, 2));

  console.log("\nBranches:");
  console.log(JSON.stringify(branches, null, 2));

  console.log("\nStatus:");
  console.log(JSON.stringify(status, null, 2));
}

inspectRepo(repoPath).catch((error) => {
  console.error("Failed to inspect repository:");
  console.error(error);
  process.exitCode = 1;
});
