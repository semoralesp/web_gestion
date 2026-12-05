"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Empleado = {
  id: string;
  rut: string;
  nombre: string;
  apellido: string;
  telefono: string;
  correo: string;
};

const USUARIO_API_URL =
  process.env.NEXT_PUBLIC_USUARIO_API_URL ?? "https://service-usuario.onrender.com";

function obtenerAuthHeader(): string | null {
  if (typeof window === "undefined") return null;
  return (
    window.sessionStorage.getItem("autorizacionAdmin") ??
    window.localStorage.getItem("autorizacionAdmin") ??
    window.sessionStorage.getItem("autorizacionUsuario") ??
    window.localStorage.getItem("autorizacionUsuario")
  );
}

function construirHeaders(): HeadersInit {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  const auth = obtenerAuthHeader();
  if (auth) {
    headers["Authorization"] = auth;
  }
  return headers;
}

function mapearEmpleado(raw: Record<string, unknown>): Empleado {
  return {
    id: String(raw.id ?? ""),
    rut: String(raw.rut ?? ""),
    nombre: String(raw.nombre ?? ""),
    apellido: String(raw.apellido ?? raw.apellidos ?? ""),
    telefono: String(raw.telefono ?? ""),
    correo: String(raw.correo ?? raw.email ?? ""),
  };
}

export default function Empleados() {
  const [empleados, setEmpleados] = useState<Empleado[]>([]);
  const [mensaje, setMensaje] = useState("Cargando empleados...");

  async function obtenerEmpleados() {
    try {
      const res = await fetch(`${USUARIO_API_URL}/usuarios`, {
        method: "GET",
        headers: construirHeaders(),
        cache: "no-store",
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const data = await res.json();
      const lista = Array.isArray(data) ? data : [];
      setEmpleados(lista.map((item: Record<string, unknown>) => mapearEmpleado(item)));
      setMensaje("");
    } catch {
      setMensaje("No se pudieron cargar los empleados.");
    }
  }

  useEffect(() => {
    obtenerEmpleados();
  }, []);

  async function eliminarEmpleado(id: string) {
    const confirmar = window.confirm(
      "¿Está seguro de eliminar este empleado?"
    );

    if (!confirmar) {
      return;
    }

    try {
      const res = await fetch(`${USUARIO_API_URL}/usuarios/${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers: construirHeaders(),
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      await obtenerEmpleados();
    } catch {
      setMensaje("Error al eliminar el empleado.");
    }
  }

  return (
    <main className="container my-4" style={{ maxWidth: "1000px" }}>
      <div className="card shadow-sm border-0 rounded-4 p-4 mb-4 bg-white">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div>
            <h4 className="fw-bold mb-1">Empleados</h4>
            <p className="text-muted small mb-0">Gestión y control de los empleados registrados en el sistema</p>
          </div>
          <Link
            href="/empleados/registrar"
            className="btn btn-dark fw-semibold px-4"
          >
            + Registrar empleado
          </Link>
        </div>

        {mensaje && (
          <div className={`alert py-2 small ${mensaje.includes('error') || mensaje.includes('No se') ? 'alert-danger' : 'alert-info'}`} role="alert">
            {mensaje}
          </div>
        )}

        <div className="d-flex align-items-center mb-3">
          <span className="text-muted small">Empleados registrados: <strong className="text-dark">{empleados.length}</strong></span>
        </div>
      </div>

      <div className="card shadow-sm border-0 rounded-4 p-4 bg-white">
        <h5 className="fw-bold mb-3">Lista de Personal</h5>

        {empleados.length === 0 ? (
          <div className="text-center py-5 text-muted">No hay empleados registrados</div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>RUT</th>
                  <th>Nombre</th>
                  <th>Apellido</th>
                  <th>Teléfono</th>
                  <th>Correo</th>
                  <th className="text-end">Acciones</th>
                </tr>
              </thead>

              <tbody>
                {empleados.map((empleado) => (
                  <tr key={empleado.id}>
                    <td>{empleado.rut}</td>
                    <td className="fw-semibold">{empleado.nombre}</td>
                    <td>{empleado.apellido}</td>
                    <td>{empleado.telefono}</td>
                    <td className="text-muted small">{empleado.correo}</td>
                    <td className="text-end">
                      <Link
                        href={`/empleados/detalles/${empleado.id}`}
                        className="btn btn-outline-primary btn-sm fw-semibold me-2 px-3">
                        Detalles
                      </Link>
                      <Link
                        href={`/empleados/editar/${empleado.id}`}
                        className="btn btn-outline-dark btn-sm fw-semibold me-2 px-3"
                      >
                        Editar
                      </Link>

                      <button
                        className="btn btn-outline-danger btn-sm fw-semibold px-3"
                        onClick={() => eliminarEmpleado(empleado.id)}
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}