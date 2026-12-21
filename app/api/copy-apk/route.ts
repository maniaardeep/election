export const runtime = "nodejs";

import { NextRequest, NextResponse } from "next/server";
import { copyFile, mkdir } from "fs/promises";
import path from "path";

export async function POST(req: NextRequest) {
  const { filename } = await req.json();
  const safeName = path.basename(filename || "");

  if (!safeName.endsWith(".apk")) {
    return NextResponse.json(
      { success: false, message: "Sirf .apk file chalegi" },
      { status: 400 }
    );
  }

  const source = `/var/www/kingmaker-builder/output/${safeName}`;
  const destDir = `/var/www/html/smiti-software/apk`;
  const dest = `${destDir}/${safeName}`;

  try {
    await mkdir(destDir, { recursive: true });
    await copyFile(source, dest);

    return NextResponse.json({
      success: true,
      filename: safeName,
      apkUrl: `https://zenithtechnologyservices.com/smiti-software/apk/${safeName}`,
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "File nahi mili: " + source },
      { status: 404 }
    );
  }
}