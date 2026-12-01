const URL_GASTOS = "http://localhost:8084/almuerzos";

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

export async function registrarGastoAlmuerzo(gasto) {
    const usuario = obtenerUsuario();
    const respuesta = await fetch(URL_GASTOS, {
        method: "POST",
        headers: obtenerHeaders(),
        body: JSON.stringify({
            idEmpleado: usuario.id,
            nombreLocal: gasto.nombre,
            costo: gasto.monto,
            descripcion: gasto.descripcion
        }),
    });
    if (!respuesta.ok) {
        throw new Error("No se pudo registrar el gasto.");
    }
    return await respuesta.json();
}

export async function obtenerGastosAlmuerzo(idEmpleado = obtenerUsuario().id) {
    const respuesta = await fetch(
        `${URL_GASTOS}?idEmpleado=${idEmpleado}`,
        {
            headers: obtenerHeaders()
        }
    );
    if (!respuesta.ok) {
        throw new Error("No se pudieron obtener los gastos.");
    }
    const datos = await respuesta.json();
    return datos.map(gasto => ({
        id: gasto.id,
        empleadoId: gasto.idEmpleado,
        nombre: gasto.nombreLocal,
        monto: gasto.costo,
        descripcion: gasto.descripcion,
        fecha: gasto.fecha
            ? gasto.fecha.split("-").reverse().join("-")
            : "-"
    }));
}