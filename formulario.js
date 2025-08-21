const resultadoEl = document.getElementById('resultado');

function registrarLog(msg, data) {
    if (data !== undefined) console.log(msg, data);
    else console.log(msg);
}

function recolectarCuenta() {
    const campos = [
        { key: 'nombre', label: 'Nombre:' },
        { key: 'correo', label: 'Correo:' },
        { key: 'clave', label: 'Contraseña:' },
        { key: 'documento', label: 'Documento:' },
        { key: 'direccion', label: 'Dirección de entrega:' }
    ];
    const datos = {};
    for (let i = 0; i < campos.length; i++) {
        const resp = prompt(campos[i].label);
        if (resp === null) { alert('Registro cancelado'); registrarLog('Registro cancelado', campos[i].key); return null; }
        datos[campos[i].key] = resp.trim();
    }
    return datos;
}

let cuenta = null;
let estaConectado = false;
let bloqueado = false;

function mostrarCuenta(cuenta) {
    if (!resultadoEl) return;
    const body = resultadoEl.querySelector('.resultado-body');
    if (!body) return;
    body.innerHTML = '';
    const cont = document.createElement('div');
    cont.className = 'resultado-fields';
    const keys = ['nombre', 'correo', 'documento', 'direccion'];
    keys.forEach(k => {
        const d = document.createElement('div');
        d.innerHTML = `<strong>${k[0].toUpperCase() + k.slice(1)}:</strong> ${cuenta[k]}`;
        cont.appendChild(d);
    });
    body.appendChild(cont);
    if (estaConectado) {
        const btn = document.createElement('button');
        btn.textContent = 'Cerrar sesión';
        btn.style.marginTop = '10px';
        btn.addEventListener('click', cerrarSesion);
        body.appendChild(btn);
    }
    registrarLog('Cuenta creada', cuenta);
}
function cerrarSesion() {
    estaConectado = false;
    cuenta = null;
    bloqueado = false;
    alert('Sesión cerrada.');
    actualizarEncabezadoUsuario();
    const body = resultadoEl && resultadoEl.querySelector('.resultado-body');
    if (body) {
        body.innerHTML = '<div class="resultado-placeholder">Sesión cerrada. Puede registrarse o iniciar sesión.</div>';
    }
    inicio();
}
function registrarCuenta() {
    const datos = recolectarCuenta();
    if (!datos) return false;
    const ok = confirm(`Confirme los datos:\nNombre: ${datos.nombre}\nCorreo: ${datos.correo}`);
    if (!ok) { alert('Registro cancelado.'); return false; }
    cuenta = datos;
    estaConectado = false;
    bloqueado = false;
    alert('Registro exitoso. Ahora se le pedirá que inicie sesión.');
    const ingreso = intentarLogin();
    if (ingreso) {
        alert('Ha iniciado sesión correctamente tras el registro.');
        mostrarCuenta(cuenta);
        actualizarEncabezadoUsuario();
        return true;
    } else {
        if (bloqueado) {
            alert('Usuario bloqueado por demasiados intentos tras el registro.');
            const body = resultadoEl && resultadoEl.querySelector('.resultado-body');
            if (body) body.textContent = 'Usuario bloqueado.';
        } else {
            alert('No se pudo iniciar sesión tras el registro.');
        }
        actualizarEncabezadoUsuario();
        return false;
    }
}

function intentarLogin() {
    if (!cuenta) { alert('No hay cuenta registrada. Por favor, regístrese primero.'); return false; }
    if (bloqueado) { alert('Usuario bloqueado.'); return false; }
    let intentos = 0;
    while (intentos < 3) {
        const correo = prompt('Correo:');
        if (correo === null) { alert('Inicio de sesión cancelado.'); return false; }
        const clave = prompt('Contraseña:');
        if (clave === null) { alert('Inicio de sesión cancelado.'); return false; }
        intentos++;
        if (correo === cuenta.correo && clave === cuenta.clave) {
            estaConectado = true;
            alert('Ingreso exitoso.');
            registrarLog('Ingreso exitoso', { correo });
            actualizarEncabezadoUsuario();
            return true;
        } else {
            registrarLog('Ingreso fallido', { correo, intentos });
            if (intentos >= 3) { bloqueado = true; alert('Usuario bloqueado por demasiados intentos.'); resultadoEl.querySelector('.resultado-body').textContent = 'Usuario bloqueado.'; return false; }
            alert(`Credenciales incorrectas. Le quedan ${3 - intentos} intentos.`);
        }
    }
    return false;
}

