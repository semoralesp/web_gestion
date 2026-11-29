const URL_GASTOS = "http://localhost:8084/almuerzos";

function obtenerUsuario() {
    const usuario = sessionStorage.getItem("usuario_actual");
    if (!usuario) {
        throw new Error("No hay una sesión activa.");}
    return JSON.parse(usuario);
}
export async function registrarGastoAlmuerzo(gasto) {
    const usuario = obtenerUsuario();
    const respuesta = await fetch(URL_GASTOS, {
        method: "POST",headers: {"Content-Type": "application/json", },
        body: JSON.stringify({
            idEmpleado: usuario.id,
            nombreLocal: gasto.nombre,
            costo: gasto.monto,
            descripcion: gasto.descripcion
        }),
    });
    if (!respuesta.ok) {
        throw new Error("No se pudo registrar el gasto.");}
    return await respuesta.json();
}
export async function obtenerGastosAlmuerzo() {
    const usuario = obtenerUsuario();
    const respuesta = await fetch(
        `${URL_GASTOS}?idEmpleado=${usuario.id}`);
    if (!respuesta.ok) {
        throw new Error("No se pudieron obtener los gastos.");}
    const datos = await respuesta.json();
    return datos.map(gasto => ({
        id: gasto.id,
        empleadoId: gasto.idEmpleado,
        nombre: gasto.nombreLocal,
        monto: gasto.costo,
        descripcion: gasto.descripcion,
        fecha: gasto.fecha? gasto.fecha.split("-").reverse().join("-"): "-"
    }));
}