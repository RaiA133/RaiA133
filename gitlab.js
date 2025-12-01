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
    const contributions = events.length;
    console.log(events)
    fs.writeFileSync("README2.md", `GitLab Contributions: ${contributions}`);
    console.log("README updated!");
  })
  .catch(err => console.error(err));
