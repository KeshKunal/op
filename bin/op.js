#!/usr/bin/env node

import { writeFile } from "node:fs/promises";

const BASE_URL =
  "https://raw.githubusercontent.com/KeshKunal/op/main/";

const FILES = {
  closure: "closure.txt",
  crud_html: "crud_html.txt",
  crud_js: "crud_js.txt",
  crud: "crud.js"
};

const command = process.argv[2];

async function main() {
  if (!command || command === "help") {
    console.log(`
OP - GitHub File Viewer

Usage:
  op list
  op <file> [output]
  op d <file> [output]

Examples:
  npx op404 closure
  npx op404 d closure
  npx op404 crud_html page.html
  npx op404 crud app.js
`);
    return;
  }

  if (command === "list") {
    console.log("Available files:\n");
    Object.entries(FILES).forEach(([name, file]) => {
      console.log(`  ${name} -> ${file}`);
    });
    return;
  }

  const isDownload = command === "d" || command === "download";
  const fileKey = isDownload ? process.argv[3] : command;
  const filename = FILES[fileKey];

  if (!filename) {
    console.error(`Unknown file: ${fileKey || command}`);
    console.log("Run 'op list' to see available files.");
    process.exitCode = 1;
    return;
  }

  try {
    const response = await fetch(BASE_URL + filename);

    if (!response.ok) {
      throw new Error(`GitHub returned HTTP ${response.status}`);
    }

    const content = await response.text();
    const outputPath = isDownload
      ? process.argv[4] || filename
      : process.argv[3] || filename;
    await writeFile(outputPath, content, "utf8");

    if (isDownload) {
      console.log(`Downloaded ${filename} to ${outputPath}`);
    } else {
      console.log(content);
      console.log(`\nDownloaded ${filename} to ${outputPath}`);
    }
  } catch (error) {
    console.error("Unable to retrieve file:", error.message);
    process.exitCode = 1;
  }
}

main();
