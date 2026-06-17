// URL base de nuestra API (definida en el backend)
const API_URL = '/api/items'; 

// Elementos del DOM
const formulario = document.getElementById('formulario-gimnasio');
const idInput = document.getElementById('inscripcion-id');
const nombreInput = document.getElementById('nombre_cliente');
const planSelect = document.getElementById('plan_gimnasio');
const montoInput = document.getElementById('monto_pago');
const estadoSelect = document.getElementById('estado');
const btnRegistrar = document.getElementById('btn-registrar');
const contenedorTarjetas = document.getElementById('contenedor-tarjetas');

// Guardar el estado de todas las inscripciones cargadas
let todasLasInscripciones = [];

// 1. READ - Obtener y renderizar las inscripciones al cargar la página
async function cargarInscripciones() {
    try {
        const respuesta = await fetch(API_URL);
        todasLasInscripciones = await respuesta.json();
        
        // Limpiar contenedor antes de renderizar
        contenedorTarjetas.innerHTML = '';

        if (todasLasInscripciones.length === 0) {
            contenedorTarjetas.innerHTML = '<p>No hay atletas inscritos en este momento.</p>';
            return;
        }

        // Renderizar cada registro como una tarjeta
        todasLasInscripciones.forEach(atleta => {
            // Validación visual: Verde si está activo, rojo si está inactivo
            const claseEstado = atleta.estado === 'Activo' ? 'estado-activo' : 'estado-inactivo';

            const tarjeta = document.createElement('div');
            tarjeta.className = 'tarjeta-atleta';
            tarjeta.innerHTML = `
                <div class="tarjeta-info">
                    <h3>${atleta.nombre_cliente}</h3>
                    <p><strong>Plan:</strong> ${atleta.plan_gimnasio}</p>
                    <p><strong>Monto:</strong> $${atleta.monto_pago.toFixed(2)}</p>
                    <p><strong>Fecha:</strong> ${new Date(atleta.fecha_inscripcion).toLocaleDateString()}</p>
                    <span class="badge ${claseEstado}">${atleta.estado}</span>
                </div>
                <div class="tarjeta-acciones">
                    <button class="btn-editar" onclick="prepararEdicion(${atleta.id})">Editar</button>
                    <button class="btn-eliminar" onclick="eliminarInscripcion(${atleta.id})">Eliminar</button>
                </div>
            `;
            contenedorTarjetas.appendChild(tarjeta);
        });
    } catch (error) {
        console.error('Error al cargar datos:', error);
        alert('No se pudo conectar con el servidor.');
    }
}

// 2. CREATE & UPDATE - Manejar el envío del formulario
formulario.addEventListener('submit', async (e) => {
    e.preventDefault(); // Evita que la página se recargue

    // Recopilar los datos del formulario
    const datosFormulario = {
        nombre_cliente: nombreInput.value,
        plan_gimnasio: planSelect.value,
        monto_pago: parseFloat(montoInput.value),
        estado: estadoSelect.value
    };

    const id = idInput.value;
    let url = API_URL;
    let metodo = 'POST'; // Por defecto es Creación (Create)

    // Si el ID oculto tiene un valor, cambiamos a modo Edición (Update)
    if (id) {
        url = `${API_URL}/${id}`;
        metodo = 'PUT';
    }

    try {
        const respuesta = await fetch(url, {
            method: metodo,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(datosFormulario)
        });

        const resultado = await respuesta.json();

        if (respuesta.ok) {
            alert(resultado.mensaje);
            formulario.reset(); // Limpia los campos
            idInput.value = ''; // Resetea el ID oculto
            btnRegistrar.textContent = 'Registrar Entrada/Plan'; // Vuelve el botón a su estado inicial
            cargarInscripciones(); // Recarga la lista actualizada de inmediato
        } else {
            // Manejo de la validación del servidor: Si falta algún dato, el backend avisa aquí
            alert(`Error: ${resultado.error}`);
        }
    } catch (error) {
        console.error('Error al procesar la solicitud:', error);
        alert('Ocurrió un error en el servidor.');
    }
});

// 3. Auxiliar para UPDATE - Subir los datos de la tarjeta al formulario principal
window.prepararEdicion = function(id) {
    // Buscar los datos del atleta localmente usando su ID
    const atleta = todasLasInscripciones.find(item => item.id === id);
    if (!atleta) return;

    // Rellenar el formulario con la información existente
    idInput.value = atleta.id;
    nombreInput.value = atleta.nombre_cliente;
    planSelect.value = atleta.plan_gimnasio;
    montoInput.value = atleta.monto_pago;
    estadoSelect.value = atleta.estado;

    // Cambiar estéticamente el botón para avisar al usuario
    btnRegistrar.textContent = 'Actualizar Membresía';
    nombreInput.focus(); // Mueve el cursor automáticamente al nombre
};

// 4. DELETE - Eliminar un registro de forma permanente
window.eliminarInscripcion = async function(id) {
    if (!confirm('¿Estás seguro de que deseas eliminar esta inscripción de la base de datos?')) {
        return; // Cancela si el usuario hace clic en "No"
    }

    try {
        const respuesta = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });

        const resultado = await respuesta.json();

        if (respuesta.ok) {
            alert(resultado.mensaje);
            cargarInscripciones(); // Vuelve a listar todo sin el elemento borrado
        } else {
            alert(`Error: ${resultado.error}`);
        }
    } catch (error) {
        console.error('Error al eliminar:', error);
        alert('No se pudo completar la eliminación.');
    }
};

// Inicializar la app llamando los datos existentes al abrir la pestaña
document.addEventListener('DOMContentLoaded', cargarInscripciones);