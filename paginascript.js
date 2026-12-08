document.addEventListener("DOMContentLoaded", () => {

    const botones = document.querySelectorAll("button, input[type='submit']");

    botones.forEach((boton) => {
        boton.addEventListener("mouseover", (event) => {
            if (!event.target.classList.contains("disabled")) {
                event.target.classList.add("hover");
            }
        });

        boton.addEventListener("mouseout", (event) => {
            event.target.classList.remove("hover");
        });
    });

    const preciosBase = {
        "Stickers Personalizados": 80,
        "Playeras Estampadas": 220,
        "Sudaderas": 380,
        "Tote Bags": 150,
        "Fundas para Celular": 180
    };

    const mapaProductos = {
        "Stickers Personalizados": "stickers",
        "Playeras Estampadas": "playera",
        "Sudaderas": "sudadera",
        "Tote Bags": "tote_bag",
        "Fundas para Celular": "funda"
    };

    let carrito = [];
    try {
        const guardado = localStorage.getItem("carritoDiseñoChavez");
        if (guardado) carrito = JSON.parse(guardado);
    } catch {
        carrito = [];
    }

    function guardarCarrito() {
        localStorage.setItem("carritoDiseñoChavez", JSON.stringify(carrito));
    }

    function obtenerPrecioProducto(tarjeta, nombre) {
        if (preciosBase[nombre]) return preciosBase[nombre];
        const texto = tarjeta?.textContent || "";
        const match = texto.match(/\$\s*(\d+)/);
        return match ? Number(match[1]) : 100;
    }

    const headerAcciones = document.querySelector("header#inicio .header-actions");
    const btnAbrirCarrito = document.createElement("button");
    btnAbrirCarrito.type = "button";
    btnAbrirCarrito.id = "btnAbrirCarrito";

    if (headerAcciones) {
        headerAcciones.appendChild(btnAbrirCarrito);
    }

    const carritoModal = document.createElement("div");
    carritoModal.id = "carritoModal";
    carritoModal.style.cssText = `
        display: none;
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.65);
        z-index: 9998;
        align-items: center;
        justify-content: center;
        padding: 2rem;
    `;

    carritoModal.innerHTML = `
        <div style="
            background: linear-gradient(180deg, #FFFFFF 0%, #FFF1F2 100%);
            color: #1A1A1A;
            width: 100%;
            max-width: 56rem;
            max-height: 85vh;
            overflow-y: auto;
            padding: 3rem;
            border-radius: 1.4rem;
            border-top: 6px solid #D92534;
            box-shadow: 0 15px 35px rgba(0,0,0,0.35);
            position: relative;
        ">
            <button type="button" id="cerrarCarrito" aria-label="Cerrar carrito" style="
                position: absolute;
                top: 1.2rem;
                right: 1.2rem;
                padding: 0.5rem 1rem;
                font-size: 1.4rem;
            ">✕</button>

            <h2 style="margin-top: 0; margin-bottom: 1.5rem;">Tu Carrito</h2>
            <div id="itemsCarrito"></div>
            <div id="resumenCarrito" style="margin-top: 2rem; border-top: 2px solid #FECDD3; padding-top: 1.5rem;"></div>
        </div>
    `;
    document.body.appendChild(carritoModal);

    const cerrarCarritoBtn = document.getElementById("cerrarCarrito");
    const itemsCarritoDiv = document.getElementById("itemsCarrito");
    const resumenCarritoDiv = document.getElementById("resumenCarrito");
    const selectProducto = document.getElementById("producto");

    function renderizarCarrito() {
        guardarCarrito();
        const totalCantidad = carrito.reduce((acc, item) => acc + item.cantidad, 0);
        const totalPrecio = carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0);

        btnAbrirCarrito.textContent = `Carrito (${totalCantidad})`;

        if (carrito.length === 0) {
            itemsCarritoDiv.innerHTML = `<p style="text-align:center;">Tu carrito está vacío. Agrega algún producto del catálogo.</p>`;
            resumenCarritoDiv.innerHTML = "";
            return;
        }

        itemsCarritoDiv.innerHTML = carrito
            .map(
                (item, index) => `
                <div style="
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 1.2rem;
                    padding: 1.2rem;
                    margin-bottom: 1rem;
                    background: #FFFFFF;
                    border-radius: 1rem;
                    border: 1px solid #FECDD3;
                    box-shadow: 0 3px 10px rgba(0,0,0,0.04);
                ">
                    <div style="display: flex; align-items: center; gap: 1.2rem;">
                        ${
                            item.imagen
                                ? `<img src="${item.imagen}" alt="${item.nombre}" style="
                                    width: 6rem;
                                    height: 6rem;
                                    object-fit: cover;
                                    border-radius: 0.8rem;
                                    border: 1px solid #E5E7EB;
                                    flex-shrink: 0;
                                ">`
                                : ""
                        }
                        <div>
                            <strong>${item.nombre}</strong><br>
                            <small>$${item.precio} c/u — Subtotal: <strong style="color:#D92534;">$${item.precio * item.cantidad}</strong></small>
                        </div>
                    </div>

                    <div style="display: flex; align-items: center; gap: 0.5rem;">
                        <button type="button" class="btn-restar" data-index="${index}" style="padding: 0.4rem 0.9rem;">-</button>
                        <span><strong>${item.cantidad}</strong></span>
                        <button type="button" class="btn-sumar" data-index="${index}" style="padding: 0.4rem 0.9rem;">+</button>
                        <button type="button" class="btn-eliminar" data-index="${index}" style="padding: 0.4rem 0.9rem;">🗑</button>
                    </div>
                </div>
            `
            )
            .join("");

        resumenCarritoDiv.innerHTML = `
            <p style="font-size: 1.9rem; text-align: right; margin-top: 0;">
                Total estimado: <strong style="color: #D92534;">$${totalPrecio}</strong>
            </p>
            <div style="display: flex; gap: 1rem; flex-wrap: wrap; justify-content: flex-end;">
                <button type="button" id="btnVaciarCarrito" style="background: #6B7280; box-shadow: none;">Vaciar</button>
                <button type="button" id="btnCotizarCarrito">Enviar a Cotización</button>
            </div>
        `;

        itemsCarritoDiv.querySelectorAll(".btn-sumar").forEach((btn) => {
            btn.addEventListener("click", () => {
                const idx = Number(btn.dataset.index);
                carrito[idx].cantidad += 1;
                renderizarCarrito();
            });
        });

        itemsCarritoDiv.querySelectorAll(".btn-restar").forEach((btn) => {
            btn.addEventListener("click", () => {
                const idx = Number(btn.dataset.index);
                if (carrito[idx].cantidad > 1) {
                    carrito[idx].cantidad -= 1;
                } else {
                    carrito.splice(idx, 1);
                }
                renderizarCarrito();
            });
        });

        itemsCarritoDiv.querySelectorAll(".btn-eliminar").forEach((btn) => {
            btn.addEventListener("click", () => {
                const idx = Number(btn.dataset.index);
                carrito.splice(idx, 1);
                renderizarCarrito();
            });
        });

        document.getElementById("btnVaciarCarrito")?.addEventListener("click", () => {
            carrito = [];
            renderizarCarrito();
        });

        // SOLO aquí se manda al formulario de cotización cuando el usuario pide cotización
        document.getElementById("btnCotizarCarrito")?.addEventListener("click", () => {
            const resumenTexto = carrito
                .map((item) => `${item.cantidad}x ${item.nombre} ($${item.precio * item.cantidad})`)
                .join(", ");

            const textareaMsg = document.getElementById("mensaje");
            if (textareaMsg) {
                textareaMsg.value = `Pedido desde carrito: ${resumenTexto}. Total: $${totalPrecio}`;
                textareaMsg.dispatchEvent(new Event("input"));
            }

            if (selectProducto && carrito.length === 1 && mapaProductos[carrito[0].nombre]) {
                selectProducto.value = mapaProductos[carrito[0].nombre];
                selectProducto.dispatchEvent(new Event("change"));
            }

            carritoModal.style.display = "none";
            document.getElementById("cotización")?.scrollIntoView({ behavior: "smooth" });
        });
    }

    function agregarAlCarrito(nombre, precio, imagen) {
        const existente = carrito.find((item) => item.nombre === nombre);
        if (existente) {
            existente.cantidad += 1;
            if (!existente.imagen && imagen) existente.imagen = imagen;
        } else {
            carrito.push({ nombre, precio, imagen, cantidad: 1 });
        }
        renderizarCarrito();
    }

    const botonesOrdenar = document.querySelectorAll("#productos a[href='#cotización'] button");

    botonesOrdenar.forEach((btn) => {
        const tarjeta = btn.closest("td");
        const titulo = tarjeta?.querySelector("h3")?.textContent.trim();
        const imagenSrc = tarjeta?.querySelector("img")?.getAttribute("src") || "";

        if (titulo && mapaProductos[titulo]) {
            const precio = obtenerPrecioProducto(tarjeta, titulo);

            const btnAgregar = document.createElement("button");
            btnAgregar.type = "button";
            btnAgregar.className = "btn-agregar-carrito enabled";
            btnAgregar.textContent = `Agregar al Carrito ($${precio})`;
            btnAgregar.addEventListener("mouseover", (e) => e.target.classList.add("hover"));
            btnAgregar.addEventListener("mouseout", (e) => e.target.classList.remove("hover"));

            btnAgregar.addEventListener("click", (e) => {
                e.preventDefault();
                e.stopPropagation();
                agregarAlCarrito(titulo, precio, imagenSrc);

                btnAgregar.classList.replace("enabled", "disabled");
                const textoOriginal = btnAgregar.textContent;
                btnAgregar.textContent = "Agregado ✓";

                setTimeout(() => {
                    btnAgregar.textContent = textoOriginal;
                    btnAgregar.classList.replace("disabled", "enabled");
                }, 900);
            });

            btn.insertAdjacentElement("afterend", btnAgregar);
        }

        btn.addEventListener("click", () => {
            if (selectProducto && mapaProductos[titulo]) {
                selectProducto.value = mapaProductos[titulo];
                selectProducto.dispatchEvent(new Event("change"));
            }
        });
    });

    btnAbrirCarrito.addEventListener("click", () => {
        renderizarCarrito();
        carritoModal.style.display = "flex";
    });

    cerrarCarritoBtn?.addEventListener("click", () => {
        carritoModal.style.display = "none";
    });

    carritoModal.addEventListener("click", (e) => {
        if (e.target === carritoModal) carritoModal.style.display = "none";
    });

    renderizarCarrito();


    const galeriaModal = document.createElement("div");
    galeriaModal.id = "galeriaModal";
    galeriaModal.style.cssText = `
        display: none;
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.82);
        z-index: 9999;
        align-items: center;
        justify-content: center;
        padding: 2rem;
    `;

    galeriaModal.innerHTML = `
        <div style="
            background: #FFFFFF;
            color: #1A1A1A;
            max-width: 72rem;
            width: 100%;
            padding: 2.5rem;
            border-radius: 1.4rem;
            border-top: 6px solid #D92534;
            box-shadow: 0 20px 45px rgba(0, 0, 0, 0.45);
            position: relative;
            text-align: center;
        ">
            <button type="button" id="cerrarGaleria" aria-label="Cerrar imagen" style="
                position: absolute;
                top: 1.2rem;
                right: 1.2rem;
                padding: 0.5rem 1rem;
                font-size: 1.4rem;
            ">✕</button>

            <img id="galeriaImagenGrande" src="" alt="" style="
                max-width: 100%;
                max-height: 70vh;
                object-fit: contain;
                border-radius: 1rem;
                display: block;
                margin: 0 auto 1.5rem;
            ">
            <p id="galeriaTituloGrande" style="
                margin: 0;
                font-family: 'Montserrat', sans-serif;
                font-weight: 700;
                font-size: 1.8rem;
                color: #1A1A1A;
            "></p>
        </div>
    `;
    document.body.appendChild(galeriaModal);

    const cerrarGaleriaBtn = document.getElementById("cerrarGaleria");
    const galeriaImagenGrande = document.getElementById("galeriaImagenGrande");
    const galeriaTituloGrande = document.getElementById("galeriaTituloGrande");

    function cerrarGaleriaModal() {
        galeriaModal.style.display = "none";
        galeriaImagenGrande.src = "";
    }

    document.querySelectorAll("#galeria img").forEach((img) => {
        img.style.cursor = "zoom-in";
        img.addEventListener("click", () => {
            const celda = img.closest("td");
            const caption = celda?.querySelector("small")?.textContent.trim() || img.alt || "Diseño Chavez";
            galeriaImagenGrande.src = img.getAttribute("src");
            galeriaImagenGrande.alt = caption;
            galeriaTituloGrande.textContent = caption;
            galeriaModal.style.display = "flex";
        });
    });

    cerrarGaleriaBtn?.addEventListener("click", cerrarGaleriaModal);
    galeriaModal.addEventListener("click", (e) => {
        if (e.target === galeriaModal) cerrarGaleriaModal();
    });


    const contenedorOtro = document.createElement("div");
    contenedorOtro.id = "contenedor-otro-producto";
    contenedorOtro.className = "campo-oculto";
    contenedorOtro.innerHTML = `
        <label for="otroProducto">¿Qué otro producto deseas cotizar?</label>
        <input type="text" id="otroProducto" placeholder="Ej. Tazas, termos, gorras...">
        <br><br>
    `;

    if (selectProducto && selectProducto.parentElement) {
        selectProducto.parentElement.insertAdjacentElement("afterend", contenedorOtro);

        const toggleOtroProducto = () => {
            if (selectProducto.value === "otro") {
                contenedorOtro.style.maxHeight = contenedorOtro.scrollHeight + "px";
            } else {
                contenedorOtro.style.maxHeight = "0px";
                const inputOtro = document.getElementById("otroProducto");
                if (inputOtro) {
                    inputOtro.value = "";
                    limpiarError(inputOtro);
                }
            }
        };

        selectProducto.addEventListener("change", toggleOtroProducto);
        toggleOtroProducto();
    }

    const textareaMensaje = document.getElementById("mensaje");
    const maxCaracteres = 300;

    if (textareaMensaje) {
        const contador = document.createElement("small");
        contador.id = "contador";
        contador.textContent = `0 / ${maxCaracteres} caracteres`;
        textareaMensaje.insertAdjacentElement("afterend", contador);

        textareaMensaje.addEventListener("input", () => {
            if (textareaMensaje.value.length > maxCaracteres) {
                textareaMensaje.value = textareaMensaje.value.slice(0, maxCaracteres);
            }
            contador.textContent = `${textareaMensaje.value.length} / ${maxCaracteres} caracteres`;
        });
    }

    const seccionCotizacion = document.getElementById("cotización");
    const inputNombre = document.getElementById("nombre");
    const inputApellidos = document.getElementById("apellidos");
    const inputCorreo = document.getElementById("correo");
    const checkCondiciones = document.getElementById("condiciones");
    const checkNovedades = document.getElementById("novedades");
    const btnEnviarCotizacion = seccionCotizacion?.querySelector("input[type='submit']");

    const divResultado = document.createElement("div");
    divResultado.id = "resultado";

    if (seccionCotizacion) {
        seccionCotizacion.appendChild(divResultado);
    }

    function mostrarError(elemento, mensaje) {
        if (!elemento) return;
        elemento.classList.add("error");
        let msg = elemento.parentElement.querySelector(".msg-error");
        if (!msg) {
            msg = document.createElement("span");
            msg.className = "msg-error";
            elemento.insertAdjacentElement("afterend", msg);
        }
        msg.textContent = mensaje;
    }

    function limpiarError(elemento) {
        if (!elemento) return;
        elemento.classList.remove("error");
        const msg = elemento.parentElement?.querySelector(".msg-error");
        if (msg) msg.remove();
    }

    [inputNombre, inputApellidos, inputCorreo, textareaMensaje].forEach((campo) => {
        campo?.addEventListener("input", () => limpiarError(campo));
    });

    if (btnEnviarCotizacion) {
        btnEnviarCotizacion.classList.add("enabled");

        btnEnviarCotizacion.addEventListener("click", (event) => {
            event.preventDefault();
            let valido = true;

            [inputNombre, inputApellidos, inputCorreo, textareaMensaje].forEach(limpiarError);

            if (!inputNombre || inputNombre.value.trim().length < 2) {
                mostrarError(inputNombre, "Ingresa tu nombre.");
                valido = false;
            }

            if (!inputApellidos || inputApellidos.value.trim().length < 2) {
                mostrarError(inputApellidos, "Ingresa tus apellidos.");
                valido = false;
            }

            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!inputCorreo || !emailRegex.test(inputCorreo.value.trim())) {
                mostrarError(inputCorreo, "Ingresa un correo electrónico válido.");
                valido = false;
            }

            if (selectProducto && selectProducto.value === "otro") {
                const inputOtro = document.getElementById("otroProducto");
                if (!inputOtro || inputOtro.value.trim() === "") {
                    mostrarError(inputOtro, "Especifica qué producto deseas.");
                    valido = false;
                }
            }

            if (!textareaMensaje || textareaMensaje.value.trim().length < 10) {
                mostrarError(textareaMensaje, "Describe tu idea (mínimo 10 caracteres).");
                valido = false;
            }

            if (checkCondiciones && !checkCondiciones.checked) {
                divResultado.innerHTML = `
                    <p class="msg-error">Debes aceptar las condiciones sobre protección de datos para continuar.</p>
                `;
                valido = false;
            }

            if (!valido) return;

            const productoTexto =
                selectProducto.value === "otro"
                    ? `Otro (${document.getElementById("otroProducto").value.trim()})`
                    : selectProducto.options[selectProducto.selectedIndex].text;

            divResultado.innerHTML = `
                <div class="exito">
                    <strong>¡Cotización enviada con éxito!</strong><br>
                    Gracias <strong>${inputNombre.value.trim()} ${inputApellidos.value.trim()}</strong>. Recibimos tu solicitud para <strong>${productoTexto}</strong> y te responderemos a <strong>${inputCorreo.value.trim()}</strong>.<br>
                    <small>Novedades: ${checkNovedades?.checked ? "Sí" : "No"}</small>
                </div>
            `;

            btnEnviarCotizacion.classList.replace("enabled", "disabled");
            btnEnviarCotizacion.disabled = true;
            btnEnviarCotizacion.value = "Enviado ✓";

            setTimeout(() => {
                btnEnviarCotizacion.disabled = false;
                btnEnviarCotizacion.value = "Enviar Consulta";
                btnEnviarCotizacion.classList.replace("disabled", "enabled");
            }, 4000);
        });
    }

    const btnAbrirLogin = document.createElement("button");
    btnAbrirLogin.type = "button";
    btnAbrirLogin.id = "btnAbrirLogin";
    btnAbrirLogin.textContent = "Iniciar Sesión";

    const badgeUsuario = document.createElement("div");
    badgeUsuario.id = "estadoUsuario";

    if (headerAcciones) {
        headerAcciones.appendChild(btnAbrirLogin);
        headerAcciones.insertAdjacentElement("afterend", badgeUsuario);
    }

    function actualizarEstadoSesion(usuario) {
        if (usuario) {
            badgeUsuario.innerHTML = `Hola, <strong>${usuario.nombre}</strong> | <a href="#" id="cerrarSesionLink" style="color:#FDA4AF;">Salir</a>`;
            btnAbrirLogin.style.display = "none";

            if (inputCorreo && !inputCorreo.value) inputCorreo.value = usuario.correo;
            if (inputNombre && !inputNombre.value) inputNombre.value = usuario.nombre;

            document.getElementById("cerrarSesionLink")?.addEventListener("click", (e) => {
                e.preventDefault();
                localStorage.removeItem("sesionDiseñoChavez");
                actualizarEstadoSesion(null);
            });
        } else {
            badgeUsuario.innerHTML = "";
            btnAbrirLogin.style.display = "inline-block";
        }
    }

    btnAbrirLogin.addEventListener("click", () => {
        window.location.href = "login.html";
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            if (galeriaModal.style.display === "flex") cerrarGaleriaModal();
            if (carritoModal.style.display === "flex") carritoModal.style.display = "none";
        }
    });

    const sesionGuardada = localStorage.getItem("sesionDiseñoChavez");
    if (sesionGuardada) {
        try {
            actualizarEstadoSesion(JSON.parse(sesionGuardada));
        } catch {
            localStorage.removeItem("sesionDiseñoChavez");
        }
    }
});