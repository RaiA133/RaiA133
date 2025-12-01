const fs = require("fs");
require("dotenv").config();

const username = "raie";
const token = process.env.GITLAB_TOKEN;

fetch(`https://git.gits.id/api/v4/users?username=${username}`, {
  headers: { "PRIVATE-TOKEN": token }
})
  .then(res => res.json())
  .then(data => {
    if (!data || data.length === 0) throw new Error("User not found");
    const userId = data[0].id;

    return fetch(`https://git.gits.id/api/v4/users/${userId}/events`, {
      headers: { "PRIVATE-TOKEN": token }
    });
  })
  .then(res => res.json())
  .then(events => {
    let commits = 0;
    let mrsOpened = 0;
    let mrsMerged = 0;
    let branchesCreated = 0;
    let branchesDeleted = 0;

    events.forEach(e => {
      if (e.action_name.includes("pushed") && e.push_data?.commit_count) {
        commits += e.push_data.commit_count;
      }
      if (e.action_name === "opened" && e.target_type === "MergeRequest") {
        mrsOpened++;
      }
      if (e.action_name === "accepted" && e.target_type === "MergeRequest") {
        mrsMerged++;
      }
      if (e.action_name === "pushed new") {
        branchesCreated++;
      }
      if (e.action_name === "deleted") {
        branchesDeleted++;
      }
    });

    const markdown = `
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
`;

    fs.writeFileSync("GITLAB.md", markdown);
    console.log("README updated!");
  })
  .catch(err => console.error(err));
