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
        let visualLogo = '<i class="fa-brands fa-cc-visa fa-xl"></i>'; 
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

    // --- 4. Inputs: Número de Tarjeta ---
    cardNumberInput.addEventListener('paste', (e) => {
        e.preventDefault();
        let pasteData = (e.clipboardData || window.clipboardData).getData('text');
        cardNumberInput.value = pasteData.replace(/\D/g, '');
        cardNumberInput.dispatchEvent(new Event('input'));
    });

    cardNumberInput.addEventListener('input', (e) => {
        let val = e.target.value.replace(/\D/g, ''); 
        
        detectCardType(val);
        const maxLength = isAmex ? 15 : 16;
        val = val.substring(0, maxLength);

        let formattedStr = '';
        if (isAmex) {
            let p1 = val.substring(0, 4);
            let p2 = val.substring(4, 10);
            let p3 = val.substring(10, 15);
            formattedStr = [p1, p2, p3].filter(Boolean).join(' '); 
        } else {
            formattedStr = val.match(/.{1,4}/g)?.join(' ') || ''; 
        }
        e.target.value = formattedStr; 
        
        let displayStr = '';
        if (isAmex) {
            let padded = val.padEnd(15, '•');
            displayStr = `${padded.substring(0,4)} ${padded.substring(4,10)} ${padded.substring(10,15)}`;
            cardNumDisplay.innerText = val.length > 0 ? displayStr : '•••• •••••• •••••';
        } else {
            displayStr = val.padEnd(16, '•').match(/.{1,4}/g)?.join(' ') || '•••• •••• •••• ••••';
            cardNumDisplay.innerText = val.length > 0 ? displayStr : '•••• •••• •••• ••••';
        }

        if (val.length === maxLength) {
            vibrate(30);
            if (isValidLuhn(val)) {
                cardNumberValidationIcon.innerHTML = '<i class="fa-solid fa-circle-check text-success"></i>';
                cardNumberInput.classList.remove('input-error');
                cardNameInput.focus(); 
            } else {
                cardNumberValidationIcon.innerHTML = '<i class="fa-solid fa-circle-xmark text-danger" title="Tarjeta Inválida"></i>';
                cardNumberInput.classList.add('input-error'); 
                vibrate([30, 50, 30]); 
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

    // --- 6. Inputs: Fecha ---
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

    // --- 9. Monto Dinámico y Selector de Moneda ---
    const customAmountInput = document.getElementById('customAmount');
    const currencySelects = document.querySelectorAll('.currency-select');
    const currentCurrencySpan = document.getElementById('currentCurrency');
    const currencyMenuBtn = document.getElementById('currencyMenu');
    const currentFlagImg = currencyMenuBtn ? currencyMenuBtn.querySelector('img') : null; 
    const btnPriceText = document.getElementById('btnPriceText');

    function updatePayButton() {
        if (!btnPriceText) return;
        
        let amount = customAmountInput && customAmountInput.value ? customAmountInput.value : 1999.00;
        let currencyCode = currentCurrencySpan ? currentCurrencySpan.innerText : 'MXN';
        
        let formattedAmount = Number(amount).toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });

        btnPriceText.innerText = `Pagar $${formattedAmount} ${currencyCode}`;
    }

    if (customAmountInput) {
        customAmountInput.addEventListener('input', updatePayButton);
    }

    currencySelects.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault(); 

            const currencyCode = this.getAttribute('data-curr');
            const flagCode = this.getAttribute('data-flag');

            if(currentCurrencySpan) currentCurrencySpan.innerText = currencyCode;
            if(currentFlagImg) {
                currentFlagImg.src = `https://flagcdn.com/w20/${flagCode}.png`;
                currentFlagImg.alt = currencyCode;
            }
            currencySelects.forEach(link => link.classList.remove('active'));
            this.classList.add('active');
            updatePayButton();
        });
    });

    updatePayButton(); // Inicializar el botón

    // --- 10. Animación de Pago y "Recibo" ---
    const checkoutFormContainer = document.getElementById('checkoutFormContainer');
    const receiptContainer = document.getElementById('receiptContainer');
    const downloadPdfBtn = document.getElementById('downloadPdfBtn');

    payButton.addEventListener('click', (e) => {
        e.preventDefault(); 

        let cleanNumber = cardNumberInput.value.replace(/\s/g, '');
        
        if(cleanNumber.length < 15 || !isValidLuhn(cleanNumber)) {
            cardNumberInput.classList.add('input-error');
            setTimeout(() => cardNumberInput.classList.remove('input-error'), 400);
            return;
        }
        payButton.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Procesando Pago...';
        payButton.disabled = true;
        setTimeout(() => {
            payButton.innerHTML = '<i class="fa-solid fa-check"></i> ¡Pago Exitoso!';
            payButton.classList.add('btn-success-animated');
            vibrate([100, 50, 100]); 
            setTimeout(() => {
                // Ocultar formulario
                if(checkoutFormContainer) checkoutFormContainer.classList.add('d-none');
                
                // --- Lógica del Ticket Generada EXACTAMENTE al pagar ---
                let finalAmountInput = customAmountInput && customAmountInput.value ? customAmountInput.value : 1999.00;
                let finalAmount = parseFloat(finalAmountInput) || 0;
                let finalCurrency = currentCurrencySpan ? currentCurrencySpan.innerText : 'MXN';

                let subtotal = finalAmount / 1.16;
                let tax = finalAmount - subtotal;

                const formatMoney = (num) => '$' + num.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2}) + ' ' + finalCurrency;

                // Llenar recibo visual
                if(document.getElementById('receiptAmount')) document.getElementById('receiptAmount').innerText = formatMoney(finalAmount);
                if(document.getElementById('receiptCard')) document.getElementById('receiptCard').innerText = '•••• ' + cleanNumber.slice(-4);
                
                let today = new Date();
                if(document.getElementById('receiptDate')) document.getElementById('receiptDate').innerText = today.toLocaleDateString();

                // Llenar datos de impresión
                if(document.getElementById('printSubtotal')) document.getElementById('printSubtotal').innerText = formatMoney(subtotal);
                if(document.getElementById('printTax')) document.getElementById('printTax').innerText = formatMoney(tax);
                if(document.getElementById('printAmount')) document.getElementById('printAmount').innerText = formatMoney(finalAmount);
                
                let dateStr = today.toLocaleDateString('es-MX'); 
                let timeStr = today.toLocaleTimeString('es-MX', {hour: '2-digit', minute:'2-digit'});
                if(document.getElementById('printDateTime')) document.getElementById('printDateTime').innerText = `${dateStr} ${timeStr}`;

                let randomTxn = Math.floor(100000 + Math.random() * 900000);
                if(document.getElementById('printTxn')) document.getElementById('printTxn').innerText = randomTxn + 'A';

                // Código QR
                let qrData = `devsQUE_Pay|TXN:${randomTxn}A|Total:${finalAmount}|Moneda:${finalCurrency}`;
                let qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(qrData)}`;
                if(document.getElementById('printQR')) document.getElementById('printQR').src = qrUrl;

                // Mostrar recibo
                if(receiptContainer) receiptContainer.classList.remove('d-none'); 
            }, 1000);

        }, 2000);
    });

    // --- 11. Botón Descargar PDF ---
    if(downloadPdfBtn) {
        downloadPdfBtn.addEventListener('click', () => {
            if(document.getElementById('printCard')) document.getElementById('printCard').innerText = document.getElementById('receiptCard').innerText;
            if(document.getElementById('printName')) document.getElementById('printName').innerText = cardNameInput.value.toUpperCase() || 'CLIENTE';       
            window.print(); 
        });
    }
});

// --- 3. Ventana Modal para TODOS los Enlaces de Texto ---
    
    // Base de datos exacta para los enlaces de tu footer
    const baseDeDatosFooter = {
        "Documentación API": {
            titulo: "Obsidian Developer API",
            texto: "<p>Nuestra API RESTful te permite crear integraciones personalizadas con latencia ultra-baja.</p><p><strong>Endpoint Base:</strong> <code>https://api.obsidianpay.com/v1/</code></p><p>La documentación completa incluye librerías para React, Node.js, Python y PHP. Requiere autenticación mediante <i>Bearer Token</i>. Visita tu panel de control para generar tus llaves de prueba (Test Mode).</p>"
        },
        "Centro de Ayuda": {
            titulo: "Centro de Resolución",
            texto: "<p>Bienvenido al soporte de Nivel Dios.</p><p>Aquí encontrarás guías de integración rápida, resolución de códigos de rechazo bancario y tutoriales paso a paso para maximizar la tasa de conversión de tu checkout.</p><p>Si tienes un plan Enterprise, tu Technical Account Manager (TAM) está disponible 24/7.</p>"
        },
        "Reportar un Bug": {
            titulo: "Programa Bug Bounty",
            texto: "<p>Recompensamos a los desarrolladores e investigadores de seguridad que nos ayuden a mantener nuestra infraestructura blindada.</p><p>Envía tu reporte de vulnerabilidad (PoC) a <strong>security@obsidianpay.com</strong>.</p><p>💰 Recompensas desde $500 hasta $25,000 USD dependiendo de la severidad del hallazgo (CVSS).</p>"
        },
        "Tarifas": {
            titulo: "Estructura de Tarifas Transparentes",
            texto: "<p>Ofrecemos precios diseñados para escalar junto con tu negocio, sin costos ocultos:</p><ul style='color: #bf953f;'><li><strong>Tarjetas Nacionales:</strong> 2.9% + $2.50 MXN</li><li><strong>Tarjetas Internacionales:</strong> 3.9% + $2.50 MXN</li><li><strong>Apple Pay:</strong> Misma tarifa que tarjeta estándar.</li></ul><p>Liquidación de fondos en 24 horas hábiles para cuentas verificadas.</p>"
        },
        "Términos": {
            titulo: "Términos de Servicio",
            texto: "<p>Al utilizar Obsidian Pay, aceptas someterte a nuestros términos de uso. Toda transacción procesada a través de nuestra infraestructura está sujeta a revisión por nuestros modelos de Inteligencia Artificial anti-fraude (Radar).</p><p>Obsidian Pay se reserva el derecho de pausar liquidaciones en cuentas que presenten picos inusuales de contracargos (disputas), protegiendo así el ecosistema financiero.</p>"
        },
        "Privacidad": {
            titulo: "Aviso de Privacidad",
            texto: "<p>Tu privacidad es nuestra directiva principal. Los datos sensibles de las tarjetas de crédito son tokenizados y encriptados utilizando el estándar <strong>AES-256</strong> directamente en el navegador del cliente.</p><p>Nunca almacenamos el CVC/CVV en nuestros servidores bajo ninguna circunstancia, cumpliendo estrictamente con la normativa global <strong>PCI-DSS Nivel 1</strong>.</p>"
        },
        "Cookies": {
            titulo: "Política de Cookies",
            texto: "<p>Utilizamos cookies esenciales y criptográficas para garantizar la seguridad de tu sesión de pago y prevenir ataques de falsificación de peticiones en sitios cruzados (CSRF).</p><p>No utilizamos cookies de seguimiento publicitario de terceros en el entorno del Checkout. Tu sesión de pago está aislada y protegida.</p>"
        }
    };

    // Elementos del Modal
    const modalOverlay = document.getElementById('obsidianModal');
    const modalTitle = document.getElementById('modalTitle');
    const modalBody = document.getElementById('modalBody');
    const closeModalBtn = document.getElementById('closeModalBtn');

    if (modalOverlay && modalTitle && modalBody) {
        // Interceptar enlaces del footer
        const textLinks = document.querySelectorAll('.footer-links-ultra a, .footer-legal-links a');
        
        textLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault(); // Evita que la página salte
                
                // Obtenemos el texto exacto del enlace (ej: "Centro de Ayuda")
                const linkText = link.textContent.trim(); 
                
                // Si el texto existe en nuestra base de datos, mostramos el modal
                if (baseDeDatosFooter[linkText]) {
                    modalTitle.textContent = baseDeDatosFooter[linkText].titulo;
                    modalBody.innerHTML = baseDeDatosFooter[linkText].texto;
                    modalOverlay.classList.add('active'); // Muestra el cristal oscuro
                } else {
                    // Si por error agregas un enlace nuevo en el HTML que no está aquí, muestra el toast
                    showObsidianToast('Módulo en desarrollo...', 'fa-solid fa-code');
                }
            });
        });

        // Cerrar el modal al hacer clic en la "X"
        if (closeModalBtn) {
            closeModalBtn.addEventListener('click', () => {
                modalOverlay.classList.remove('active');
            });
        }

        // Cerrar el modal al hacer clic en el fondo oscuro (fuera de la caja)
        modalOverlay.addEventListener('click', (e) => {
            if (e.target === modalOverlay) {
                modalOverlay.classList.remove('active');
            }
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
    // 1. Seleccionamos los elementos del modal
    const modalOverlay = document.getElementById('obsidianModal');
    const modalTitle = document.getElementById('modalTitle');
    const modalBody = document.getElementById('modalBody');
    const closeModalBtn = document.getElementById('closeModalBtn');

    // 2. Creamos un diccionario con la información para cada enlace
    const modalData = {
        'Documentación API': 'Aquí encontrarás toda la documentación técnica (Endpoints, Webhooks, SDKs) para integrar la pasarela de Obsidian Pay en tu aplicación.',
        'Centro de Ayuda': 'Nuestro equipo de soporte está disponible 24/7. Encuentra guías rápidas, tutoriales y contacto directo con nuestros ingenieros.',
        'Reportar un Bug': '¿Encontraste un problema? Nuestro programa de Bug Bounty recompensa a los desarrolladores que nos ayudan a mantener la plataforma segura.',
        'Tarifas': 'Transparencia total: cobramos una comisión competitiva del <strong>2.9% + $3.00 MXN</strong> por transacción exitosa. Sin cargos ocultos ni mensualidades.',
        'Términos': 'Al usar Obsidian Pay, aceptas nuestros términos de servicio orientados a garantizar transacciones seguras y el cumplimiento de las normativas financieras vigentes.',
        'Privacidad': 'Tus datos son tuyos. Cumplimos con las normativas GDPR y no compartimos información con terceros. Todo el tráfico está protegido con cifrado AES-256.',
        'Cookies': 'Utilizamos cookies estrictamente necesarias para mantener tu sesión segura, prevenir fraudes y garantizar el rendimiento de la pasarela.'
    };

    // 3. Buscamos todos los enlaces del footer
    // Usamos las clases que ya tienes en tu HTML
    const footerLinks = document.querySelectorAll('.footer-links-ultra a, .footer-legal-links a');

    // 4. Le agregamos el evento de clic a cada enlace
    footerLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault(); // Evita que la página salte hacia arriba por el href="#"
            
            const linkText = link.textContent.trim();
            
            // Si el texto del enlace coincide con nuestro diccionario, abrimos el modal
            if (modalData[linkText]) {
                modalTitle.innerHTML = `<i class="fa-solid fa-cube"></i> ${linkText}`;
                modalBody.innerHTML = `<p>${modalData[linkText]}</p>`;
                modalOverlay.classList.add('active'); // Esta clase lanza la animación CSS
            }
        });
    });

    // 5. Función para cerrar el modal con el botón X
    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', () => {
            modalOverlay.classList.remove('active');
        });
    }

    // 6. Función para cerrar el modal si haces clic afuera de la caja oscura
    if (modalOverlay) {
        modalOverlay.addEventListener('click', (e) => {
            if (e.target === modalOverlay) {
                modalOverlay.classList.remove('active');
            }
        });
    }
});