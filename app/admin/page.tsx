"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

interface EmpleadoResumen {
    id: string;
    nombre: string;
    apellido: string;
}

interface EstadisticasAdmin {
    totalUsuarios: number;
    totalHoras: number;
    totalGastos: number;
}

interface RegistroHorario {
    idEmpleado?: number | string | null;
    horaEntrada?: string | null;
    horaSalida?: string | null;
}

interface RegistroAlmuerzo {
    idEmpleado?: number | string | null;
    costo?: number | null;
}

const USUARIO_API_URL =
    process.env.NEXT_PUBLIC_USUARIO_API_URL ?? "https://service-usuario.onrender.com";
const HORARIO_API_URL =
    process.env.NEXT_PUBLIC_HORARIO_API_URL ?? "https://service-horario.onrender.com";
const ALMUERZO_API_URL =
    process.env.NEXT_PUBLIC_ALMUERZO_API_URL ?? "https://service-almuerzo.onrender.com";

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

function calcularHorasRegistro(registro: RegistroHorario): number {
    if (!registro.horaEntrada || !registro.horaSalida) return 0;
    const inicio = new Date(registro.horaEntrada).getTime();
    const fin = new Date(registro.horaSalida).getTime();
    if (Number.isNaN(inicio) || Number.isNaN(fin) || fin <= inicio) return 0;
    return (fin - inicio) / (1000 * 60 * 60);
}

