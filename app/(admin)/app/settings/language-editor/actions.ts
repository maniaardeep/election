
"use server";

import { readFile, writeFile } from "fs/promises";
import path from "path";

const allowedLanguages = ["en", "hi", "mr"];

function getFilePath(lang: string) {
  if (!allowedLanguages.includes(lang)) {
    throw new Error("Unsupported language");
  }

  return path.join(
    process.cwd(),
    "public",
    "locales",
    `${lang}.json`
  );
}

// Read JSON
export async function getLanguageJson(lang: string) {
  try {
    const filePath = getFilePath(lang);
    const content = await readFile(filePath, "utf-8");

    return {
      success: true,
      data: JSON.parse(content),
    };
  } catch {
    return {
      success: false,
      error: "Unable to read language JSON file.",
    };
  }
}

// Update JSON
export async function updateLanguageJson(
  lang: string,
  jsonText: string
) {
  try {
    const filePath = getFilePath(lang);
    const data = JSON.parse(jsonText);

    if (
      data === null ||
      typeof data !== "object" ||
      Array.isArray(data)
    ) {
      return {
        success: false,
        error: "JSON root must be an object.",
      };
    }

    const content = JSON.stringify(data, null, 2) + "\n";

    await writeFile(filePath, content, "utf-8");

    return {
      success: true,
      message: `${lang}.json updated successfully.`,
    };
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof SyntaxError
          ? "Invalid JSON format."
          : "Unable to update JSON file.",
    };
  }
}
