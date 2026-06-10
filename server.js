const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(__dirname));

const rutaCandidatos = path.join(__dirname, "data", "candidatos.json");
const rutaVotos = path.join(__dirname, "data", "votos.json");

function leerVotos() {
  try {
    if (!fs.existsSync(rutaVotos)) {
      guardarVotos([]);
      return [];
    }
    const data = fs.readFileSync(rutaVotos, "utf8");
    return JSON.parse(data);
  } catch (err) {
    console.error("Error leyendo votos.json:", err);
    try {
      guardarVotos([]);
    } catch (e) {
      console.error("No se pudo reescribir votos.json:", e);
    }
    return [];
  }
}

function guardarVotos(votos) {
  try {
    fs.writeFileSync(rutaVotos, JSON.stringify(votos, null, 2), "utf8");
  } catch (err) {
    console.error("Error guardando votos.json:", err);
  }
}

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

app.get("/api/votos", function (req, res) {
  const votos = leerVotos();
  res.json(votos);
});

app.post("/api/votos", function (req, res) {
  const identificacion = req.body.identificacion;
  const candidato = req.body.candidato;

  if (!identificacion || !candidato) {
    return res.status(400).json({
      mensaje: "Faltan datos: identificación o candidato"
    });
  }

  try {
    // Validar que el candidato existe
    const candidatos = leerCandidatos();
    const candidatoExiste = candidatos.find(function (c) {
      return c.nombre === candidato;
    });

    if (!candidatoExiste) {
      return res.status(400).json({
        mensaje: "El candidato seleccionado no existe"
      });
    }

    const votos = leerVotos();

    const yaVoto = votos.find(function (voto) {
      return voto.identificacion === identificacion;
    });

    if (yaVoto) {
      return res.status(400).json({
        mensaje: "Esta identificación ya registró un voto pedagógico"
      });
    }

    const nuevoVoto = {
      id: Date.now(),
      identificacion: identificacion,
      candidato: candidato,
      fecha: new Date().toISOString()
    };

    votos.push(nuevoVoto);
    guardarVotos(votos);

    res.status(201).json({
      mensaje: "Voto pedagógico guardado correctamente",
      voto: nuevoVoto
    });
  } catch (err) {
    console.error("Error al registrar voto:", err);
    res.status(500).json({
      mensaje: "Error del servidor al guardar el voto"
    });
  }
});

app.listen(PORT, function () {
  console.log("Servidor funcionando en http://localhost:" + PORT);
});