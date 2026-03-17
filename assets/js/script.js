document.addEventListener('DOMContentLoaded', () => {
    // --- Referencias al DOM ---
    const cardNumberInput = document.getElementById('cardNumber');
    const cardNameInput = document.getElementById('cardName');
    const cardExpiryInput = document.getElementById('cardExpiry'); 
    const cardCvvInput = document.getElementById('cardCvv');
    const payButton = document.getElementById('payButton');

    const cardNumDisplay = document.getElementById('cardNumDisplay');
    const cardNameDisplay = document.getElementById('cardNameDisplay');
    const cardExpiryDisplay = document.getElementById('cardExpiryDisplay');
    const cardCvvDisplay = document.getElementById('cardCvvDisplay');
    const amexFrontCvv = document.getElementById('amexFrontCvv');
    
    const creditCard = document.getElementById('creditCard');
    const bodyElement = document.body;
    const cardNumberValidationIcon = document.getElementById('cardNumberValidationIcon');
    const networkLogoDisplay = document.getElementById('networkLogoDisplay');
    
    // Variables de Estado
    let isAmex = false;

    // --- 1. Feedback Háptico (Móviles) ---
    const vibrate = (ms = 50) => {
        if (navigator.vibrate) navigator.vibrate(ms);
    };

    // --- 2. Algoritmo de Luhn ---
    const isValidLuhn = (numStr) => {
        if (!numStr || numStr.length < 13) return false;
        let arr = numStr.split('').reverse().map(x => parseInt(x));
        let sum = arr.reduce((acc, val, i) => {
            let num = i % 2 !== 0 ? val * 2 : val;
            return acc + (num > 9 ? num - 9 : num);
        }, 0);
        return sum % 10 === 0;
    };

    // --- 3. Detección Dinámica de Tarjeta ---
    const detectCardType = (number) => {
        let visualLogo = '<i class="fa-brands fa-cc-visa fa-xl"></i>'; // Fallback
        let themeClass = 'theme-default'; 
        let bodyTheme = 'bg-theme-default';

        const visaRegex = /^4/;
        const mastercardRegex = /^5[1-5]|^22[2-9][1-9]|^2[3-6][0-9][0-9]|^27[0-1][0-9]|^2720/;
        const amexRegex = /^3[47]/;

        isAmex = false;
        cardCvvInput.maxLength = 3; 
        if (amexFrontCvv) amexFrontCvv.style.display = 'none';

        if (visaRegex.test(number)) {
            visualLogo = '<i class="fa-brands fa-cc-visa fa-2xl"></i>'; 
            themeClass = 'theme-visa'; bodyTheme = 'bg-theme-visa';
        } else if (mastercardRegex.test(number)) {
            visualLogo = '<i class="fa-brands fa-cc-mastercard fa-2xl"></i>';
            themeClass = 'theme-mastercard'; bodyTheme = 'bg-theme-mastercard';
        } else if (amexRegex.test(number)) {
            visualLogo = '<i class="fa-brands fa-cc-amex fa-2xl"></i>';
            themeClass = 'theme-amex'; bodyTheme = 'bg-theme-amex';
            isAmex = true;
            cardCvvInput.maxLength = 4;
            if (amexFrontCvv) amexFrontCvv.style.display = 'block';
        } else if (number.length > 0) {
            visualLogo = '<i class="fa-solid fa-credit-card fa-xl"></i>';
        }

        creditCard.className = `credit-card-inner ${themeClass}`;
        bodyElement.className = bodyTheme;
        networkLogoDisplay.innerHTML = visualLogo;
    };

    // --- 4. Inputs: Número de Tarjeta (CORREGIDO) ---
    cardNumberInput.addEventListener('paste', (e) => {
        e.preventDefault();
        let pasteData = (e.clipboardData || window.clipboardData).getData('text');
        // Limpiamos todo menos números y disparamos el evento input para que se formatee
        cardNumberInput.value = pasteData.replace(/\D/g, '');
        cardNumberInput.dispatchEvent(new Event('input'));
    });

    cardNumberInput.addEventListener('input', (e) => {
        let val = e.target.value.replace(/\D/g, ''); 
        
        // 1. Detectamos primero para saber si es Amex (15 dígitos) o normal (16 dígitos)
        detectCardType(val);

        // 2. Bloqueamos matemáticamente que el usuario escriba más del límite
        const maxLength = isAmex ? 15 : 16;
        val = val.substring(0, maxLength);

        // 3. Formateamos el texto DENTRO del input de texto
        let formattedStr = '';
        if (isAmex) {
            let p1 = val.substring(0, 4);
            let p2 = val.substring(4, 10);
            let p3 = val.substring(10, 15);
            formattedStr = [p1, p2, p3].filter(Boolean).join(' '); // Formato 4-6-5
        } else {
            formattedStr = val.match(/.{1,4}/g)?.join(' ') || ''; // Formato 4-4-4-4
        }
        e.target.value = formattedStr; 
        
        // 4. Formateamos los puntos en la tarjeta 3D visual
        let displayStr = '';
        if (isAmex) {
            let padded = val.padEnd(15, '•');
            displayStr = `${padded.substring(0,4)} ${padded.substring(4,10)} ${padded.substring(10,15)}`;
            cardNumDisplay.innerText = val.length > 0 ? displayStr : '•••• •••••• •••••';
        } else {
            displayStr = val.padEnd(16, '•').match(/.{1,4}/g)?.join(' ') || '•••• •••• •••• ••••';
            cardNumDisplay.innerText = val.length > 0 ? displayStr : '•••• •••• •••• ••••';
        }

        // 5. Validamos si ya terminó de escribir
        if (val.length === maxLength) {
            vibrate(30);
            if (isValidLuhn(val)) {
                cardNumberValidationIcon.innerHTML = '<i class="fa-solid fa-circle-check text-success"></i>';
                cardNumberInput.classList.remove('input-error');
                cardNameInput.focus(); // Auto-salto solo si es válida
            } else {
                cardNumberValidationIcon.innerHTML = '<i class="fa-solid fa-circle-xmark text-danger" title="Tarjeta Inválida"></i>';
                cardNumberInput.classList.add('input-error'); // Activa la animación CSS Shake
                vibrate([30, 50, 30]); // Vibración de error
            }
        } else {
            cardNumberValidationIcon.innerHTML = '';
            cardNumberInput.classList.remove('input-error');
        }
    });

    // --- 5. Inputs: Nombre del Titular ---
    cardNameInput.addEventListener('input', (e) => {
        let cleanName = e.target.value.replace(/[^a-zA-ZñÑáéíóúÁÉÍÓÚ\s]/g, '');
        e.target.value = cleanName;
        
        let upperName = cleanName.toUpperCase() || 'JUAN PÉREZ';
        cardNameDisplay.innerText = upperName;
        cardNameDisplay.style.fontSize = upperName.length > 20 ? '0.65rem' : '0.85rem';
    });

    cardNameInput.addEventListener('keydown', (e) => {
        if(e.key === 'Enter') cardExpiryInput.focus();
    });

    // --- 6. Inputs: Fecha Única ---
    cardExpiryInput.addEventListener('input', (e) => {
        let val = e.target.value.replace(/\D/g, ''); 
        
        if (val.length >= 2) {
            let month = parseInt(val.substring(0, 2));
            if (month > 12) val = '12' + val.substring(2); 
            if (month === 0) val = '01' + val.substring(2);
        }
        
        if (val.length > 2) {
            val = val.substring(0, 2) + '/' + val.substring(2, 4);
        }
        
        e.target.value = val;
        cardExpiryDisplay.innerText = val || 'MM/YY';

        if (val.length === 5) {
            vibrate(30);
            cardCvvInput.focus();
        }
    });

    // --- 7. Inputs: CVV ---
    cardCvvInput.addEventListener('input', (e) => {
        let val = e.target.value.replace(/\D/g, '');
        e.target.value = val;
        let masked = val.replace(/./g, '•');

        if (isAmex && amexFrontCvv) {
            amexFrontCvv.innerText = val; 
            cardCvvDisplay.innerText = ''; 
        } else {
            cardCvvDisplay.innerText = masked || '•••'; 
        }
        
        if (val.length === cardCvvInput.maxLength) vibrate([30, 30]); 
    });

    cardCvvInput.addEventListener('focus', () => {
        if (!isAmex) {
            creditCard.classList.add('is-flipped');
            vibrate(50);
        }
    });

    cardCvvInput.addEventListener('blur', () => {
        creditCard.classList.remove('is-flipped');
    });

    // --- 8. Parallax 3D ---
    const parallaxWrapper = document.getElementById('parallaxWrapper');
    const parallaxContainer = document.getElementById('parallaxContainer');
    const glareEffect = document.getElementById('glareEffect');

    if (parallaxContainer && parallaxWrapper && glareEffect) {
        parallaxContainer.addEventListener('mousemove', (e) => {
            if (window.innerWidth < 768) return; 

            const rect = parallaxContainer.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = ((y - centerY) / centerY) * -15;
            const rotateY = ((x - centerX) / centerX) * 15;

            parallaxWrapper.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
            glareEffect.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
            glareEffect.style.opacity = '1';
        });

        parallaxContainer.addEventListener('mouseleave', () => {
            parallaxWrapper.style.transform = `rotateX(0deg) rotateY(0deg)`;
            glareEffect.style.opacity = '0';
        });
    }

    // --- 9. Animación de Pago y "Recibo" ---
    // --- 9. Animación de Pago y "Recibo" ---
    const checkoutFormContainer = document.getElementById('checkoutFormContainer');
    const receiptContainer = document.getElementById('receiptContainer');
    const downloadPdfBtn = document.getElementById('downloadPdfBtn');
    const btnPriceText = document.getElementById('btnPriceText');

    payButton.addEventListener('click', (e) => {
        e.preventDefault(); 

        let cleanNumber = cardNumberInput.value.replace(/\s/g, '');
        
        // Validación antes de enviar
        if(cleanNumber.length < 15 || !isValidLuhn(cleanNumber)) {
            cardNumberInput.classList.add('input-error');
            setTimeout(() => cardNumberInput.classList.remove('input-error'), 400);
            return;
        }

        const originalText = payButton.innerHTML;
        payButton.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Procesando Pago...';
        payButton.disabled = true;

        // Simulador de API Call
        setTimeout(() => {
            payButton.innerHTML = '<i class="fa-solid fa-check"></i> ¡Pago Exitoso!';
            payButton.classList.add('btn-success-animated');
            vibrate([100, 50, 100]); 
            
            // MUESTRA EL RECIBO DESPUÉS DE 1 SEGUNDO
            setTimeout(() => {
                // 1. Ocultar formulario
                checkoutFormContainer.classList.add('d-none');
                
                // 2. Llenar datos dinámicos en el recibo
                document.getElementById('receiptAmount').innerText = btnPriceText ? btnPriceText.innerText.replace('Pagar ', '') : '$1,999.00 MXN';
                document.getElementById('receiptCard').innerText = '•••• ' + cleanNumber.slice(-4);
                
                let today = new Date();
                document.getElementById('receiptDate').innerText = today.toLocaleDateString();

                // 3. Mostrar el recibo
                receiptContainer.classList.remove('d-none'); 
            }, 1000);

        }, 2000);
    });

    // --- Llenar datos dinámicos del Ticket ---

// 1. Obtener Monto y Moneda (Asegúrate de tomarlo de tu input customAmount)
let amountInput = document.getElementById('customAmount') ? document.getElementById('customAmount').value : 1999.00;
let amount = parseFloat(amountInput) || 0;
let currency = document.getElementById('currentCurrency') ? document.getElementById('currentCurrency').innerText : 'MXN';

// 2. Desglose Matemático (Asumiendo 16% de IVA)
let subtotal = amount / 1.16;
let tax = amount - subtotal;

// Función para formatear dinero (Ej: $1,999.00 MXN)
const formatMoney = (num) => '$' + num.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2}) + ' ' + currency;

