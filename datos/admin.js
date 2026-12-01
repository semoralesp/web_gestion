import { obtenerEmpleados } from "./empleados";
export { obtenerEmpleados };
const URL_HORARIOS = "http://localhost:8083/horarios";
const URL_ALMUERZOS = "http://localhost:8084/almuerzos";

function obtenerHeaders() {
    const autorizacion = sessionStorage.getItem("auth_basic");

    if (!autorizacion) {
        throw new Error("No hay una sesión activa.");
    }

    return {
        Authorization: autorizacion
    };
}

export async function obtenerEstadisticas(empleadoId = "") {
    const empleados = await obtenerEmpleados();
    const seleccionados = empleadoId? empleados.filter(e => String(e.id) === String(empleadoId)): empleados;
    let totalHoras = 0;
    let totalGastos = 0;
    for (const empleado of seleccionados) {
        const respuestaHorarios = await fetch(
            `${URL_HORARIOS}?idEmpleado=${empleado.id}`,
            {
                headers: obtenerHeaders()
            }
        );
        const respuestaAlmuerzos = await fetch(
            `${URL_ALMUERZOS}?idEmpleado=${empleado.id}`,
            {
                headers: obtenerHeaders()
            }
        );
        if (!respuestaHorarios.ok || !respuestaAlmuerzos.ok) {
            throw new Error("Error al obtener las estadísticas");
        }
        const horarios = await respuestaHorarios.json();
        const almuerzos = await respuestaAlmuerzos.json();
        for (const horario of horarios) {
            if (horario.fechaHoraEntrada && horario.fechaHoraSalida) {
                const entrada = new Date(horario.fechaHoraEntrada);
                const salida = new Date(horario.fechaHoraSalida);
                totalHoras += (salida - entrada) / 3600000;
            }
        }
        for (const almuerzo of almuerzos) {
            totalGastos += Number(almuerzo.costo);
        }
    }
    return {
        totalUsuarios: seleccionados.length,
        totalHoras: totalHoras,
        totalGastos: totalGastos
    };
}