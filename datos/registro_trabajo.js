const URL_TRABAJOS = "http://localhost:8085/trabajos";

function obtenerUsuario() {
    const usuario = sessionStorage.getItem("usuario_actual");
    if (!usuario) {
        throw new Error("No hay una sesión activa.");
    }
    return JSON.parse(usuario);
}

function obtenerHeaders() {
    const autorizacion = sessionStorage.getItem("auth_basic");
    if (!autorizacion) {
        throw new Error("No hay una sesión activa.");
    }
    return {
        "Content-Type": "application/json",
        Authorization: autorizacion
    };
}

export async function registrarTrabajoDatos(trabajo) {
    const usuario = obtenerUsuario();
    const respuesta = await fetch(URL_TRABAJOS, {
        method: "POST",
        headers: obtenerHeaders(),
        body: JSON.stringify({
            idEmpleado: usuario.id,
            nombreTrabajo: trabajo.nombre,
            descripcion: trabajo.descripcion,
            estado: trabajo.estado
        })
    });
    if (!respuesta.ok) {
        throw new Error("No se pudo registrar el trabajo");
    }
    return await respuesta.json();
}

export async function obtenerTrabajos(idEmpleado = obtenerUsuario().id) {
    const respuesta = await fetch(
        `${URL_TRABAJOS}?idEmpleado=${idEmpleado}`,
        {
            headers: obtenerHeaders()
        }
    );
    if (!respuesta.ok) {
        throw new Error("No se pudieron obtener los trabajos");
    }
    const datos = await respuesta.json();
    return datos.map(trabajo => ({
        id: trabajo.id,
        empleadoId: trabajo.idEmpleado,
        nombre: trabajo.nombreTrabajo,
        descripcion: trabajo.descripcion,
        estado: trabajo.estado || "Pendiente",
        fecha: trabajo.fecha
            ? trabajo.fecha.split("-").reverse().join("-")
            : "-"
    }));
}

export async function eliminarTrabajoDatos(id) {
    const usuario = obtenerUsuario();
    const respuesta = await fetch(`${URL_TRABAJOS}/${id}`, {
        method: "DELETE",
        headers: obtenerHeaders()
    });
    if (!respuesta.ok) {
        throw new Error("No se pudo eliminar el trabajo");
    }
    const texto = await respuesta.text();
    return texto ? JSON.parse(texto) : true;
}

export async function actualizarEstadoTrabajo(id, estado) {
    const respuesta = await fetch(
        `${URL_TRABAJOS}/${id}/estado?estado=${encodeURIComponent(estado)}`,
        {
            method: "PUT",
            headers: obtenerHeaders()
        }
    );
    if (!respuesta.ok) {
        throw new Error("No se pudo actualizar el estado");
    }
    return await respuesta.json();
}