document.getElementById('printSubtotal').innerText = formatMoney(subtotal);
document.getElementById('printTax').innerText = formatMoney(tax);
document.getElementById('printAmount').innerText = formatMoney(amount);

// 3. Fecha y Hora Exacta
let today = new Date();
let dateStr = today.toLocaleDateString('es-MX'); // Formato DD/MM/AAAA
let timeStr = today.toLocaleTimeString('es-MX', {hour: '2-digit', minute:'2-digit'});
document.getElementById('printDateTime').innerText = `${dateStr} ${timeStr}`;

// 4. ID de Transacción Aleatorio
let randomTxn = Math.floor(100000 + Math.random() * 900000); // Ej: 482910
document.getElementById('printTxn').innerText = randomTxn + 'A';

// 5. Generar QR Dinámico 100% Real
// Codificamos los datos para que al escanear muestre los detalles del cobro
let qrData = `devsQUE_Pay|TXN:${randomTxn}A|Total:${amount}|Moneda:${currency}`;
let qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(qrData)}`;
document.getElementById('printQR').src = qrUrl;


    // --- 10. Botón Descargar PDF ---
    if(downloadPdfBtn) {
        downloadPdfBtn.addEventListener('click', () => {
            // Llenar datos en la sección especial de impresión (printSection)
            document.getElementById('printAmount').innerText = document.getElementById('receiptAmount').innerText;
            document.getElementById('printCard').innerText = document.getElementById('receiptCard').innerText;
            document.getElementById('printName').innerText = cardNameInput.value.toUpperCase() || 'CLIENTE';
            
            // Lanzar el cuadro de diálogo de impresión/PDF del navegador
            window.print(); 
        });
    
    }
});

// --- Selector de Moneda Dinámico ---
    const currencySelects = document.querySelectorAll('.currency-select');
    const currentCurrencySpan = document.getElementById('currentCurrency');
    const currencyMenuBtn = document.getElementById('currencyMenu');
    // Seleccionamos la imagen de la bandera dentro del botón
    const currentFlagImg = currencyMenuBtn.querySelector('img'); 
    const btnPriceText = document.getElementById('btnPriceText');

    currencySelects.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault(); // Evita que la página salte hacia arriba al hacer clic en el enlace '#'

            // 1. Extraemos los datos ocultos en el HTML (data- attributes)
            const currencyCode = this.getAttribute('data-curr');
            const flagCode = this.getAttribute('data-flag');
            const price = this.getAttribute('data-price');

            // 2. Actualizamos el botón de la barra de navegación (Bandera y Texto)
            currentCurrencySpan.innerText = currencyCode;
            currentFlagImg.src = `https://flagcdn.com/w20/${flagCode}.png`;
            currentFlagImg.alt = currencyCode;

            // 3. Actualizamos el precio en el botón de "Pagar" principal
            if (btnPriceText) {
                btnPriceText.innerText = `Pagar ${price} ${currencyCode}`;
            }

            // 4. Movemos la clase 'active' para resaltar la opción elegida en el menú desplegable
            currencySelects.forEach(link => link.classList.remove('active'));
            this.classList.add('active');
        });


        // --- Monto Dinámico y Selector de Moneda ---
    const customAmountInput = document.getElementById('customAmount');
    const currencySelects = document.querySelectorAll('.currency-select');
    const currentCurrencySpan = document.getElementById('currentCurrency');
    const currencyMenuBtn = document.getElementById('currencyMenu');
    const currentFlagImg = currencyMenuBtn.querySelector('img'); 
    const btnPriceText = document.getElementById('btnPriceText');

    // Función para actualizar el texto del botón
    function updatePayButton() {
        if (!btnPriceText) return;
        
        // Obtenemos el valor del input, si está vacío ponemos 0
        let amount = customAmountInput.value || 0;
        let currencyCode = currentCurrencySpan.innerText;
        
        // Le damos formato con comas y decimales (ej: 1,999.00)
        let formattedAmount = Number(amount).toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });

        // Actualizamos el botón gigante
        btnPriceText.innerText = `Pagar $${formattedAmount} ${currencyCode}`;
    }

    // 1. Escuchar cada vez que el usuario escribe un número
    if (customAmountInput) {
        customAmountInput.addEventListener('input', updatePayButton);
    }

    // 2. Escuchar cuando el usuario cambia de moneda (USD, EUR, MXN)
    currencySelects.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault(); 

            const currencyCode = this.getAttribute('data-curr');
            const flagCode = this.getAttribute('data-flag');

            // Cambiamos la barra de navegación
            currentCurrencySpan.innerText = currencyCode;
            currentFlagImg.src = `https://flagcdn.com/w20/${flagCode}.png`;
            currentFlagImg.alt = currencyCode;

            // Movemos la clase 'active'
            currencySelects.forEach(link => link.classList.remove('active'));
            this.classList.add('active');

            // Llamamos a la función para que actualice el botón con la nueva moneda
            updatePayButton();
        });
    });

    // Ejecutar una vez al inicio para que el formato empiece correcto
    updatePayButton();
    });

    // --- INTERACTIVIDAD DEL FOOTER PREMIUM ---
