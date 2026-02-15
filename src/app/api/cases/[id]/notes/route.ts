import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const note = await prisma.evolutionNote.create({
    data: { ...body, caseId: id },
    include: { images: true },
  });
  return NextResponse.json(note, { status: 201 });
}
