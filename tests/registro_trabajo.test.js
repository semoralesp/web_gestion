import QUnit from "qunit";
import { registrarTrabajoDatos } from "../datos/registro_trabajo.js";

QUnit.module("Pruebas de Registro de Trabajo", function (hooks) {

  const fetchOriginal = globalThis.fetch;

  hooks.beforeEach(function () {
    sessionStorage.setItem(
      "usuario_actual",
      JSON.stringify({ id: 1 })
    );
    sessionStorage.setItem("auth_basic", "Basic cHJ1ZWJhOnBydWViYQ==");
  });

  hooks.afterEach(function () {
    globalThis.fetch = fetchOriginal;
    sessionStorage.removeItem("usuario_actual");
    sessionStorage.removeItem("auth_basic");
  });

  QUnit.test("Registrar trabajo correctamente", async function (assert) {
    const trabajo = {
      fecha: "27/10/2026",
      nombre: "Reparacion de motor",
      descripcion: "Cambio de piezas",
      estado: "Completado",
    };
    globalThis.fetch = async function (url, opciones) {
      assert.equal(url, "http://localhost:8085/trabajos");
      assert.equal(opciones.method, "POST");
      const datos = JSON.parse(opciones.body);
      assert.equal(datos.idEmpleado, 1);
      assert.equal(datos.nombreTrabajo, trabajo.nombre);
      assert.equal(datos.estado, trabajo.estado);
      return {
        ok: true,
        json: async function () {
          return {
            id: 1,
            idEmpleado: 1,
            nombreTrabajo: trabajo.nombre,
            descripcion: trabajo.descripcion,
            estado: trabajo.estado,
            fecha: "2026-10-27",
          };
        },
      };
    };
    const resultado = await registrarTrabajoDatos(trabajo);
    assert.strictEqual(resultado.id, 1);
    assert.equal(resultado.estado, "Completado");
  });

  QUnit.test("Error al registrar trabajo", async function (assert) {
    globalThis.fetch = async function () {
      return { ok: false };
    };
    await registrarTrabajoDatos({ estado: "Pendiente" })
      .then(function () {
        assert.ok(false, "Debió producir un error");
      })
      .catch(function (error) {
        assert.equal(
          error.message,
          "No se pudo registrar el trabajo"
        );
      });
  });
});