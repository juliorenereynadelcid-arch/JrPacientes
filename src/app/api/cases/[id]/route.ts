import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const clinicalCase = await prisma.clinicalCase.findUnique({
    where: { id },
    include: {
      patient: true,
      student: true,
      evolutionNotes: { orderBy: { date: "desc" }, include: { images: true } },
      followUps: { orderBy: { scheduledDate: "asc" } },
      transfers: {
        orderBy: { transferDate: "desc" },
        include: { fromStudent: true, toStudent: true },
      },
      images: { orderBy: { uploadedAt: "desc" } },
    },
  });
  if (!clinicalCase) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(clinicalCase);
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const clinicalCase = await prisma.clinicalCase.update({
    where: { id },
    data: body,
    include: { patient: true, student: true },
  });
  return NextResponse.json(clinicalCase);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await prisma.clinicalCase.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
