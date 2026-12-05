"use client";

import { useState, useEffect, useCallback } from "react";

interface MarcajeFila {
    id?: number | string | null;
    fecha: string;
    hora: string;
    tipo: "Entrada" | "Salida";
    lugar: string;
}

interface HorarioBackend {
    id?: number | string | null;
    idEmpleado?: number | string | null;
    horaEntrada?: string | null;
    horaSalida?: string | null;
    direccionEntrada?: string | null;
    direccionSalida?: string | null;
}

const HORARIO_API_URL =
    process.env.NEXT_PUBLIC_HORARIO_API_URL ?? "https://service-horario.onrender.com";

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
        window.localStorage.getItem("autorizacionAdmin")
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

function formatearFecha(isoOrDate: string): string {
    const fechaParte = isoOrDate.includes("T")
        ? isoOrDate.split("T")[0]
        : isoOrDate.split(" ")[0];
    const partes = fechaParte.split("-");
    if (partes.length === 3) {
        return `${partes[2].padStart(2, "0")}-${partes[1].padStart(2, "0")}-${partes[0]}`;
    }
    const d = new Date(isoOrDate);
    if (!Number.isNaN(d.getTime())) {
        return d.toLocaleDateString("es-CL");
    }
    return fechaParte;
}

function formatearHora(isoOrDate: string): string {
    if (isoOrDate.includes("T")) {
        const horaParte = isoOrDate.split("T")[1] ?? "";
        return horaParte.slice(0, 8);
    }
    const d = new Date(isoOrDate);
    if (!Number.isNaN(d.getTime())) {
        return d.toLocaleTimeString("es-CL", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
        });
    }
    return isoOrDate;
}

function aplanarHorarios(registros: HorarioBackend[]): MarcajeFila[] {
    const filas: MarcajeFila[] = [];
    registros.forEach((reg, idx) => {
        const baseId = reg.id ?? idx;
        if (reg.horaEntrada) {
            filas.push({
                id: `${baseId}-entrada`,
                fecha: formatearFecha(reg.horaEntrada),
                hora: formatearHora(reg.horaEntrada),
                tipo: "Entrada",
                lugar: reg.direccionEntrada || "Sin ubicación",
            });
        }
        if (reg.horaSalida) {
            filas.push({
                id: `${baseId}-salida`,
                fecha: formatearFecha(reg.horaSalida),
                hora: formatearHora(reg.horaSalida),
                tipo: "Salida",
                lugar: reg.direccionSalida || "Sin ubicación",
            });
        }
    });
    return filas;
}

