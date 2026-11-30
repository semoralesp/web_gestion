const URL_TRABAJOS = "http://localhost:8085/trabajos";

function obtenerUsuario() {
    const usuario = sessionStorage.getItem("usuario_actual");
    if (!usuario) {throw new Error("No hay una sesión activa.");
    }
    return JSON.parse(usuario);
}
export async function registrarTrabajoDatos(trabajo) {
    const usuario = obtenerUsuario();
    const respuesta = await fetch(URL_TRABAJOS, {
        method: "POST", headers: { "Content-Type": "application/json"},
        body: JSON.stringify({
            idEmpleado: usuario.id,
            nombreTrabajo: trabajo.nombre,
            descripcion: trabajo.descripcion,
            estado: trabajo.estado
        })
    });
    if (!respuesta.ok) {throw new Error("No se pudo registrar el trabajo");
    }return await respuesta.json();
}
export async function obtenerTrabajos() {
    const usuario = obtenerUsuario();
    const respuesta = await fetch(`${URL_TRABAJOS}?idEmpleado=${usuario.id}`);
    if (!respuesta.ok) {
        throw new Error("No se pudieron obtener los trabajos");}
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
        headers: {
            "Content-Type": "application/json",
            
        },
    });

    if (!respuesta.ok) {
        throw new Error("No se pudo eliminar el trabajo");
    }
    const texto = await respuesta.text();
    return texto ? JSON.parse(texto) : true;
}