function actualizarEncabezadoUsuario() {
    const sub = resultadoEl.querySelector('.resultado-sub');
    if (!sub) return;
    if (estaConectado && cuenta) sub.textContent = `Conectado: ${cuenta.nombre}`;
    else sub.textContent = 'Cuenta y registro';
}

function inicio() {
    const accion = prompt('Acción: registro / login / visitar');
    if (!accion) return;
    const a = accion.toLowerCase().trim();
    if (a === 'registro' || a === 'r') {
        registrarCuenta();
    } else if (a === 'login' || a === 'l') {
        intentarLogin();
    } else if (a === 'visitar' || a === 'v') {
        alert('Navegando como invitado. Para comprar, registre o inicie sesión.');
    } else {

        registrarCuenta();
    }
}

inicio();

const libros = [
    { id: 1, titulo: 'Cien Años De Soledad', precio: 25000, imagen: 'https://images.cdn3.buscalibre.com/fit-in/360x360/61/8d/618d227e8967274cd9589a549adff52d.jpg' },
    { id: 2, titulo: '1985', precio: 30000, imagen: 'https://images.cdn3.buscalibre.com/fit-in/360x360/bc/e8/bce8568474fc3a30b7499bc2df6f4464.jpg' },
    { id: 3, titulo: 'Dracula', precio: 40000, imagen: 'https://www.tornamesa.co/imagenes/9788415/978841561883.GIF' }
];
let carrito = [];

function renderizarLibros() {
    const lista = document.getElementById('lista-libros');
    if (!lista) return;
    lista.innerHTML = '';
    libros.forEach(lib => {
        const li = document.createElement('li');
        li.style.padding = '10px';
        li.style.border = '1px solid rgba(255,255,255,0.03)';
        li.style.borderRadius = '8px';
    const imgHtml = lib.imagen ? `<img src="${lib.imagen}" alt="${lib.titulo} portada" style="width:100%;height:160px;object-fit:contain;border-radius:6px;margin-bottom:8px;background:#fff;padding:6px">` : '';
    li.innerHTML = `${imgHtml}<div style="font-weight:700">${lib.titulo}</div><div style="color:var(--muted)">Precio: $${lib.precio.toFixed(2)} pesos</div><button data-id="${lib.id}" style="margin-top:8px;">Comprar</button>`;
        lista.appendChild(li);
        const btn = li.querySelector('button');
        btn.addEventListener('click', () => agregarAlCarrito(lib.id));
    });
}

function agregarAlCarrito(id) {
    const lib = libros.find(l => l.id === id);
    if (!lib) return;
    carrito.push(lib);
    alert(`${lib.titulo} añadido al carrito. Precio: $${lib.precio.toFixed(2)} pesos.`);
    registrarLog('Añadido al carrito:', lib);
    renderizarCarrito();
}

function renderizarCarrito() {
    const cont = document.getElementById('carrito');
    const lista = document.getElementById('items-carrito');
    const totalEl = document.getElementById('carrito-total');
    if (!lista || !cont) return;
    if (carrito.length === 0) { cont.style.display = 'none'; return; }
    cont.style.display = 'block';
    lista.innerHTML = '';
    let total = 0;
    carrito.forEach((item, idx) => {
        const li = document.createElement('li');
        li.style.padding = '6px 0';
        li.innerHTML = `${item.titulo} - $${item.precio.toFixed(2)} <button data-idx="${idx}">Quitar</button>`;
        lista.appendChild(li);
        total += item.precio;
        li.querySelector('button').addEventListener('click', (e) => {
            carrito.splice(idx, 1);
            renderizarCarrito();
        });
    });
    totalEl.textContent = `Total: $${total.toFixed(2)} pesos`;
}

document.getElementById('vaciar-carrito').addEventListener('click', function () {
    carrito = [];
    renderizarCarrito();
    alert('Carrito vaciado.');
});

renderizarLibros();