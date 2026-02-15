import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const followUp = await prisma.followUp.create({
    data: { ...body, caseId: id },
  });
  return NextResponse.json(followUp, { status: 201 });
}

export async function PUT(request: NextRequest) {
  const body = await request.json();
  const { followUpId, ...data } = body;
  const followUp = await prisma.followUp.update({
    where: { id: followUpId },
    data,
  });
  return NextResponse.json(followUp);
}
