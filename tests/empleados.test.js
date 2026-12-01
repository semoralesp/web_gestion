import QUnit from "qunit";
import {
  obtenerEmpleados,
  obtenerEmpleado,
  registrarEmpleado,
  actualizarEmpleado,
  eliminarEmpleado,
} from "../datos/empleados.js";

QUnit.module("Pruebas de empleados", function (hooks) {

  const fetchOriginal = globalThis.fetch;
  hooks.beforeEach(function () {
    sessionStorage.setItem("auth_basic", "Basic cHJ1ZWJhOnBydWViYQ==");
  });
  hooks.afterEach(function () {
    globalThis.fetch = fetchOriginal;
    sessionStorage.removeItem("auth_basic");
  });

  QUnit.test("Obtener empleados correctamente", async function (assert) {
    const empleados = [
      {
        id: 1,
        rut: "123456785",
        nombre: "Jose",
        apellidos: "Gonzalez",
        telefono: "912345678",
        email: "jose@electromechanic.cl",
        admin: false,
      },
    ];
    globalThis.fetch = async function () {
      return {
        ok: true,
        json: async function () {
          return empleados;
        },
      };
    };
    const resultado = await obtenerEmpleados();
    assert.equal(resultado.length, 1);
    assert.equal(resultado[0].nombre, "Jose");
    assert.equal(resultado[0].apellido, "Gonzalez");
    assert.equal(resultado[0].correo, "jose@electromechanic.cl");
  });

  QUnit.test("Error al obtener empleados", async function (assert) {
    globalThis.fetch = async function () {
      return { ok: false };
    };
    await obtenerEmpleados()
      .then(function () {
        assert.ok(false, "Debió producir un error");
      })
      .catch(function (error) {
        assert.equal(
          error.message,
          "No se pudieron obtener los empleados."
        );
      });
  });

  QUnit.test("Obtener un empleado por ID", async function (assert) {
    globalThis.fetch = async function (url) {
      assert.equal(url, "http://localhost:8082/usuarios/1");
      return {
        ok: true,
        json: async function () {
          return { id: 1, nombre: "Jose" };
        },
      };
    };
    const resultado = await obtenerEmpleado("1");
    assert.strictEqual(resultado.id, "1");
    assert.equal(resultado.nombre, "Jose");
  });

  QUnit.test("Registrar empleado correctamente", async function (assert) {
    const empleado = {
      rut: "123456785",
      nombre: "Jose",
      apellido: "Gonzalez",
      telefono: "912345678",
      correo: "jose@electromechanic.cl",
    };

    globalThis.fetch = async function (url, opciones) {
      assert.equal(url, "http://localhost:8082/usuarios");
      assert.equal(opciones.method, "POST");
      const datos = JSON.parse(opciones.body);
      assert.equal(datos.apellidos, empleado.apellido);
      assert.equal(datos.email, empleado.correo);
      return {
        ok: true,
        json: async function () {
          return 1;
        },
      };
    };
    const resultado = await registrarEmpleado(empleado);
    assert.strictEqual(resultado, 1);
  });

  QUnit.test("Actualizar empleado correctamente", async function (assert) {
    const empleado = {
      rut: "123456785",
      nombre: "Jose",
      apellido: "Gonzalez",
      telefono: "912345678",
      correo: "jose@electromechanic.cl",
    };

    globalThis.fetch = async function (url, opciones) {
      assert.equal(url, "http://localhost:8082/usuarios/1");
      assert.equal(opciones.method, "PUT");
      const datos = JSON.parse(opciones.body);
      assert.equal(datos.apellidos, empleado.apellido);
      assert.equal(datos.email, empleado.correo);
      assert.strictEqual(datos.rut, undefined);
      return {
        ok: true,
        json: async function () {
          return {
            id: 1,
            rut: empleado.rut,
            nombre: empleado.nombre,
            apellidos: empleado.apellido,
            telefono: empleado.telefono,
            email: empleado.correo,
            admin: false,
          };
        },
      };
    };
    const resultado = await actualizarEmpleado("1", empleado);
    assert.strictEqual(resultado.id, "1");
    assert.equal(resultado.nombre, "Jose");
    assert.equal(resultado.apellido, "Gonzalez");
  });

  QUnit.test("Eliminar empleado correctamente", async function (assert) {
    globalThis.fetch = async function (url, opciones) {
      assert.equal(url, "http://localhost:8082/usuarios/1");
      assert.equal(opciones.method, "DELETE");

      return { ok: true };
    };
    const resultado = await eliminarEmpleado("1");
    assert.strictEqual(resultado, undefined);
  });
});