import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET() {
  const patients = await prisma.patient.findMany({
    orderBy: { lastName: "asc" },
    include: { _count: { select: { cases: true } } },
  });
  return NextResponse.json(patients);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const patient = await prisma.patient.create({ data: body });
  return NextResponse.json(patient, { status: 201 });
}