export default function VistaAdministrador() {
    const [empleados, setEmpleados] = useState<EmpleadoResumen[]>([]);
    const [empleadoSeleccionado, setEmpleadoSeleccionado] = useState("");
    const [estadisticas, setEstadisticas] = useState<EstadisticasAdmin>({
        totalUsuarios: 0,
        totalHoras: 0,
        totalGastos: 0,
    });
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const cargarDatosIniciales = async () => {
            try {
                const headers = construirHeaders();
                const res = await fetch(`${USUARIO_API_URL}/usuarios`, {
                    method: "GET",
                    headers,
                    cache: "no-store",
                });
                if (!res.ok) {
                    throw new Error(`HTTP ${res.status}`);
                }
                const data = await res.json();
                const lista = Array.isArray(data) ? data : [];
                const mapeados: EmpleadoResumen[] = lista.map((u: Record<string, unknown>) => ({
                    id: String(u.id ?? ""),
                    nombre: String(u.nombre ?? ""),
                    apellido: String(u.apellidos ?? u.apellido ?? ""),
                }));
                setEmpleados(mapeados);
                setEstadisticas((prev) => ({
                    ...prev,
                    totalUsuarios: mapeados.length,
                }));
            } catch {
                setError("Error al cargar la lista de empleados.");
            }
        };
        cargarDatosIniciales();
    }, []);

    useEffect(() => {
        const cargarEstadisticas = async () => {
            setCargando(true);
            try {
                const headers = construirHeaders();
                const queryEmpleado = empleadoSeleccionado
                    ? `?idEmpleado=${encodeURIComponent(empleadoSeleccionado)}`
                    : "";

                const [resHorarios, resAlmuerzos] = await Promise.all([
                    fetch(`${HORARIO_API_URL}/horarios${queryEmpleado}`, {
                        method: "GET",
                        headers,
                        cache: "no-store",
                    }),
                    fetch(`${ALMUERZO_API_URL}/almuerzos${queryEmpleado}`, {
                        method: "GET",
                        headers,
                        cache: "no-store",
                    }),
                ]);

                if (!resHorarios.ok || !resAlmuerzos.ok) {
                    throw new Error("Error al consultar servicios de horario o almuerzo");
                }

                const horariosData: RegistroHorario[] = await resHorarios.json();
                const almuerzosData: RegistroAlmuerzo[] = await resAlmuerzos.json();

                const horariosFiltrados = empleadoSeleccionado
                    ? horariosData.filter(
                          (h) => String(h.idEmpleado ?? "") === empleadoSeleccionado
                      )
                    : horariosData;

                const almuerzosFiltrados = empleadoSeleccionado
                    ? almuerzosData.filter(
                          (a) => String(a.idEmpleado ?? "") === empleadoSeleccionado
                      )
                    : almuerzosData;

                const totalHoras = horariosFiltrados.reduce(
                    (acc, item) => acc + calcularHorasRegistro(item),
                    0
                );
                const totalGastos = almuerzosFiltrados.reduce(
                    (acc, item) => acc + Number(item.costo ?? 0),
                    0
                );

                setEstadisticas((prev) => ({
                    totalUsuarios:
                        prev.totalUsuarios > 0 ? prev.totalUsuarios : empleados.length,
                    totalHoras,
                    totalGastos,
                }));
                setError("");
            } catch {
                setError("Error al cargar las estadísticas.");
            } finally {
                setCargando(false);
            }
        };
        cargarEstadisticas();
    }, [empleadoSeleccionado, empleados.length]);

    return (
        <main className="container my-4" style={{ maxWidth: "1000px" }}>
            <div
                className="p-4 rounded-4 text-white mb-4 shadow-sm"
                style={{ backgroundColor: "#8a2be2" }}
            >
                <h4 className="fw-bold mb-1">Panel de Administración</h4>
                <p className="mb-0 small text-white-50">
                    Vista completa de todos los usuarios del sistema
                </p>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}

            {cargando ? (
                <div className="text-center mt-5">
                    <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Cargando...</span>
                    </div>
                </div>
            ) : (
                <>
                    <div className="row g-3 mb-4">
                        <div className="col-md-4">
                            <div className="card h-100 shadow-sm border-0 rounded-4 p-3">
                                <div className="card-body p-0">
                                    <span className="text-muted small d-block mb-1">
                                        Usuarios Totales
                                    </span>
                                    <h3 className="fw-bold mb-0 text-primary">
                                        {estadisticas.totalUsuarios}
                                    </h3>
                                </div>
                            </div>
                        </div>

                        <div className="col-md-4">
                            <div className="card h-100 shadow-sm border-0 rounded-4 p-3">
                                <div className="card-body p-0">
                                    <span className="text-muted small d-block mb-1">
                                        Horas Totales
                                    </span>
                                    <h3 className="fw-bold mb-0 text-success">
                                        {estadisticas.totalHoras.toFixed(2)} h
                                    </h3>
                                </div>
                            </div>
                        </div>

                        <div className="col-md-4">
                            <div className="card h-100 shadow-sm border-0 rounded-4 p-3">
                                <div className="card-body p-0">
                                    <span className="text-muted small d-block mb-1">
                                        Gastos Totales
                                    </span>
                                    <h3 className="fw-bold mb-0 text-danger">
                                        ${estadisticas.totalGastos.toLocaleString("es-CL")}
                                    </h3>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="card shadow-sm border-0 rounded-4 p-4">
                        <h5 className="fw-bold mb-3">Seleccionar Usuario</h5>
                        <div className="row g-3 align-items-center">
                            <div className="col-md-6">
                                <select
                                    className="form-select bg-light"
                                    value={empleadoSeleccionado}
                                    onChange={(e) => setEmpleadoSeleccionado(e.target.value)}
                                >
                                    <option value="">Todos los empleados</option>
                                    {empleados.map((emp) => (
                                        <option key={emp.id} value={emp.id}>
                                            {emp.nombre} {emp.apellido}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="col-md-6 d-flex gap-2 justify-content-md-end">
                                <Link
                                    href="/empleados/registrar"
                                    className="btn btn-dark btn-sm px-3 fw-semibold"
                                >
                                    Registrar Empleado
                                </Link>
                                <Link
                                    href="/empleados"
                                    className="btn btn-outline-dark btn-sm px-3 fw-semibold"
                                >
                                    Ver Empleados
                                </Link>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </main>
    );
}