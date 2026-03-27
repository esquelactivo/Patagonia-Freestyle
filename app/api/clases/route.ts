import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const clases = await prisma.class.findMany({
      where: { isActive: true },
      select: {
        id: true,
        name: true,
        description: true,
        schedule: true,
        instructor: true,
        maxStudents: true,
        price: true,
        _count: {
          select: {
            enrollments: { where: { status: { in: ["ACTIVE", "PENDING"] } } },
          },
        },
      },
      orderBy: { price: "asc" },
    });

    return NextResponse.json(clases);
  } catch {
    return NextResponse.json(
      { error: "Error al obtener las clases." },
      { status: 500 }
    );
  }
}
