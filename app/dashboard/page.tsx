import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import Link from "next/link";

async function getEnrollments(userId: string) {
  return prisma.enrollment.findMany({
    where: { userId },
    include: {
      class: {
        select: { name: true, schedule: true, instructor: true, price: true },
      },
      payments: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

const statusLabel: Record<string, { label: string; color: string }> = {
  PENDING: { label: "Pendiente de pago", color: "text-yellow-400 bg-yellow-400/10" },
  ACTIVE: { label: "Activa", color: "text-green-400 bg-green-400/10" },
  CANCELLED: { label: "Cancelada", color: "text-red-400 bg-red-400/10" },
  EXPIRED: { label: "Vencida", color: "text-slate-400 bg-slate-400/10" },
};

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: { inscripcion?: string };
}) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const enrollments = await getEnrollments(session.user.id);
  const showSuccess = searchParams.inscripcion === "exitosa";

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      {showSuccess && (
        <div className="bg-green-500/10 border border-green-500/30 text-green-400 px-5 py-4 rounded-xl mb-8 flex items-center gap-3">
          <span className="text-xl">🎉</span>
          <div>
            <p className="font-semibold">¡Inscripción iniciada con éxito!</p>
            <p className="text-sm text-green-400/70">
              Tu suscripción estará activa una vez confirmado el pago en MercadoPago.
            </p>
          </div>
        </div>
      )}

      <div className="mb-10">
        <h1 className="text-3xl font-bold text-white">
          Hola, {session.user.name?.split(" ")[0]} 👋
        </h1>
        <p className="text-slate-400 mt-1">
          Acá podés ver y gestionar tus clases activas.
        </p>
      </div>

      {/* Resumen */}
      <div className="grid sm:grid-cols-3 gap-4 mb-10">
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
          <p className="text-slate-400 text-sm">Clases inscripto</p>
          <p className="text-3xl font-black text-white mt-1">{enrollments.length}</p>
        </div>
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
          <p className="text-slate-400 text-sm">Clases activas</p>
          <p className="text-3xl font-black text-green-400 mt-1">
            {enrollments.filter((e) => e.status === "ACTIVE").length}
          </p>
        </div>
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
          <p className="text-slate-400 text-sm">Total mensual</p>
          <p className="text-3xl font-black text-amber-400 mt-1">
            $
            {enrollments
              .filter((e) => e.status === "ACTIVE")
              .reduce((sum, e) => sum + e.class.price, 0)
              .toLocaleString("es-AR")}
          </p>
        </div>
      </div>

      {/* Mis inscripciones */}
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">Mis inscripciones</h2>
        <Link
          href="/dashboard/clases"
          className="text-amber-400 hover:text-amber-300 text-sm font-medium"
        >
          Ver todas las clases →
        </Link>
      </div>

      {enrollments.length === 0 ? (
        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-12 text-center">
          <div className="text-5xl mb-4">🛹</div>
          <h3 className="text-lg font-bold text-white mb-2">
            Todavía no te inscribiste a ninguna clase
          </h3>
          <p className="text-slate-400 mb-6 text-sm">
            Explorá nuestras clases y empezá a skatear hoy.
          </p>
          <Link
            href="/dashboard/clases"
            className="inline-block bg-amber-400 hover:bg-amber-500 text-slate-900 font-bold px-6 py-3 rounded-xl transition-colors"
          >
            Ver clases disponibles
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {enrollments.map((enrollment) => {
            const st = statusLabel[enrollment.status] ?? statusLabel.PENDING;
            return (
              <div
                key={enrollment.id}
                className="bg-slate-800 border border-slate-700 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="font-bold text-white text-lg">
                      {enrollment.class.name}
                    </h3>
                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full ${st.color}`}
                    >
                      {st.label}
                    </span>
                  </div>
                  <p className="text-slate-400 text-sm">
                    📅 {enrollment.class.schedule}
                  </p>
                  <p className="text-slate-400 text-sm">
                    👤 {enrollment.class.instructor}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-2xl font-black text-amber-400">
                    ${enrollment.class.price.toLocaleString("es-AR")}
                    <span className="text-sm font-normal text-slate-400">/mes</span>
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Inscripto el{" "}
                    {new Date(enrollment.createdAt).toLocaleDateString("es-AR")}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
