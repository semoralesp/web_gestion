import QUnit from "qunit";
import { registrarGastoAlmuerzo } from "../datos/gastos_almuerzo.js";

QUnit.module("Pruebas de Gasto Almuerzo", function (hooks) {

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

  QUnit.test("Registrar gasto correctamente", async function (assert) {
    const gasto = {
      fecha: "27/10/2026",
      nombre: "Pollo con arroz",
      monto: 5000,
      descripcion: "Almuerzo del dia",
    };
    globalThis.fetch = async function (url, opciones) {
      assert.equal(url, "http://localhost:8084/almuerzos");
      assert.equal(opciones.method, "POST");
      const datos = JSON.parse(opciones.body);
      assert.equal(datos.idEmpleado, 1);
      assert.equal(datos.nombreLocal, gasto.nombre);
      assert.equal(datos.costo, gasto.monto);
      return {
        ok: true,
        json: async function () {
          return {
            id: 1,
            idEmpleado: 1,
            nombreLocal: gasto.nombre,
            costo: gasto.monto,
            descripcion: gasto.descripcion,
            fecha: "2026-10-27",
          };
        },
      };
    };
    const resultado = await registrarGastoAlmuerzo(gasto);
    assert.strictEqual(resultado.id, 1);
    assert.equal(resultado.costo, 5000);
  });

  QUnit.test("Error al registrar gasto", async function (assert) {
    globalThis.fetch = async function () {
      return { ok: false };
    };
    await registrarGastoAlmuerzo({ monto: 5000 })
      .then(function () {
        assert.ok(false, "Debió producir un error");
      })
      .catch(function (error) {
        assert.equal(
          error.message,
          "No se pudo registrar el gasto."
        );
      });
  });
});