import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";

async function getUserData(userId: string) {
  const [user, payments] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: { name: true, email: true, phone: true, createdAt: true },
    }),
    prisma.payment.findMany({
      where: {
        enrollment: { userId },
        status: "APPROVED",
      },
      include: {
        enrollment: {
          include: { class: { select: { name: true } } },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
  ]);
  return { user, payments };
}

export default async function MiCuentaPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const { user, payments } = await getUserData(session.user.id);
  if (!user) redirect("/login");

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-white mb-8">Mi cuenta</h1>

      {/* Datos personales */}
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 mb-6">
        <h2 className="text-lg font-bold text-white mb-4">Datos personales</h2>
        <div className="space-y-3">
          <div className="flex justify-between py-2 border-b border-slate-700">
            <span className="text-slate-400 text-sm">Nombre</span>
            <span className="text-white font-medium">{user.name}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-slate-700">
            <span className="text-slate-400 text-sm">Email</span>
            <span className="text-white font-medium">{user.email}</span>
          </div>
          {user.phone && (
            <div className="flex justify-between py-2 border-b border-slate-700">
              <span className="text-slate-400 text-sm">Teléfono</span>
              <span className="text-white font-medium">{user.phone}</span>
            </div>
          )}
          <div className="flex justify-between py-2">
            <span className="text-slate-400 text-sm">Miembro desde</span>
            <span className="text-white font-medium">
              {new Date(user.createdAt).toLocaleDateString("es-AR", {
                year: "numeric",
                month: "long",
              })}
            </span>
          </div>
        </div>
      </div>

      {/* Historial de pagos */}
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6">
        <h2 className="text-lg font-bold text-white mb-4">Historial de pagos</h2>

        {payments.length === 0 ? (
          <p className="text-slate-500 text-sm text-center py-6">
            Todavía no tenés pagos registrados.
          </p>
        ) : (
          <div className="space-y-2">
            {payments.map((payment) => (
              <div
                key={payment.id}
                className="flex items-center justify-between py-3 border-b border-slate-700 last:border-0"
              >
                <div>
                  <p className="text-white font-medium text-sm">
                    {payment.enrollment.class.name}
                  </p>
                  <p className="text-slate-500 text-xs">
                    {new Date(payment.createdAt).toLocaleDateString("es-AR", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-green-400 font-bold">
                    ${payment.amount.toLocaleString("es-AR")}
                  </p>
                  <p className="text-xs text-green-400/60 font-medium">Aprobado</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
