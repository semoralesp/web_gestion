"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

import { obtenerEmpleado } from "@/datos/empleados";
import { obtenerAsistencia } from "@/datos/asistencia";
import { obtenerGastosAlmuerzo } from "@/datos/gastos_almuerzo";
import { obtenerTrabajos } from "@/datos/registro_trabajo";

type Empleado = {
    id: string;
    rut: string;
    nombre: string;
    apellido: string;
    telefono: string;
    correo: string;
};

type Asistencia = {
    fecha: string;
    hora: string;
    tipo: string;
    lugar: string;
};

type Almuerzo = {
    id: number;
    nombre: string;
    monto: number;
    descripcion: string;
    fecha: string;
};

type Trabajo = {
    id: number;
    nombre: string;
    descripcion: string;
    estado: string;
    fecha: string;
};

export default function DetallesEmpleado() {
    const { id } = useParams<{ id: string }>();

    const [empleado, setEmpleado] = useState<Empleado | null>(null);
    const [asistencias, setAsistencias] = useState<Asistencia[]>([]);
    const [almuerzos, setAlmuerzos] = useState<Almuerzo[]>([]);
    const [trabajos, setTrabajos] = useState<Trabajo[]>([]);

    const [seccion, setSeccion] = useState("asistencia");
    const [mensaje, setMensaje] = useState("Cargando detalles...");

    useEffect(() => {
        async function cargarDetalles() {
            setEmpleado(null);
            setMensaje("Cargando detalles...");

            try {
                const [
                    datosEmpleado,
                    datosAsistencia,
                    datosAlmuerzo,
                    datosTrabajo
                ] = await Promise.all([
                    obtenerEmpleado(id),
                    obtenerAsistencia(id),
                    obtenerGastosAlmuerzo(id),
                    obtenerTrabajos(id)
                ]);

                setEmpleado(datosEmpleado);
                setAsistencias(datosAsistencia);
                setAlmuerzos(datosAlmuerzo);
                setTrabajos(datosTrabajo);

                setMensaje("");
            } catch {
                setMensaje("No se pudieron cargar los detalles del empleado.");
            }
        }

        cargarDetalles();
    }, [id]);

    return (
        <main className="container my-4" style={{ maxWidth: "1000px" }}>

            <div className="card shadow-sm border-0 rounded-4 p-4 mb-4 bg-white">
                <div className="d-flex justify-content-between align-items-center mb-3">
                    <div>
                        <h4 className="fw-bold mb-1">
                            Detalles del empleado
                        </h4>

                        <p className="text-muted small mb-0">
                            Información personal e historiales registrados
                        </p>
                    </div>

                    <Link
                        href="/empleados"
                        className="btn btn-outline-dark fw-semibold"
                    >
                        Volver
                    </Link>
                </div>

                {mensaje && (
                    <div className="alert alert-info">
                        {mensaje}
                    </div>
                )}

                {empleado && (
                    <div className="row">
                        <div className="col-md-6 mb-3">
                            <strong>RUT</strong>
                            <p className="mb-0">{empleado.rut}</p>
                        </div>

                        <div className="col-md-6 mb-3">
                            <strong>Nombre completo</strong>
                            <p className="mb-0">
                                {empleado.nombre} {empleado.apellido}
                            </p>
                        </div>

                        <div className="col-md-6 mb-3">
                            <strong>Teléfono</strong>
                            <p className="mb-0">{empleado.telefono}</p>
                        </div>

                        <div className="col-md-6 mb-3">
                            <strong>Correo electrónico</strong>
                            <p className="mb-0">{empleado.correo}</p>
                        </div>
                    </div>
                )}
            </div>

            {empleado && (
                <div className="card shadow-sm border-0 rounded-4 p-4 bg-white">

                    <div className="d-flex flex-wrap gap-2 mb-4">
                        <button
                            className={`btn ${seccion === "asistencia"
                                ? "btn-dark"
                                : "btn-outline-dark"}`}
                            onClick={() => setSeccion("asistencia")}
                        >
                            Asistencia
                        </button>

                        <button
                            className={`btn ${seccion === "almuerzo"
                                ? "btn-dark"
                                : "btn-outline-dark"}`}
                            onClick={() => setSeccion("almuerzo")}
                        >
                            Almuerzos
                        </button>

                        <button
                            className={`btn ${seccion === "trabajo"
                                ? "btn-dark"
                                : "btn-outline-dark"}`}
                            onClick={() => setSeccion("trabajo")}
                        >
                            Trabajos
                        </button>
                    </div>

                    {seccion === "asistencia" && (
                        <div>
                            <h5 className="fw-bold mb-3">
                                Historial de asistencia
                            </h5>

                            {asistencias.length === 0 ? (
                                <p className="text-muted">
                                    No hay asistencias registradas.
                                </p>
                            ) : (
                                <div className="table-responsive">
                                    <table className="table table-hover align-middle">
                                        <thead className="table-light">
                                            <tr>
                                                <th>Fecha</th>
                                                <th>Hora</th>
                                                <th>Tipo</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {asistencias.map((asistencia, index) => (
                                                <tr key={index}>
                                                    <td>{asistencia.fecha}</td>
                                                    <td>{asistencia.hora}</td>
                                                    <td>{asistencia.tipo}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    )}

                    {seccion === "almuerzo" && (
                        <div>
                            <h5 className="fw-bold mb-3">
                                Historial de almuerzos
                            </h5>

                            {almuerzos.length === 0 ? (
                                <p className="text-muted">
                                    No hay almuerzos registrados.
                                </p>
                            ) : (
                                <div className="table-responsive">
                                    <table className="table table-hover align-middle">
                                        <thead className="table-light">
                                            <tr>
                                                <th>Fecha</th>
                                                <th>Local</th>
                                                <th>Descripción</th>
                                                <th>Costo</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {almuerzos.map((almuerzo) => (
                                                <tr key={almuerzo.id}>
                                                    <td>{almuerzo.fecha}</td>
                                                    <td>{almuerzo.nombre}</td>
                                                    <td>{almuerzo.descripcion}</td>
                                                    <td>
                                                        ${Number(almuerzo.monto)
                                                            .toLocaleString("es-CL")}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    )}

                    {seccion === "trabajo" && (
                        <div>
                            <h5 className="fw-bold mb-3">
                                Historial de trabajos
                            </h5>

                            {trabajos.length === 0 ? (
                                <p className="text-muted">
                                    No hay trabajos registrados.
                                </p>
                            ) : (
                                <div className="table-responsive">
                                    <table className="table table-hover align-middle">
                                        <thead className="table-light">
                                            <tr>
                                                <th>Fecha</th>
                                                <th>Trabajo</th>
                                                <th>Descripción</th>
                                                <th>Estado</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {trabajos.map((trabajo) => (
                                                <tr key={trabajo.id}>
                                                    <td>{trabajo.fecha}</td>
                                                    <td>{trabajo.nombre}</td>
                                                    <td>{trabajo.descripcion}</td>

                                                    <td>
                                                        <span className={`badge ${
                                                            trabajo.estado === "Completado"
                                                                ? "bg-success"
                                                                : trabajo.estado === "En Proceso"
                                                                    ? "bg-warning text-dark"
                                                                    : "bg-secondary"
                                                        }`}>
                                                            {trabajo.estado}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    )}

                </div>
            )}
        </main>
    );
}