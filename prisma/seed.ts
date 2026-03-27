import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Iniciando seed...");

  // Limpiar datos existentes
  await prisma.payment.deleteMany();
  await prisma.enrollment.deleteMany();
  await prisma.class.deleteMany();
  await prisma.user.deleteMany();

  // Crear usuario admin de prueba
  const adminPassword = await bcrypt.hash("admin123", 10);
  await prisma.user.create({
    data: {
      name: "Admin Patagonia",
      email: "admin@patagoniafreestyle.com",
      password: adminPassword,
      role: "ADMIN",
    },
  });

  // Crear usuario alumno de prueba
  const userPassword = await bcrypt.hash("user123", 10);
  await prisma.user.create({
    data: {
      name: "Juan Skater",
      email: "juan@ejemplo.com",
      password: userPassword,
      phone: "+54 9 299 000-0000",
    },
  });

  // Crear clases
  await prisma.class.createMany({
    data: [
      {
        name: "Skate Principiantes",
        description:
          "Aprendé desde cero las bases del skate: posición, empuje, frenada y primeros ollies. Incluye cascos y rodilleras. Ideal para quienes nunca pisaron una tabla.",
        schedule: "Martes y Jueves · 17:00 a 18:30",
        instructor: "Matías Rodríguez",
        maxStudents: 12,
        price: 8000,
        isActive: true,
      },
      {
        name: "Skate Intermedio",
        description:
          "Para quienes ya dominan lo básico. Ampliá tu repertorio de trucos flat, dominá el bowl y empezá a patinar en la calle con confianza.",
        schedule: "Lunes, Miércoles y Viernes · 18:00 a 19:30",
        instructor: "Lucía Fernández",
        maxStudents: 15,
        price: 10000,
        isActive: true,
      },
      {
        name: "Skate Avanzado / Freestyle",
        description:
          "Entrenamiento intensivo para skaters con experiencia. Trucos técnicos, líneas de calle, y preparación para competencias regionales y nacionales.",
        schedule: "Sábados · 10:00 a 13:00",
        instructor: "Sebastián Ávalos",
        maxStudents: 10,
        price: 12000,
        isActive: true,
      },
    ],
  });

  console.log("✅ Seed completado:");
  console.log("   👤 Admin: admin@patagoniafreestyle.com / admin123");
  console.log("   👤 Alumno: juan@ejemplo.com / user123");
  console.log("   🛹 3 clases creadas");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
