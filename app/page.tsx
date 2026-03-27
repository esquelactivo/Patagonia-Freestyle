import Link from "next/link";
import { prisma } from "@/lib/db";

async function getClases() {
  return prisma.class.findMany({
    where: { isActive: true },
    select: {
      id: true,
      name: true,
      description: true,
      schedule: true,
      instructor: true,
      price: true,
      maxStudents: true,
      _count: {
        select: {
          enrollments: { where: { status: { in: ["ACTIVE", "PENDING"] } } },
        },
      },
    },
    take: 3,
  });
}

export default async function LandingPage() {
  const clases = await getClases();

  return (
    <div>
      {/* Hero */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900" />
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 w-64 h-64 bg-amber-400 rounded-full filter blur-3xl" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-amber-500 rounded-full filter blur-3xl" />
        </div>

        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          <div className="inline-block bg-amber-400/10 border border-amber-400/30 text-amber-400 text-sm font-semibold px-4 py-1.5 rounded-full mb-6 tracking-widest uppercase">
            Club de Deportes de Acción
          </div>
          <h1 className="text-6xl md:text-8xl font-black uppercase tracking-tight text-white mb-6">
            Patagonia
            <span className="block text-amber-400">Freestyle</span>
          </h1>
          <p className="text-xl text-slate-300 mb-10 max-w-xl mx-auto leading-relaxed">
            Aprendé skate con los mejores instructores de la región. Clases para
            todos los niveles, mes a mes.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/register"
              className="bg-amber-400 hover:bg-amber-500 text-slate-900 font-bold px-8 py-4 rounded-xl text-lg transition-colors"
            >
              Inscribite ahora
            </Link>
            <Link
              href="#clases"
              className="border border-slate-600 hover:border-amber-400 text-white font-bold px-8 py-4 rounded-xl text-lg transition-colors"
            >
              Ver clases
            </Link>
          </div>
        </div>
      </section>

      {/* Por qué elegirnos */}
      <section className="py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12 text-white">
            ¿Por qué Patagonia Freestyle?
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: "🛹",
                title: "Instructores certificados",
                desc: "Skaters con años de experiencia y formación en metodologías de enseñanza seguras.",
              },
              {
                icon: "📅",
                title: "Pago mes a mes",
                desc: "Sin anualidades ni compromisos. Pagá solo el mes que usás, cancelá cuando quieras.",
              },
              {
                icon: "🏆",
                title: "Todos los niveles",
                desc: "Desde cero hasta avanzado. Encontrá el grupo ideal para tu nivel y progresá a tu ritmo.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="bg-slate-800 border border-slate-700 rounded-2xl p-6 text-center"
              >
                <div className="text-4xl mb-4">{item.icon}</div>
                <h3 className="text-lg font-bold text-white mb-2">{item.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Clases */}
      <section id="clases" className="py-20 px-4 bg-slate-800/30">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white mb-3">Nuestras clases</h2>
            <p className="text-slate-400">
              Elegí el nivel que más se adapte a vos y empezá hoy
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {clases.map((clase) => (
              <div
                key={clase.id}
                className="bg-slate-800 border border-slate-700 rounded-2xl p-6 flex flex-col"
              >
                <h3 className="text-xl font-bold text-white mb-2">{clase.name}</h3>
                <p className="text-slate-400 text-sm leading-relaxed mb-4 flex-1">
                  {clase.description}
                </p>
                <div className="space-y-1 text-sm text-slate-400 mb-6">
                  <div>📅 {clase.schedule}</div>
                  <div>👤 {clase.instructor}</div>
                  <div>
                    👥 {clase._count.enrollments}/{clase.maxStudents} estudiantes
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-black text-amber-400">
                    ${clase.price.toLocaleString("es-AR")}
                    <span className="text-sm font-normal text-slate-400">/mes</span>
                  </span>
                  <Link
                    href="/register"
                    className="bg-amber-400 hover:bg-amber-500 text-slate-900 font-bold px-4 py-2 rounded-lg text-sm transition-colors"
                  >
                    Inscribirse
                  </Link>
                </div>
              </div>
            ))}
          </div>
          {clases.length === 0 && (
            <p className="text-center text-slate-500 py-12">
              Próximamente nuevas clases disponibles.
            </p>
          )}
        </div>
      </section>

      {/* CTA Final */}
      <section className="py-24 px-4 text-center">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-4xl font-black text-white mb-4">
            ¿Listo para empezar?
          </h2>
          <p className="text-slate-400 mb-8 text-lg">
            Creá tu cuenta gratis y elegí tu clase en minutos.
          </p>
          <Link
            href="/register"
            className="inline-block bg-amber-400 hover:bg-amber-500 text-slate-900 font-bold px-10 py-4 rounded-xl text-lg transition-colors"
          >
            Crear cuenta gratis
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-8 px-4 text-center text-slate-500 text-sm">
        <p>© {new Date().getFullYear()} Patagonia Freestyle · Todos los derechos reservados</p>
      </footer>
    </div>
  );
}
