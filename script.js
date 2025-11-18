const productos = [
  { nombre: "Café Con Leche", precio: 3.25, imagen: "https://i.imgur.com/6MWV0co.png" },
  { nombre: "Café Negro", precio: 3.00, imagen: "https://i.imgur.com/M9tpeWC.png" },
  { nombre: "Café Sin Lactosa", precio: 3.25, imagen: "https://i.imgur.com/gMfGyGf.png" },
  { nombre: "Chocolate Caliente", precio: 3.50, imagen: "https://i.imgur.com/aFTr65n.png" },
  { nombre: "Mocha", precio: 3.50, imagen: "https://i.imgur.com/GGVgr2l.png" },
  { nombre: "Chai Latte", precio: 3.50, imagen: "https://i.imgur.com/qtqgfwk.png" },
  { nombre: "Taro", precio: 4.00, imagen: "https://i.imgur.com/7IJj3H9.png" },
  { nombre: "Hielo", precio: 0.50, imagen: "https://i.imgur.com/EjPso2X.png" },
  { nombre: "Té", precio: 2.00, imagen: "https://via.placeholder.com/150?text=Te" },
  { nombre: "🧊 Iced Coffee (Starbucks Medium Roast) 12oz", precio: 4.00, imagen: "https://via.placeholder.com/150?text=Iced+Coffee" }
];

const productosContainer = document.getElementById("productos");
const resumenLista = document.getElementById("resumenLista");
const totalSpan = document.getElementById("total");
const modal = document.getElementById("metodoPagoModal");
const botonesPago = document.querySelectorAll(".metodoPago");
const inputAth = document.getElementById("nombreAthInput");
const confirmarAth = document.getElementById("confirmarAth");
const nombreAth = document.getElementById("nombreAth");

let historial = [];
let metodoPendiente = null;

// Crear tarjetas de productos
productos.forEach((producto) => {
  const div = document.createElement("div");
  div.className = "producto";
  div.innerHTML = `
    <h3>${producto.nombre}</h3>
    <img src="${producto.imagen}" alt="${producto.nombre}">
    <p>$${producto.precio.toFixed(2)}</p>
  `;
  div.onclick = () => {
    metodoPendiente = { ...producto };
    modal.style.display = "flex";
    inputAth.style.display = "none";
    nombreAth.value = "";
  };
  productosContainer.appendChild(div);
});

// Manejo de método de pago
botonesPago.forEach(btn => {
  btn.addEventListener("click", () => {
    const metodo = btn.dataset.metodo;
    if (metodoPendiente) {
      if (metodo === "ATH Móvil") {
        inputAth.style.display = "block";
      } else {
        historial.push({ ...metodoPendiente, metodo });
        actualizarResumen();
        metodoPendiente = null;
        modal.style.display = "none";
      }
    }
  });
});

// Confirmar nombre de ATH
confirmarAth.onclick = () => {
  const nombre = nombreAth.value.trim();
  if (!nombre) {
    alert("Por favor escribe un nombre.");
    return;
  }
  if (metodoPendiente) {
    historial.push({ ...metodoPendiente, metodo: "ATH Móvil", persona: nombre });
    actualizarResumen();
    metodoPendiente = null;
    modal.style.display = "none";
  }
};

// Actualizar resumen
function actualizarResumen() {
  resumenLista.innerHTML = "";
  let total = 0;
  historial.forEach((item, i) => {
    let texto = `${item.nombre} - $${item.precio.toFixed(2)} (${item.metodo}`;
    if (item.metodo === "ATH Móvil" && item.persona) texto += ` - ${item.persona}`;
    texto += `)`;

    const li = document.createElement("li");
    li.textContent = texto;
    li.title = "Click para eliminar esta línea";
    li.onclick = () => {
      historial.splice(i, 1);
      actualizarResumen();
    };
    resumenLista.appendChild(li);
    total += item.precio;
  });
  totalSpan.textContent = total.toFixed(2);
}

// Botón Procesar
document.getElementById("procesarBtn").onclick = () => {
  if (historial.length === 0) {
    alert("No hay nada para procesar.");
    return;
  }
  alert("Orden guardada. Puedes descargar el resumen cuando desees.");
};

// Botón Deshacer
document.getElementById("deshacerBtn").onclick = () => {
  if (historial.length > 0) {
    historial.pop();
    actualizarResumen();
  }
};

// Botón Resetear
document.getElementById("resetBtn").onclick = () => {
  if (confirm("¿Seguro que deseas borrar todo?")) {
    historial = [];
    actualizarResumen();
  }
};

// Botón Descargar PDF
document.getElementById("descargarBtn").onclick = async () => {
  if (historial.length === 0) return alert("No hay ventas para reportar.");
  const { jsPDF } = await import('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
  const doc = new jsPDF();
  let y = 20;
  let efectivo = 0, ath = 0;

  doc.setFontSize(16);
  doc.text(`Resumen de Ventas - ${new Date().toLocaleDateString()}`, 105, y, { align: "center" });
  y += 10;
  doc.setFontSize(12);

  historial.forEach(item => {
    let linea = `${item.nombre} - $${item.precio.toFixed(2)} - ${item.metodo}`;
    if (item.metodo === "ATH Móvil" && item.persona) {
      linea += ` (Pagó: ${item.persona})`;
      ath += item.precio;
    } else if (item.metodo === "Efectivo") {
      efectivo += item.precio;
    }
    doc.text(linea, 20, y);
    y += 8;
  });

  y += 10;
  doc.setFontSize(13);
  doc.text(`Total Efectivo: $${efectivo.toFixed(2)}`, 20, y);
  y += 8;
  doc.text(`Total ATH Móvil: $${ath.toFixed(2)}`, 20, y);
  y += 8;
  doc.text(`Total General: $${(efectivo + ath).toFixed(2)}`, 20, y);

  const fecha = new Date().toISOString().split("T")[0];
  doc.save(`ventas_${fecha}.pdf`);
};

// Cerrar modal al tocar fuera
window.onclick = e => {
  if (e.target === modal) {
    modal.style.display = "none";
    metodoPendiente = null;
  }
};

// Registrar Service Worker para PWA
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./service-worker.js')
      .catch(err => console.log('SW registration failed:', err));
  });
}
