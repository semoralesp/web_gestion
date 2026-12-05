"use client";

import { useState, useEffect, useCallback } from "react";

interface TrabajoItem {
    id: number | string;
    idEmpleado?: number | string;
    fecha: string;
    nombre: string;
    descripcion: string;
    estado: string;
}

const TRABAJO_API_URL =
    process.env.NEXT_PUBLIC_TRABAJO_API_URL ?? "https://service-trabajo.onrender.com";

function obtenerIdEmpleado(): string | null {
    if (typeof window === "undefined") return null;
    return (
        window.sessionStorage.getItem("idEmpleado") ??
        window.localStorage.getItem("idEmpleado") ??
        window.sessionStorage.getItem("userId") ??
        window.localStorage.getItem("userId")
    );
}

function obtenerAuthHeader(): string | null {
    if (typeof window === "undefined") return null;
    return (
        window.sessionStorage.getItem("autorizacionUsuario") ??
        window.localStorage.getItem("autorizacionUsuario") ??
        window.sessionStorage.getItem("autorizacionAdmin") ??
        window.localStorage.getItem("autorizacionAdmin") ??
        window.sessionStorage.getItem("auth_basic") ??
        window.localStorage.getItem("auth_basic")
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

function formatearFechaLocal(valor?: string | null): string {
    if (!valor) return new Date().toLocaleDateString("es-CL");
    if (valor.includes("T")) {
        const [f] = valor.split("T");
        const partes = f.split("-");
        if (partes.length === 3) {
            return `${partes[2].padStart(2, "0")}-${partes[1].padStart(2, "0")}-${partes[0]}`;
        }
    }
    return valor;
}

function mapearTrabajo(raw: Record<string, unknown>, idx: number): TrabajoItem {
    return {
        id: (raw.id as number | string) ?? idx + 1,
        idEmpleado: (raw.idEmpleado as number | string) ?? undefined,
        fecha: formatearFechaLocal(raw.fecha ? String(raw.fecha) : undefined),
        nombre: String(raw.nombreTrabajo ?? raw.nombre ?? ""),
        descripcion: String(raw.descripcion ?? ""),
        estado: String(raw.estado ?? "Pendiente"),
    };
}

export default function RegistroTrabajo() {
    const [nombre, setNombre] = useState("");
    const [descripcion, setDescripcion] = useState("");
    const [estado, setEstado] = useState("Pendiente");
    const [mensaje, setMensaje] = useState("");
    const [trabajos, setTrabajos] = useState<TrabajoItem[]>([]);
    const [cargando, setCargando] = useState(true);
    const [esAdmin, setEsAdmin] = useState(false);
    const [actualizandoEstado, setActualizandoEstado] = useState(false);

    const cargarTrabajos = useCallback(async () => {
        try {
            const usuarioRaw =
                typeof window !== "undefined"
                    ? window.sessionStorage.getItem("usuario_actual")
                    : null;
            const usuarioParsed = usuarioRaw ? JSON.parse(usuarioRaw) : null;
            const adminFlag = usuarioParsed?.admin === true;
            const idEmpleado = obtenerIdEmpleado();

            const query =
                !adminFlag && idEmpleado
                    ? `?idEmpleado=${encodeURIComponent(idEmpleado)}`
                    : "";

            const res = await fetch(`${TRABAJO_API_URL}/trabajos${query}`, {
                method: "GET",
                headers: construirHeaders(),
                cache: "no-store",
            });

            if (!res.ok) {
                throw new Error(`HTTP ${res.status}`);
            }

            const data = await res.json();
            const lista = Array.isArray(data) ? data : [];
            const filtrados =
                !adminFlag && idEmpleado
                    ? lista.filter(
                          (t: Record<string, unknown>) =>
                              String(t.idEmpleado ?? "") === idEmpleado
                      )
                    : lista;

            setTrabajos(
                filtrados.map((item: Record<string, unknown>, idx: number) =>
                    mapearTrabajo(item, idx)
                )
            );
        } catch (error) {
            console.error(error);
            setMensaje("Error al cargar las órdenes de trabajo.");
        } finally {
            setCargando(false);
        }
    }, []);

    useEffect(() => {
        cargarTrabajos();

        const usuario = sessionStorage.getItem("usuario_actual");
        if (usuario) {
            const datos = JSON.parse(usuario);
            setEsAdmin(datos.admin === true);
        } else {
            setEsAdmin(false);
        }
    }, [cargarTrabajos]);

    const registrarOrden = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!nombre.trim() || !descripcion.trim() || !estado) {
            setMensaje("Debe completar todos los campos");
            return;
        }

        const idEmpleado = obtenerIdEmpleado();
        if (!idEmpleado) {
            setMensaje("Error: no se encontró el ID del empleado en la sesión");
            return;
        }

        const payload = {
            idEmpleado: Number(idEmpleado),
            nombreTrabajo: nombre.trim(),
            nombre: nombre.trim(),
            descripcion: descripcion.trim(),
            estado,
        };

        try {
            const res = await fetch(`${TRABAJO_API_URL}/trabajos`, {
                method: "POST",
                headers: construirHeaders(),
                body: JSON.stringify(payload),
            });

            if (!res.ok) {
                throw new Error(`HTTP ${res.status}`);
            }

            setMensaje("Orden de trabajo registrada correctamente");
            setNombre("");
            setDescripcion("");
            setEstado("Pendiente");
            await cargarTrabajos();
            setTimeout(() => setMensaje(""), 4000);
        } catch (error) {
            console.error(error);
            setMensaje("Error al registrar la orden");
        }
    };

    const cambiarEstado = async (
        id: number | string,
        nuevoEstado: string
    ) => {
        if (actualizandoEstado) return;
        setActualizandoEstado(true);
        try {
            const res = await fetch(
                `${TRABAJO_API_URL}/trabajos/${encodeURIComponent(
                    String(id)
                )}/estado?estado=${encodeURIComponent(nuevoEstado)}`,
                {
                    method: "PUT",
                    headers: construirHeaders(),
                }
            );

            if (!res.ok) {
                throw new Error(`HTTP ${res.status}`);
            }

            await cargarTrabajos();
            setMensaje("Estado actualizado correctamente");
            setTimeout(() => setMensaje(""), 4000);
        } catch (error) {
            console.error(error);
            setMensaje("Error al actualizar el estado");
        } finally {
            setActualizandoEstado(false);
        }
    };

    const eliminarOrden = async (id: number | string, nombreTrabajo: string) => {
        if (!id) {
            setMensaje("Error: no se encontró el ID del trabajo");
            return;
        }

        const confirmar = window.confirm(
            `¿Seguro que deseas eliminar "${nombreTrabajo}"?`
        );
        if (!confirmar) return;

        try {
            const res = await fetch(
                `${TRABAJO_API_URL}/trabajos/${encodeURIComponent(String(id))}`,
                {
                    method: "DELETE",
                    headers: construirHeaders(),
                }
            );

            if (!res.ok) {
                throw new Error(`HTTP ${res.status}`);
            }

            await cargarTrabajos();
            setMensaje("Orden de trabajo eliminada correctamente");
            setTimeout(() => setMensaje(""), 4000);
        } catch (error) {
            console.error(error);
            setMensaje("Error al eliminar la orden");
        }
    };

    return (
        <main className="container my-4" style={{ maxWidth: "1000px" }}>
            <div className="card shadow-sm border-0 rounded-4 p-4 mb-4 bg-white">
                <h4 className="fw-bold mb-1">Orden de Trabajo</h4>
                <p className="text-muted small mb-4">Registra el trabajo realizado durante el día</p>

                <form onSubmit={registrarOrden}>
                    <div className="mb-3">
                        <label className="form-label fw-semibold small">Nombre del Trabajo</label>
                        <input
                            type="text"
                            className="form-control bg-light"
                            placeholder="Ej: Reparación de sistema eléctrico"
                            value={nombre}
                            onChange={(e) => setNombre(e.target.value)}
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <label className="form-label fw-semibold small">Estado del Trabajo</label>
                        <select
                            className="form-select bg-light"
                            value={estado}
                            onChange={(e) => setEstado(e.target.value)}
                            required
                        >
                            <option value="Pendiente">Pendiente</option>
                            <option value="En Proceso">En Proceso</option>
                            <option value="Completado">Completado</option>
                        </select>
                    </div>

                    <div className="mb-4">
                        <label className="form-label fw-semibold small">Descripción del Trabajo Realizado</label>
                        <textarea
                            className="form-control bg-light"
                            rows={3}
                            placeholder="Describe detalladamente el trabajo realizado..."
                            value={descripcion}
                            onChange={(e) => setDescripcion(e.target.value)}
                            required
                        />
                    </div>

                    <button type="submit" className="btn btn-dark w-100 fw-semibold py-2">
                        + Registrar Orden de Trabajo
                    </button>
                </form>

                {mensaje && (
                    <div className={`alert mt-3 py-2 small ${mensaje.includes('Error') || mensaje.includes('Debe') ? 'alert-danger' : 'alert-success'}`}>
                        {mensaje}
                    </div>
                )}
            </div>

            <div className="card shadow-sm border-0 rounded-4 p-4 bg-white">
                <h5 className="fw-bold mb-1">Mis Órdenes de Trabajo</h5>
                <p className="text-muted small mb-3">Historial de trabajos realizados</p>

                {cargando ? (
                    <div className="text-center py-4 text-muted">Cargando órdenes...</div>
                ) : trabajos.length === 0 ? (
                    <div className="text-center py-5 text-muted">No hay órdenes de trabajo registradas</div>
                ) : (
                    <div className="table-responsive">
                        <table className="table table-hover align-middle mb-0">
                            <thead className="table-light">
                                <tr>
                                    <th>Fecha</th>
                                    <th>Nombre del Trabajo</th>
                                    <th>Descripción</th>
                                    <th>Estado</th>
                                    {esAdmin && <th className="text-end">Acciones</th>}
                                </tr>
                            </thead>
                            <tbody>
                                {[...trabajos].reverse().map((t, index) => (
                                    <tr key={t.id ?? index}>
                                        <td>{t.fecha}</td>
                                        <td className="fw-semibold">{t.nombre}</td>
                                        <td className="text-muted small">{t.descripcion}</td>
                                        <td>
                                            <select
                                                className={`form-select form-select-sm ${
                                                    t.estado === "Completado"
                                                        ? "bg-success text-white"
                                                        : t.estado === "En Proceso"
                                                        ? "bg-warning text-dark"
                                                        : "bg-secondary text-white"
                                                }`}
                                                value={t.estado}
                                                disabled={actualizandoEstado}
                                                onChange={(e) =>
                                                    cambiarEstado(t.id, e.target.value)
                                                }
                                            >
                                                <option value="Pendiente">Pendiente</option>
                                                <option value="En Proceso">En Proceso</option>
                                                <option value="Completado">Completado</option>
                                            </select>
                                        </td>
                                        {esAdmin && (
                                            <td className="text-end">
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-danger btn-sm"
                                                    onClick={() => eliminarOrden(t.id, t.nombre)}
                                                >
                                                    Eliminar
                                                </button>
                                            </td>
                                        )}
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