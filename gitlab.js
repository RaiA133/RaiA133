const fs = require("fs");
require("dotenv").config();

const username = "raie";
const token = process.env.GITLAB_TOKEN;

const SECTION_START = "<!-- GITLAB_SECTION_START -->";
const SECTION_END = "<!-- GITLAB_SECTION_END -->";

async function updateGitlabStats() {
  try {
    const userRes = await fetch(`https://git.gits.id/api/v4/users?username=${username}`, {
      headers: { "PRIVATE-TOKEN": token }
    });
    const users = await userRes.json();
    if (!users.length) throw new Error("User not found");
    const userId = users[0].id;

    const eventsRes = await fetch(`https://git.gits.id/api/v4/users/${userId}/events`, {
      headers: { "PRIVATE-TOKEN": token }
    });
    const events = await eventsRes.json();

    let commits = 0;
    let mrsOpened = 0;
    let mrsMerged = 0;
    let branchesCreated = 0;
    let branchesDeleted = 0;

    events.forEach(e => {
      if (e.action_name.includes("pushed") && e.push_data?.commit_count) commits += e.push_data.commit_count;
      if (e.action_name === "opened" && e.target_type === "MergeRequest") mrsOpened++;
      if (e.action_name === "accepted" && e.target_type === "MergeRequest") mrsMerged++;
      if (e.action_name === "pushed new") branchesCreated++;
      if (e.action_name === "deleted") branchesDeleted++;
    });

    const newSection = `
${SECTION_START}
## 🔥 GitLab Contribution Stats

| Contribution Type | Count |
|------------------|------:|
| Commits          | ${commits} |
| MR Opened        | ${mrsOpened} |
| MR Merged        | ${mrsMerged} |
| Branch Created   | ${branchesCreated} |
| Branch Deleted   | ${branchesDeleted} |
| Total Events     | ${events.length} |

_Last updated: ${new Date().toISOString()}_
${SECTION_END}
`;

    let readme = fs.readFileSync("README.md", "utf8");

    const regex = new RegExp(`${SECTION_START}[\\s\\S]*?${SECTION_END}`, "gm");
    readme = readme.replace(regex, newSection);

    fs.writeFileSync("README.md", readme, "utf8");

    console.log("README GitLab section updated!");
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

updateGitlabStats();
