import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();

  const result = await prisma.$transaction(async (tx) => {
    const transfer = await tx.caseTransfer.create({
      data: {
        caseId: id,
        fromStudentId: body.fromStudentId,
        toStudentId: body.toStudentId,
        reason: body.reason,
        notes: body.notes,
      },
      include: { fromStudent: true, toStudent: true },
    });

    await tx.clinicalCase.update({
      where: { id },
      data: { studentId: body.toStudentId, status: "active" },
    });

    return transfer;
  });

  return NextResponse.json(result, { status: 201 });
}
