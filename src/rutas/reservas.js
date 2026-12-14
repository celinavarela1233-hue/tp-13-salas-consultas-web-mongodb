const express = require("express");
const { validarReserva } = require("../middleware/reservas");
const mongoose = require("mongoose");

function crearRouterReservasHtml(controlador) {
  const router = express.Router();

  router.get("/", (req, res) => res.render("inicio", { titulo: "Inicio" }));

  router.get("/estado", async (req, res) => {
    try {
      await mongoose.connection.db.admin().ping();
      res.json({ estado: "ok", baseDatos: "conectada" });
    } catch {
      res.status(503).json({ estado: "error", baseDatos: "desconectada" });
    }
  });

  router.get("/reservas", controlador.listarHtml);
  router.get("/reservas/nueva", controlador.formularioNueva);
  router.get("/reservas/:id/editar", controlador.mostrarEdicion);
  router.post("/reservas/:id/editar", controlador.guardarEdicion);
  router.post("/reservas", validarReserva, controlador.crearHtml);
  router.get("/reservas/:id", controlador.verDetalleHtml);
  router.get("/reservas/:id/estado", controlador.mostrarCambioParcial);
  router.post("/reservas/:id/estado", controlador.guardarCambioParcial);
  router.get("/reservas/:id/eliminar", controlador.mostrarEliminacion);
  router.post("/reservas/:id/eliminar", controlador.eliminarWeb);

  return router;
}

module.exports = crearRouterReservasHtml;