document.addEventListener('DOMContentLoaded', () => {
    
    // 1. Crear el contenedor de notificaciones
    const toastContainer = document.createElement('div');
    toastContainer.className = 'obsidian-toast-container';
    document.body.appendChild(toastContainer);

    // 2. Función robusta para mostrar la notificación
    function showObsidianToast(message, iconClass = 'fa-solid fa-circle-info') {
        const toast = document.createElement('div');
        toast.className = 'obsidian-toast';
        toast.innerHTML = `<i class="${iconClass}"></i> <span>${message}</span>`;
        toastContainer.appendChild(toast);
        
        // Pequeño truco para forzar al navegador a procesar la animación
        void toast.offsetWidth; 
        toast.classList.add('show');
        
        // Quitar la notificación después de 3 segundos
        setTimeout(() => {
            toast.classList.remove('show');
            // Esperar a que termine la transición CSS para borrarlo del HTML
            toast.addEventListener('transitionend', () => toast.remove());
        }, 3000);
    }

    // 3. Interceptar SOLO los enlaces de texto (Ayuda, Términos, etc.)
    const textLinks = document.querySelectorAll('.footer-links-ultra a, .footer-legal-links a');
    textLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault(); // Bloquea la recarga de página
            showObsidianToast('Redirigiendo al módulo protegido...', 'fa-solid fa-shield-halved');
        });
    });

    // 4. Auto-completar Tarjetas de Prueba
    const cardInputs = {
        'fa-cc-visa': '4242 4242 4242 4242',
        'fa-cc-mastercard': '5555 5555 5555 4444',
        'fa-cc-amex': '3782 822463 10005',
        'fa-cc-apple-pay': 'Apple Pay'
    };

    document.querySelectorAll('.pay-box').forEach(box => {
        box.addEventListener('click', () => {
            const iconElement = box.querySelector('i');
            if (!iconElement) return;
            
            const iconClass = iconElement.classList[1]; // Obtiene ej. "fa-cc-visa"
            const testNumber = cardInputs[iconClass];
            
            if (testNumber === 'Apple Pay') {
                showObsidianToast('Iniciando pasarela de Apple Pay...', 'fa-brands fa-apple');
            } else {
                // Ajusta este selector para que coincida con tu input real de tarjeta
                const inputTarjeta = document.getElementById('numeroTarjeta') || document.querySelector('input[placeholder*="Tarjeta"]');
                
                if (inputTarjeta) {
                    inputTarjeta.value = testNumber;
                    showObsidianToast(`Tarjeta de prueba insertada con éxito`, 'fa-solid fa-check-circle');
                    inputTarjeta.dispatchEvent(new Event('input', { bubbles: true })); 
                } else {
                    console.warn("Obsidian Pay: No se encontró el input de la tarjeta.");
                }
            }
        });
    });
});