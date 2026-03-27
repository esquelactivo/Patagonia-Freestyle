import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import {
  createMercadoPagoPlan,
  createMercadoPagoSubscription,
} from "@/lib/mercadopago";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "No autorizado." }, { status: 401 });
    }

    const { classId } = await req.json();
    if (!classId) {
      return NextResponse.json(
        { error: "classId es requerido." },
        { status: 400 }
      );
    }

    const classData = await prisma.class.findUnique({
      where: { id: classId },
    });

    if (!classData || !classData.isActive) {
      return NextResponse.json(
        { error: "Clase no encontrada o no disponible." },
        { status: 404 }
      );
    }

    // Check if already enrolled (and not cancelled)
    const existing = await prisma.enrollment.findUnique({
      where: {
        userId_classId: { userId: session.user.id, classId },
      },
    });

    if (existing && existing.status !== "CANCELLED") {
      return NextResponse.json(
        { error: "Ya estás inscripto en esta clase." },
        { status: 409 }
      );
    }

    // Check capacity
    const activeCount = await prisma.enrollment.count({
      where: { classId, status: { in: ["ACTIVE", "PENDING"] } },
    });
    if (activeCount >= classData.maxStudents) {
      return NextResponse.json(
        { error: "La clase está completa." },
        { status: 409 }
      );
    }

    // Create MercadoPago plan if it doesn't exist yet
    let mpPlanId = classData.mpPlanId;
    if (!mpPlanId) {
      const plan = await createMercadoPagoPlan({
        name: classData.name,
        price: classData.price,
      });
      mpPlanId = plan.id!;
      await prisma.class.update({
        where: { id: classId },
        data: { mpPlanId },
      });
    }

    // Create MercadoPago subscription for this user
    const subscription = await createMercadoPagoSubscription({
      planId: mpPlanId,
      payerEmail: session.user.email!,
      reason: `${classData.name} — Patagonia Freestyle`,
      backUrl: `${process.env.NEXTAUTH_URL}/dashboard?inscripcion=exitosa`,
    });

    // Upsert enrollment (handles re-enrollment after cancellation)
    await prisma.enrollment.upsert({
      where: {
        userId_classId: { userId: session.user.id, classId },
      },
      create: {
        userId: session.user.id,
        classId,
        mpSubscriptionId: subscription.id,
        status: "PENDING",
      },
      update: {
        mpSubscriptionId: subscription.id,
        status: "PENDING",
      },
    });

    return NextResponse.json({ initPoint: subscription.init_point });
  } catch (err) {
    console.error("Error al crear inscripción:", err);
    return NextResponse.json(
      { error: "Error al procesar la inscripción." },
      { status: 500 }
    );
  }
}
