import { MercadoPagoConfig, PreApproval, PreApprovalPlan, Payment } from "mercadopago";

const client = new MercadoPagoConfig({
  accessToken: process.env.MP_ACCESS_TOKEN!,
});

export const mpPreApprovalPlan = new PreApprovalPlan(client);
export const mpPreApproval = new PreApproval(client);
export const mpPayment = new Payment(client);

export async function createMercadoPagoPlan(classData: {
  name: string;
  price: number;
}) {
  const plan = await mpPreApprovalPlan.create({
    body: {
      reason: classData.name,
      auto_recurring: {
        frequency: 1,
        frequency_type: "months",
        transaction_amount: classData.price,
        currency_id: "ARS",
      },
      back_url: `${process.env.NEXTAUTH_URL}/dashboard`,
      status: "active",
    },
  });
  return plan;
}

export async function createMercadoPagoSubscription({
  planId,
  payerEmail,
  reason,
  backUrl,
}: {
  planId: string;
  payerEmail: string;
  reason: string;
  backUrl: string;
}) {
  const subscription = await mpPreApproval.create({
    body: {
      preapproval_plan_id: planId,
      reason,
      payer_email: payerEmail,
      back_url: backUrl,
      status: "pending",
    },
  });
  return subscription;
}
