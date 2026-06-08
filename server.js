const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(__dirname));

const rutaCandidatos = path.join(__dirname, "data", "candidatos.json");

function leerCandidatos() {
  try {
    if (!fs.existsSync(rutaCandidatos)) {
      guardarCandidatos([]);
      return [];
    }

    const data = fs.readFileSync(rutaCandidatos, "utf8");
    return JSON.parse(data);
  } catch (err) {
    console.error("Error leyendo candidatos.json:", err);
    // Re-inicializar archivo si está corrupto
    try {
      guardarCandidatos([]);
    } catch (e) {
      console.error("No se pudo reescribir candidatos.json:", e);
    }
    return [];
  }
}

function guardarCandidatos(candidatos) {
  fs.writeFileSync(rutaCandidatos, JSON.stringify(candidatos, null, 2), "utf8");
}

app.get("/api/candidatos", function (req, res) {
  const candidatos = leerCandidatos();
  res.json(candidatos);
});

app.post("/api/candidatos", function (req, res) {
  const nuevoCandidato = {
    id: Date.now(),
    nombre: req.body.nombre,
    rol: req.body.rol,
    propuesta: req.body.propuesta,
    estado: "Perfil de práctica académica"
  };

  if (!nuevoCandidato.nombre || !nuevoCandidato.rol || !nuevoCandidato.propuesta) {
    return res.status(400).json({
      mensaje: "Faltan datos obligatorios"
    });
  }

  const candidatos = leerCandidatos();
  candidatos.push(nuevoCandidato);
  guardarCandidatos(candidatos);

  res.status(201).json({
    mensaje: "Perfil guardado correctamente",
    candidato: nuevoCandidato
  });
});

app.listen(PORT, function () {
  console.log("Servidor funcionando en http://localhost:" + PORT);
});