"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Empleado = {
  id: number;
  nombre: string;
  admin: boolean;
};

const LOGIN_API_URL =
  process.env.NEXT_PUBLIC_LOGIN_API_URL ?? "https://service-login-qxe7.onrender.com";

export default function Login() {
  const router = useRouter();

  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [ingresando, setIngresando] = useState(false);

  async function iniciarSesion(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setMensaje("");
    setIngresando(true);

    try {
      const correoLimpio = correo.trim();
      const respuesta = await fetch(
        `${LOGIN_API_URL}/auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: correoLimpio,
            password: contrasena,
          }),
        }
      );

      if (!respuesta.ok) {
        setMensaje("Correo electrónico o contraseña incorrectos, o error del servidor.");
        return;
      }

      const empleado: Empleado = await respuesta.json();
      const basicHeader = "Basic " + btoa(`${correoLimpio}:${contrasena}`);

      sessionStorage.setItem("auth_basic", basicHeader);
      sessionStorage.setItem("idEmpleado", String(empleado.id));
      if (empleado.admin) {
        sessionStorage.setItem("autorizacionAdmin", basicHeader);
      } else {
        sessionStorage.setItem("autorizacionUsuario", basicHeader);
      }
      sessionStorage.setItem(
        "usuario_actual",
        JSON.stringify({
          id: empleado.id,
          nombre: empleado.nombre,
          correo: correoLimpio,
          admin: empleado.admin,
        })
      );

      if (empleado.admin) {
        router.push("/admin");
      } else {
        router.push("/asistencia");
      }
    } catch {
      setMensaje(
        "No se pudo conectar con el microservicio de login."
      );
    } finally {
      setIngresando(false);
    }
  }

  return (
    <main className="container mt-5" style={{ maxWidth: "500px" }}>
      <h1 className="text-primary">Electro Mechanic</h1>
      <h2 className="mt-4">Iniciar sesión</h2>

      <form onSubmit={iniciarSesion} className="mt-4">
        <div className="mb-3">
          <label className="form-label">Correo electrónico</label>
          <input
            type="email"
            className="form-control"
            value={correo}
            onChange={(event) => setCorreo(event.target.value)}
            placeholder="usuario@electromechanic.cl"
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Contraseña</label>
          <input
            type="password"
            className="form-control"
            value={contrasena}
            onChange={(event) => setContrasena(event.target.value)}
            required
          />
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={ingresando}
        >
          {ingresando ? "Ingresando..." : "Iniciar sesión"}
        </button>
      </form>

      {mensaje && (
        <div className="alert alert-danger mt-3" role="alert">
          {mensaje}
        </div>
      )}
    </main>
  );
}