import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET() {
  const students = await prisma.student.findMany({
    orderBy: { lastName: "asc" },
    include: { _count: { select: { cases: true } } },
  });
  return NextResponse.json(students);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const student = await prisma.student.create({ data: body });
  return NextResponse.json(student, { status: 201 });
}
