"use client";

import { useState, useEffect } from "react";
import {registrarTrabajoDatos, obtenerTrabajos, eliminarTrabajoDatos, actualizarEstadoTrabajo} from "@/datos/registro_trabajo";

export default function RegistroTrabajo() {
    const [nombre, setNombre] = useState("");
    const [descripcion, setDescripcion] = useState("");
    const [estado, setEstado] = useState("Pendiente");
    const [mensaje, setMensaje] = useState("");
    const [trabajos, setTrabajos] = useState<any[]>([]);
    const [cargando, setCargando] = useState(true);
    const [esAdmin, setEsAdmin] = useState(false);
    const [actualizandoEstado, setActualizandoEstado] = useState(false);

    const cargarTrabajos = async () => {
        try {
            const datos = await obtenerTrabajos();
            setTrabajos(datos);
        } catch (error) {
            console.error(error);
        } finally {
            setCargando(false);
        }
    };

    useEffect(() => {
        cargarTrabajos();

        const usuario = sessionStorage.getItem("usuario_actual");
        if (usuario) {
            const datos = JSON.parse(usuario);
            setEsAdmin(datos.admin === true);
        } else {
            setEsAdmin(false);
        }
    }, []);

    const registrarOrden = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!nombre.trim() || !descripcion.trim() || !estado) {
            setMensaje("Debe completar todos los campos");
            return;
        }
        const nuevaOrden = {
            nombre: nombre,
            descripcion: descripcion,
            estado: estado
        };

        try {
            await registrarTrabajoDatos(nuevaOrden);
            setMensaje("Orden de trabajo registrada correctamente");
            setNombre("");
            setDescripcion("");
            setEstado("Pendiente");
            await cargarTrabajos();
            setTimeout(() => setMensaje(""), 4000);
        } catch (error) {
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
            await actualizarEstadoTrabajo(id, nuevoEstado);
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
            await eliminarTrabajoDatos(id);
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