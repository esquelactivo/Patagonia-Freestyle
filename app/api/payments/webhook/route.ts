import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { mpPreApproval, mpPayment } from "@/lib/mercadopago";

// MercadoPago envía notificaciones cuando cambia el estado de una suscripción o pago.
// Configurar la URL de este endpoint en el panel de MercadoPago:
// https://www.mercadopago.com.ar/developers/panel/webhooks

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { type, data } = body as { type: string; data: { id: string } };

    if (!type || !data?.id) {
      return NextResponse.json({ received: true });
    }

    // Suscripción activada/cancelada
    if (type === "subscription_preapproval") {
      const subscription = await mpPreApproval.get({ id: data.id });

      const enrollment = await prisma.enrollment.findFirst({
        where: { mpSubscriptionId: data.id },
      });

      if (enrollment) {
        const newStatus =
          subscription.status === "authorized"
            ? "ACTIVE"
            : subscription.status === "cancelled" ||
              subscription.status === "paused"
            ? "CANCELLED"
            : "PENDING";

        await prisma.enrollment.update({
          where: { id: enrollment.id },
          data: { status: newStatus },
        });
      }
    }

    // Pago mensual procesado
    if (type === "payment") {
      const payment = await mpPayment.get({ id: Number(data.id) });

      if (payment.preapproval_id) {
        const enrollment = await prisma.enrollment.findFirst({
          where: { mpSubscriptionId: payment.preapproval_id },
        });

        if (enrollment) {
          const paymentStatus =
            payment.status === "approved"
              ? "APPROVED"
              : payment.status === "rejected"
              ? "REJECTED"
              : "PENDING";

          // Upsert por mpPaymentId para evitar duplicados
          await prisma.payment.upsert({
            where: { mpPaymentId: String(payment.id) },
            create: {
              enrollmentId: enrollment.id,
              amount: payment.transaction_amount ?? 0,
              status: paymentStatus,
              mpPaymentId: String(payment.id),
              period: new Date(),
            },
            update: {
              status: paymentStatus,
            },
          });

          // Activar inscripción si el primer pago fue aprobado
          if (paymentStatus === "APPROVED" && enrollment.status === "PENDING") {
            await prisma.enrollment.update({
              where: { id: enrollment.id },
              data: { status: "ACTIVE" },
            });
          }
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("Webhook error:", err);
    // Devolver 200 igual para que MP no reintente indefinidamente
    return NextResponse.json({ received: true });
  }
}