export default function RegistroHorario() {
    const [horaReal, setHoraReal] = useState("Cargando...");
    const [fechaReal, setFechaReal] = useState("");
    const [tipoSiguiente, setTipoSiguiente] = useState<"Entrada" | "Salida">("Entrada");
    const [horaEntradaVista, setHoraEntradaVista] = useState("--:--");
    const [horaSalidaVista, setHoraSalidaVista] = useState("--:--");
    const [lugar, setLugar] = useState("Taller Principal");
    const [mensaje, setMensaje] = useState("");
    const [cargando, setCargando] = useState(false);
    const [historial, setHistorial] = useState<MarcajeFila[]>([]);

    useEffect(() => {
        const timer = setInterval(() => {
            const ahora = new Date();
            setHoraReal(
                ahora.toLocaleTimeString("es-CL", {
                    hour: "2-digit",
                    minute: "2-digit",
                    second: "2-digit",
                })
            );
            setFechaReal(
                ahora.toLocaleDateString("es-CL", {
                    weekday: "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                })
            );
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    const cargarDatos = useCallback(async () => {
        try {
            const idEmpleado = obtenerIdEmpleado();
            const query = idEmpleado
                ? `?idEmpleado=${encodeURIComponent(idEmpleado)}`
                : "";
            const res = await fetch(`${HORARIO_API_URL}/horarios${query}`, {
                method: "GET",
                headers: construirHeaders(),
                cache: "no-store",
            });

            if (!res.ok) {
                throw new Error(`HTTP ${res.status}`);
            }

            const rawData: HorarioBackend[] = await res.json();
            const filtrados = idEmpleado
                ? rawData.filter((r) => String(r.idEmpleado ?? "") === idEmpleado)
                : rawData;

            const filas = aplanarHorarios(filtrados);
            setHistorial([...filas].reverse());

            const hoy = new Date().toLocaleDateString("es-CL");
            const hoyFilas = filas.filter((m) => m.fecha === hoy);

            if (hoyFilas.length > 0) {
                const ultimoMarcaje = hoyFilas[hoyFilas.length - 1];
                setTipoSiguiente(ultimoMarcaje.tipo === "Entrada" ? "Salida" : "Entrada");

                const entrada = hoyFilas.find((m) => m.tipo === "Entrada");
                const salida = [...hoyFilas].reverse().find((m) => m.tipo === "Salida");

                setHoraEntradaVista(entrada ? entrada.hora : "--:--");
                setHoraSalidaVista(salida ? salida.hora : "--:--");
            } else {
                setTipoSiguiente("Entrada");
                setHoraEntradaVista("--:--");
                setHoraSalidaVista("--:--");
            }
        } catch {
            setMensaje("No se pudo cargar el historial de asistencia.");
        }
    }, []);

    useEffect(() => {
        cargarDatos();
    }, [cargarDatos]);

    const confirmarMarcaje = async () => {
        setCargando(true);
        setMensaje("");

        try {
            const idEmpleado = obtenerIdEmpleado();
            if (!idEmpleado) {
                setMensaje("Error: no se encontró el ID del empleado en la sesión.");
                return;
            }

            const endpoint =
                tipoSiguiente === "Entrada"
                    ? `${HORARIO_API_URL}/horarios/entrada`
                    : `${HORARIO_API_URL}/horarios/salida`;

            const payload = {
                idEmpleado: Number(idEmpleado),
                direccion: lugar,
            };

            const res = await fetch(endpoint, {
                method: "POST",
                headers: construirHeaders(),
                body: JSON.stringify(payload),
            });

            if (!res.ok) {
                throw new Error(`HTTP ${res.status}`);
            }

            const ahora = new Date();
            const horaTexto = ahora.toLocaleTimeString("es-CL", {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
            });

            setMensaje(`${tipoSiguiente} registrada exitosamente a las ${horaTexto}.`);
            await cargarDatos();
            setTimeout(() => setMensaje(""), 4000);
        } catch {
            setMensaje("Error al registrar el marcaje.");
        } finally {
            setCargando(false);
        }
    };

    return (
        <main className="container mt-4" style={{ maxWidth: "800px" }}>
            <h4 className="fw-bold mb-1">
                <i className="bi bi-clock me-2"></i> Registro de Horario
            </h4>
            <p className="text-muted mb-4">
                Ingresa tu hora de entrada y salida automáticamente.
            </p>

            <div
                className="p-4 rounded-4 text-center mb-4 border"
                style={{ backgroundColor: "#f4f8ff", borderColor: "#e5edff" }}
            >
                <h1
                    className="display-3 fw-bold text-primary"
                    style={{ fontFamily: "monospace" }}
                >
                    {horaReal}
                </h1>
                <p className="text-secondary mb-0 text-capitalize">{fechaReal}</p>
            </div>

            <div className="row g-3 mb-4">
                <div className="col-md-4">
                    <div
                        className="p-3 rounded-3 border h-100"
                        style={{ backgroundColor: "#f0fff4", borderColor: "#c6f6d5" }}
                    >
                        <p className="text-muted mb-1 small">Entrada</p>
                        <h5 className="fw-bold text-success mb-0">{horaEntradaVista}</h5>
                    </div>
                </div>
                <div className="col-md-4">
                    <div
                        className="p-3 rounded-3 border h-100"
                        style={{ backgroundColor: "#fff5f5", borderColor: "#fed7d7" }}
                    >
                        <p className="text-muted mb-1 small">Salida</p>
                        <h5 className="fw-bold text-danger mb-0">{horaSalidaVista}</h5>
                    </div>
                </div>
                <div className="col-md-4">
                    <div
                        className="p-3 rounded-3 border h-100"
                        style={{ backgroundColor: "#f4f8ff", borderColor: "#e2e8f0" }}
                    >
                        <p className="text-muted mb-1 small">
                            <i className="bi bi-geo-alt me-1"></i> Lugar
                        </p>
                        <h5 className="fw-bold text-primary mb-0">{lugar}</h5>
                    </div>
                </div>
            </div>

            <div className="card shadow-sm border-0 rounded-4 p-2 mb-5 border border-success-subtle">
                <div className="card-body">
                    <h5
                        className={`fw-bold ${
                            tipoSiguiente === "Entrada" ? "text-success" : "text-danger"
                        }`}
                    >
                        Marcar {tipoSiguiente}
                    </h5>
                    <p className="text-muted small mb-4">
                        La hora se registrará automáticamente según el sistema.
                    </p>

                    <div className="mb-4">
                        <label className="form-label fw-semibold small">
                            Lugar de Trabajo
                        </label>
                        <select
                            className="form-select bg-light"
                            value={lugar}
                            onChange={(e) => setLugar(e.target.value)}
                        >
                            <option value="Taller Principal">Taller Principal</option>
                            <option value="Terreno / Visita">
                                Terreno / Visita Cliente
                            </option>
                            <option value="Oficina Central">Oficina Central</option>
                        </select>
                    </div>

                    <div className="text-center p-3 rounded-3 mb-4 border bg-light">
                        <p className="mb-1 text-muted small">Hora a registrar:</p>
                        <h3
                            className={`fw-bold mb-0 ${
                                tipoSiguiente === "Entrada" ? "text-success" : "text-danger"
                            }`}
                        >
                            {horaReal !== "Cargando..." ? horaReal : "--:--"}
                        </h3>
                    </div>

                    <button
                        onClick={confirmarMarcaje}
                        disabled={cargando}
                        className={`btn btn-lg w-100 fw-bold ${
                            tipoSiguiente === "Entrada" ? "btn-success" : "btn-danger"
                        }`}
                    >
                        {cargando ? "Guardando..." : `Confirmar ${tipoSiguiente}`}
                    </button>

                    {mensaje && (
                        <div
                            className={`alert mt-3 ${
                                mensaje.includes("Error") || mensaje.includes("No se pudo")
                                    ? "alert-danger"
                                    : "alert-success"
                            }`}
                        >
                            {mensaje}
                        </div>
                    )}
                </div>
            </div>

            <hr className="my-5" />

            <h5 className="fw-bold mb-3 text-secondary">Historial de Marcajes</h5>
            <div className="table-responsive mb-5">
                <table className="table table-hover border bg-white shadow-sm rounded">
                    <thead className="table-light">
                        <tr>
                            <th>Fecha</th>
                            <th>Hora</th>
                            <th>Tipo</th>
                            <th>Lugar</th>
                        </tr>
                    </thead>
                    <tbody>
                        {historial.length === 0 ? (
                            <tr>
                                <td colSpan={4} className="text-center text-muted py-4">
                                    No hay registros de asistencia.
                                </td>
                            </tr>
                        ) : (
                            historial.map((marcaje, index) => (
                                <tr key={marcaje.id ?? index}>
                                    <td className="align-middle">{marcaje.fecha}</td>
                                    <td className="align-middle fw-semibold">
                                        {marcaje.hora}
                                    </td>
                                    <td className="align-middle">
                                        <span
                                            className={`badge ${
                                                marcaje.tipo === "Entrada"
                                                    ? "bg-success"
                                                    : "bg-danger"
                                            }`}
                                        >
                                            {marcaje.tipo}
                                        </span>
                                    </td>
                                    <td className="align-middle">{marcaje.lugar || "-"}</td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </main>
    );
}