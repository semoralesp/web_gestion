const URL_ASISTENCIA = "http://localhost:8083/horarios";

function obtenerHeaders() {
    const autorizacion = sessionStorage.getItem("auth_basic");

    if (!autorizacion) {
        throw new Error("No hay una sesión activa.");
    }

    return {
        Authorization: autorizacion
    };
}

function obtenerUsuario() {
    const usuario = sessionStorage.getItem("usuario_actual");
    if (!usuario) {
        throw new Error("No hay una sesión activa.");}
    return JSON.parse(usuario);
}
export async function registrarAsistencia(marcaje) {
    const usuario = obtenerUsuario();
    const tipo = marcaje.tipo === "Salida"? "salida": "entrada";
    const respuesta = await fetch(
        `${URL_ASISTENCIA}/${tipo}?idEmpleado=${usuario.id}`,
        {
            method: "POST",
            headers: obtenerHeaders()
        }
    );
    if (!respuesta.ok) {
        throw new Error("No se pudo registrar la asistencia.");
    }
    return await respuesta.json();
}
export async function obtenerAsistencia(idEmpleado = obtenerUsuario().id) {
    const respuesta = await fetch(
        `${URL_ASISTENCIA}?idEmpleado=${idEmpleado}`,
        {
            headers: obtenerHeaders()
        }
    );
    if (!respuesta.ok) {
        throw new Error("No se pudo obtener el historial.");
    }
    const datos = await respuesta.json();
    const historial = [];
    for (const horario of datos) {
        if (horario.fechaHoraEntrada) {
            const fecha = new Date(horario.fechaHoraEntrada);
            historial.push({
                fecha: fecha.toLocaleDateString("es-CL"),
                hora: fecha.toLocaleTimeString("es-CL"),
                tipo: "Entrada",
                lugar: "-"
            });
        }

        if (horario.fechaHoraSalida) {
            const fecha = new Date(horario.fechaHoraSalida);
            historial.push({
                fecha: fecha.toLocaleDateString("es-CL"),
                hora: fecha.toLocaleTimeString("es-CL"),
                tipo: "Salida",
                lugar: "-"
            });
        }
    }
    return historial;
}