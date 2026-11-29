const URL_EMPLEADOS = "http://localhost:8082/usuarios";

function obtenerHeaders() {
  const autorizacion = sessionStorage.getItem("auth_basic");

  return {
    "Content-Type": "application/json",
    ...(autorizacion && {
      Authorization: autorizacion,
    }),
  };
}

function adaptarEmpleado(usuario) {
  return {
    id: String(usuario.id),
    rut: usuario.rut,
    nombre: usuario.nombre,
    apellido: usuario.apellidos,
    telefono: usuario.telefono,
    correo: usuario.email,
    admin: usuario.admin,
  };
}

export async function obtenerEmpleados() {
  const respuesta = await fetch(URL_EMPLEADOS, {
    headers: obtenerHeaders(),
  });

  if (!respuesta.ok) {
    throw new Error("No se pudieron obtener los empleados.");
  }

  const datos = await respuesta.json();
  return datos.map(adaptarEmpleado);
}

export async function obtenerEmpleado(id) {
  const respuesta = await fetch(`${URL_EMPLEADOS}/${id}`, {
    headers: obtenerHeaders(),
    credentials: "include",
  });

  if (!respuesta.ok) {
    throw new Error("No se pudo obtener el empleado.");
  }

  return adaptarEmpleado(await respuesta.json());
}

export async function registrarEmpleado(empleado) {
  const respuesta = await fetch(URL_EMPLEADOS, {
    method: "POST",
    headers: obtenerHeaders(),
    body: JSON.stringify({
      rut: empleado.rut,
      nombre: empleado.nombre,
      apellidos: empleado.apellido,
      telefono: empleado.telefono,
      email: empleado.correo,
    }),
  });

  if (!respuesta.ok) {
    throw new Error("No se pudo registrar el empleado.");
  }

  return await respuesta.json();
}

export async function actualizarEmpleado(id, empleado) {
  const respuesta = await fetch(`${URL_EMPLEADOS}/${id}`, {
    method: "PUT",
    headers: obtenerHeaders(),
    body: JSON.stringify({
      nombre: empleado.nombre,
      apellidos: empleado.apellido,
      telefono: empleado.telefono,
      email: empleado.correo,
    }),
  });

  if (!respuesta.ok) {
    throw new Error("No se pudo actualizar el empleado.");
  }

  return adaptarEmpleado(await respuesta.json());
}

export async function eliminarEmpleado(id) {
  const respuesta = await fetch(`${URL_EMPLEADOS}/${id}`, {
    method: "DELETE",
    headers: obtenerHeaders(),
  });

  if (!respuesta.ok) {
    throw new Error("No se pudo eliminar el empleado.");
  }
}