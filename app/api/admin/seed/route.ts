import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import bcrypt from "bcryptjs";

// Endpoint de uso único para cargar los datos iniciales en producción.
// Protegido por un token secreto definido en las variables de entorno.
// Llamar una sola vez: GET https://tu-app.vercel.app/api/admin/seed?token=TU_SEED_TOKEN

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token");

  if (!token || token !== process.env.SEED_TOKEN) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  try {
    const existingClasses = await prisma.class.count();
    if (existingClasses > 0) {
      return NextResponse.json({
        message: "La base de datos ya tiene datos. Seed omitido.",
        classes: existingClasses,
      });
    }

    // Crear usuario admin
    const adminPassword = await bcrypt.hash("admin123", 10);
    await prisma.user.upsert({
      where: { email: "admin@patagoniafreestyle.com" },
      update: {},
      create: {
        name: "Admin Patagonia",
        email: "admin@patagoniafreestyle.com",
        password: adminPassword,
        role: "ADMIN",
      },
    });

    // Crear clases
    await prisma.class.createMany({
      data: [
        {
          name: "Skate Principiantes",
          description:
            "Aprendé desde cero las bases del skate: posición, empuje, frenada y primeros ollies. Incluye cascos y rodilleras.",
          schedule: "Martes y Jueves · 17:00 a 18:30",
          instructor: "Matías Rodríguez",
          maxStudents: 12,
          price: 8000,
          isActive: true,
        },
        {
          name: "Skate Intermedio",
          description:
            "Para quienes ya dominan lo básico. Ampliá tu repertorio de trucos flat, dominá el bowl y empezá a patinar en la calle.",
          schedule: "Lunes, Miércoles y Viernes · 18:00 a 19:30",
          instructor: "Lucía Fernández",
          maxStudents: 15,
          price: 10000,
          isActive: true,
        },
        {
          name: "Skate Avanzado / Freestyle",
          description:
            "Entrenamiento intensivo para skaters con experiencia. Trucos técnicos, líneas de calle y preparación para competencias.",
          schedule: "Sábados · 10:00 a 13:00",
          instructor: "Sebastián Ávalos",
          maxStudents: 10,
          price: 12000,
          isActive: true,
        },
      ],
    });

    return NextResponse.json({
      ok: true,
      message: "Base de datos inicializada correctamente.",
      data: {
        admin: "admin@patagoniafreestyle.com / admin123",
        clases: 3,
      },
    });
  } catch (err) {
    console.error("Seed error:", err);
    return NextResponse.json({ error: "Error al inicializar la base de datos." }, { status: 500 });
  }
}
