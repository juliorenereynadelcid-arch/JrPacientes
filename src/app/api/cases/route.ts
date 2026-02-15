import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const studentId = searchParams.get("studentId");

  const where: Record<string, string> = {};
  if (status) where.status = status;
  if (studentId) where.studentId = studentId;

  const cases = await prisma.clinicalCase.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      patient: true,
      student: true,
      _count: { select: { evolutionNotes: true, followUps: true, images: true } },
    },
  });
  return NextResponse.json(cases);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const count = await prisma.clinicalCase.count();
  const caseNumber = `ENDO-${String(count + 1).padStart(5, "0")}`;
  const clinicalCase = await prisma.clinicalCase.create({
    data: { ...body, caseNumber },
    include: { patient: true, student: true },
  });
  return NextResponse.json(clinicalCase, { status: 201 });
}
