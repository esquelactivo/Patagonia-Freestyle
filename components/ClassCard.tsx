"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface ClassCardProps {
  id: string;
  name: string;
  description: string;
  schedule: string;
  instructor: string;
  price: number;
  currentStudents: number;
  maxStudents: number;
  isEnrolled?: boolean;
}

export default function ClassCard({
  id,
  name,
  description,
  schedule,
  instructor,
  price,
  currentStudents,
  maxStudents,
  isEnrolled = false,
}: ClassCardProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isFull = currentStudents >= maxStudents;

  const handleEnroll = async () => {
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/inscripciones", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ classId: id }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Error al inscribirse.");
        return;
      }

      if (data.initPoint) {
        window.location.href = data.initPoint;
      }
    } catch {
      setError("Error de conexión. Intentá de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  const spotsLeft = maxStudents - currentStudents;

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 flex flex-col hover:border-slate-600 transition-colors">
      <div className="flex-1">
        <h3 className="text-xl font-bold text-white mb-2">{name}</h3>
        <p className="text-slate-400 text-sm leading-relaxed mb-5">
          {description}
        </p>

        <div className="space-y-2 text-sm text-slate-400 mb-6">
          <div className="flex items-center gap-2">
            <span>📅</span>
            <span>{schedule}</span>
          </div>
          <div className="flex items-center gap-2">
            <span>👤</span>
            <span>{instructor}</span>
          </div>
          <div className="flex items-center gap-2">
            <span>👥</span>
            <span>
              {currentStudents}/{maxStudents} estudiantes
              {!isFull && (
                <span className="text-amber-400/70 ml-1">
                  ({spotsLeft} {spotsLeft === 1 ? "lugar" : "lugares"} disponibles)
                </span>
              )}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-auto">
        <div className="flex items-center justify-between mb-4">
          <div>
            <span className="text-3xl font-black text-amber-400">
              ${price.toLocaleString("es-AR")}
            </span>
            <span className="text-slate-400 text-sm ml-1">/mes</span>
          </div>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-xs px-3 py-2 rounded-lg mb-3">
            {error}
          </div>
        )}

        {isEnrolled ? (
          <div className="w-full bg-green-500/10 border border-green-500/30 text-green-400 font-semibold py-2.5 rounded-xl text-sm text-center">
            ✓ Ya estás inscripto
          </div>
        ) : isFull ? (
          <div className="w-full bg-slate-700 text-slate-500 font-semibold py-2.5 rounded-xl text-sm text-center cursor-not-allowed">
            Clase completa
          </div>
        ) : (
          <button
            onClick={handleEnroll}
            disabled={loading}
            className="w-full bg-amber-400 hover:bg-amber-500 text-slate-900 font-bold py-2.5 rounded-xl text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Procesando..." : "Inscribirse · Pagar con MercadoPago"}
          </button>
        )}
      </div>
    </div>
  );
}
