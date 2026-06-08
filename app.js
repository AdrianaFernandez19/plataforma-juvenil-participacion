const botonesPerfil = document.querySelectorAll(".btnPerfil");
const detallePerfil = document.getElementById("detallePerfil");
 
botonesPerfil.forEach(function (boton) {
  boton.addEventListener("click", function () {
    const perfil = boton.getAttribute("data-perfil");
 
    detallePerfil.innerHTML = `
      <h3>Información del perfil</h3>
      <p><strong>Perfil seleccionado:</strong> ${perfil}</p>
      <p>
        Este perfil es ficticio y se utiliza únicamente como parte de una práctica académica
        para aprender a construir interfaces de participación ciudadana.
      </p>
      <p>
        No corresponde a una candidatura real, no permite votar y no debe usar datos personales reales.
      </p>
    `;
  });
});
 
const btnGuardarCandidato = document.getElementById("btnGuardarCandidato");
const mensajeGuardado = document.getElementById("mensajeGuardado");
const contenedorCandidatosGuardados = document.getElementById("contenedorCandidatosGuardados");
 
async function cargarCandidatosGuardados() {
  try {
    const respuesta = await fetch("/api/candidatos");
    if (!respuesta.ok) throw new Error("Error del servidor");
    const candidatos = await respuesta.json();
 
    contenedorCandidatosGuardados.innerHTML = "";
 
    candidatos.forEach(function (candidato) {
      const tarjeta = document.createElement("div");
      tarjeta.classList.add("tarjeta-guardada");
 
      tarjeta.innerHTML = `
        <h3>${candidato.nombre}</h3>
        <p><strong>Rol:</strong> ${candidato.rol}</p>
        <p><strong>Propuesta:</strong> ${candidato.propuesta}</p>
        <p><strong>Estado:</strong> ${candidato.estado}</p>
      `;
 
      contenedorCandidatosGuardados.appendChild(tarjeta);
    });
  } catch (err) {
    contenedorCandidatosGuardados.innerHTML = "<p>No se pudieron cargar los perfiles.</p>";
  }
}
 
btnGuardarCandidato.addEventListener("click", async function () {
  const nombre = document.getElementById("nombreCandidato").value.trim();
  const rol = document.getElementById("rolCandidato").value.trim();
  const propuesta = document.getElementById("propuestaCandidato").value.trim();
 
  if (!nombre || !rol || !propuesta) {
    mensajeGuardado.textContent = "Completa nombre, rol y propuesta.";
    return;
  }
 
  const nuevoPerfil = {
    nombre: nombre,
    rol: rol,
    propuesta: propuesta
  };
 
  try {
    const respuesta = await fetch("/api/candidatos", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(nuevoPerfil)
    });
 
    if (!respuesta.ok) throw new Error("Error del servidor");
    const resultado = await respuesta.json();
    mensajeGuardado.textContent = resultado.mensaje;
 
    document.getElementById("nombreCandidato").value = "";
    document.getElementById("rolCandidato").value = "";
    document.getElementById("propuestaCandidato").value = "";
 
    cargarCandidatosGuardados();
  } catch (err) {
    mensajeGuardado.textContent = "Error al guardar. Intenta de nuevo.";
  }
});
 
cargarCandidatosGuardados();