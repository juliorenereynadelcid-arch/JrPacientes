import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const file = formData.get("file") as File;
  const caseId = formData.get("caseId") as string;
  const noteId = formData.get("noteId") as string | null;
  const description = formData.get("description") as string | null;
  const imageType = formData.get("imageType") as string | null;

  if (!file) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  const uploadDir = path.join(process.cwd(), "public", "uploads");
  await mkdir(uploadDir, { recursive: true });

  const uniqueName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
  const filePath = path.join(uploadDir, uniqueName);
  await writeFile(filePath, buffer);

  const publicPath = `/uploads/${uniqueName}`;

  if (noteId) {
    const image = await prisma.noteImage.create({
      data: {
        filename: file.name,
        path: publicPath,
        description,
        noteId,
      },
    });
    return NextResponse.json(image, { status: 201 });
  }

  if (caseId) {
    const image = await prisma.caseImage.create({
      data: {
        filename: file.name,
        path: publicPath,
        description,
        imageType,
        caseId,
      },
    });
    return NextResponse.json(image, { status: 201 });
  }

  return NextResponse.json({ error: "caseId or noteId required" }, { status: 400 });
}
