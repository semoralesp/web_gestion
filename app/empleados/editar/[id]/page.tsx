"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

type Empleado = {
  id: string;
  rut: string;
  nombre: string;
  apellido: string;
  telefono: string;
  correo: string;
  contrasena?: string;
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

export default function EditarEmpleado() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [rut, setRut] = useState("");
  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [telefono, setTelefono] = useState("");
  const [correo, setCorreo] = useState("");
  const [mensaje, setMensaje] = useState("Cargando empleado...");
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    async function cargarEmpleado() {
      try {
        const res = await fetch(`${USUARIO_API_URL}/usuarios/${encodeURIComponent(id)}`, {
          method: "GET",
          headers: construirHeaders(),
          cache: "no-store",
        });

        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }

        const raw = await res.json();
        const empleado: Empleado = {
          id: String(raw.id ?? id),
          rut: String(raw.rut ?? ""),
          nombre: String(raw.nombre ?? ""),
          apellido: String(raw.apellido ?? raw.apellidos ?? ""),
          telefono: String(raw.telefono ?? ""),
          correo: String(raw.correo ?? raw.email ?? ""),
          contrasena: raw.contrasena ? String(raw.contrasena) : undefined,
        };

        setRut(empleado.rut);
        setNombre(empleado.nombre);
        setApellido(empleado.apellido);
        setTelefono(empleado.telefono);
        setCorreo(empleado.correo);
        setMensaje("");
      } catch {
        setMensaje("No se pudo cargar el empleado.");
      }
    }

    cargarEmpleado();
  }, [id]);

  async function actualizarEmpleado(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setMensaje("");

    const nombreLimpio = nombre.trim();
    const apellidoLimpio = apellido.trim();
    const correoLimpio = correo.trim().toLowerCase();

    if (
      nombreLimpio.length > 25 ||
      !/^[a-záéíóúüñA-ZÁÉÍÓÚÜÑ ]+$/.test(nombreLimpio)
    ) {
      setMensaje(
        "El nombre debe contener solo letras y espacios, con un máximo de 25 caracteres."
      );
      return;
    }

    if (
      apellidoLimpio.length > 50 ||
      !/^[a-záéíóúüñA-ZÁÉÍÓÚÜÑ ]+$/.test(apellidoLimpio)
    ) {
      setMensaje(
        "El apellido debe contener solo letras y espacios, con un máximo de 50 caracteres."
      );
      return;
    }

    if (!/^9\d{8}$/.test(telefono)) {
      setMensaje("El teléfono debe tener 9 dígitos y comenzar con 9.");
      return;
    }

    if (
      correoLimpio.length > 100 ||
      !/^[^\s@]+@electromechanic\.cl$/.test(correoLimpio)
    ) {
      setMensaje(
        "El correo debe tener un máximo de 100 caracteres y terminar en @electromechanic.cl."
      );
      return;
    }

    setGuardando(true);

    try {
      const empleadoActualizado = {
        nombre: nombreLimpio,
        apellido: apellidoLimpio,
        apellidos: apellidoLimpio,
        telefono,
        correo: correoLimpio,
        email: correoLimpio,
      };

      const res = await fetch(`${USUARIO_API_URL}/usuarios/${encodeURIComponent(id)}`, {
        method: "PUT",
        headers: construirHeaders(),
        body: JSON.stringify(empleadoActualizado),
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      router.push("/empleados");
    } catch {
      setMensaje(
        "Ocurrió un error al actualizar. Comprueba que la API esté funcionando."
      );
    } finally {
      setGuardando(false);
    }
  }

  return (
    <main className="container my-4" style={{ maxWidth: "800px" }}>
      <div className="card shadow-sm border-0 rounded-4 p-4 mb-4 bg-white">
        <h4 className="fw-bold mb-1">Editar Empleado</h4>
        <p className="text-muted small mb-4">Modifica los datos del empleado en el sistema</p>

        {mensaje && (
          <div className={`alert py-2 small ${mensaje.includes('error') || mensaje.includes('válido') || mensaje.includes('debe') || mensaje.includes('pertenece') || mensaje.includes('pudo') ? 'alert-danger' : 'alert-info'}`} role="alert">
            {mensaje}
          </div>
        )}

        <form onSubmit={actualizarEmpleado}>
          <div className="mb-3">
            <label className="form-label fw-semibold small">RUT</label>
            <input
              className="form-control bg-light"
              value={rut}
              readOnly
            />
            <small className="text-muted">
              El RUT no se puede modificar.
            </small>
          </div>

          <div className="mb-3">
            <label className="form-label fw-semibold small">Nombre</label>
            <input
              className="form-control bg-light"
              value={nombre}
              onChange={(event) => setNombre(event.target.value)}
              maxLength={25}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label fw-semibold small">Apellido</label>
            <input
              className="form-control bg-light"
              value={apellido}
              onChange={(event) => setApellido(event.target.value)}
              maxLength={50}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label fw-semibold small">Teléfono</label>
            <input
              type="tel"
              className="form-control bg-light"
              value={telefono}
              onChange={(event) => setTelefono(event.target.value)}
              maxLength={9}
              required
            />
          </div>

          <div className="mb-4">
            <label className="form-label fw-semibold small">Correo electrónico</label>
            <input
              type="email"
              className="form-control bg-light"
              value={correo}
              onChange={(event) => setCorreo(event.target.value)}
              maxLength={100}
              required
            />
          </div>

          <div className="d-flex gap-2">
            <button
              type="submit"
              className="btn btn-dark fw-semibold px-4"
              disabled={guardando}
            >
              {guardando ? "Guardando..." : "Guardar cambios"}
            </button>

            <button
              type="button"
              className="btn btn-outline-secondary fw-semibold px-4"
              onClick={() => router.push("/empleados")}
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}