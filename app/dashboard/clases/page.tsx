import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import ClassCard from "@/components/ClassCard";

async function getClasesConEstado(userId: string) {
  const [clases, inscripciones] = await Promise.all([
    prisma.class.findMany({
      where: { isActive: true },
      include: {
        _count: {
          select: {
            enrollments: { where: { status: { in: ["ACTIVE", "PENDING"] } } },
          },
        },
      },
      orderBy: { price: "asc" },
    }),
    prisma.enrollment.findMany({
      where: {
        userId,
        status: { in: ["ACTIVE", "PENDING"] },
      },
      select: { classId: true },
    }),
  ]);

  const inscriptasSet = new Set(inscripciones.map((i) => i.classId));

  return clases.map((c) => ({
    ...c,
    currentStudents: c._count.enrollments,
    isEnrolled: inscriptasSet.has(c.id),
  }));
}

export default async function ClasesPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const clases = await getClasesConEstado(session.user.id);

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Clases disponibles</h1>
        <p className="text-slate-400 mt-1">
          Inscribite a las clases que quieras. El pago es mensual via MercadoPago.
        </p>
      </div>

      {clases.length === 0 ? (
        <div className="text-center py-20 text-slate-500">
          No hay clases disponibles por el momento.
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {clases.map((clase) => (
            <ClassCard
              key={clase.id}
              id={clase.id}
              name={clase.name}
              description={clase.description}
              schedule={clase.schedule}
              instructor={clase.instructor}
              price={clase.price}
              currentStudents={clase.currentStudents}
              maxStudents={clase.maxStudents}
              isEnrolled={clase.isEnrolled}
            />
          ))}
        </div>
      )}
    </div>
  );
}
