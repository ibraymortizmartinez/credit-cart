document.addEventListener('DOMContentLoaded', () => {
    // Inputs
    const cardNumberInput = document.getElementById('cardNumber');
    const cardNameInput = document.getElementById('cardName');
    const cardExpiryInput = document.getElementById('cardExpiry'); // Ahora es input único
    const cardCvvInput = document.getElementById('cardCvv');
    const payButton = document.getElementById('payButton');

    // Displays
    const cardNumDisplay = document.getElementById('cardNumDisplay');
    const cardNameDisplay = document.getElementById('cardNameDisplay');
    const cardExpiryDisplay = document.getElementById('cardExpiryDisplay');
    const cardCvvDisplay = document.getElementById('cardCvvDisplay');
    const amexFrontCvv = document.getElementById('amexFrontCvv');
    
    // Contenedores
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

    // --- 2. Algoritmo de Luhn (Validación Matemática) ---
    const isValidLuhn = (numStr) => {
        if (!numStr || numStr.length < 13) return false;
        let arr = numStr.split('').reverse().map(x => parseInt(x));
        let sum = arr.reduce((acc, val, i) => {
            let num = i % 2 !== 0 ? val * 2 : val;
            return acc + (num > 9 ? num - 9 : num);
        }, 0);
        return sum % 10 === 0;
    };

    // --- 3. Número de Tarjeta y Pegado Inteligente ---
    cardNumberInput.addEventListener('paste', (e) => {
        e.preventDefault();
        let pasteData = (e.clipboardData || window.clipboardData).getData('text');
        // Smart Paste: quita guiones, letras, espacios y deja solo números
        let cleanData = pasteData.replace(/\D/g, '').substring(0, 16);
        cardNumberInput.value = cleanData.match(/.{1,4}/g)?.join(' ') || '';
        cardNumberInput.dispatchEvent(new Event('input')); // Forzar actualización visual
    });

    cardNumberInput.addEventListener('input', (e) => {
        let val = e.target.value.replace(/\D/g, ''); 
        // Formato con espacios
        let formattedStr = val.match(/.{1,4}/g)?.join(' ') || '';
        e.target.value = formattedStr; 
        
        // Visual: Rellenar con puntos (••••)
        let displayStr = val.padEnd(16, '•').match(/.{1,4}/g).join(' ');
        cardNumDisplay.innerText = val.length > 0 ? displayStr : '•••• •••• •••• ••••';

        detectCardType(val);

        // Auto-salto y Validación
        if (val.length === (isAmex ? 15 : 16)) {
            vibrate(30);
            cardNameInput.focus();
            if (isValidLuhn(val)) {
                cardNumberValidationIcon.innerHTML = '<i class="fa-solid fa-circle-check text-success"></i>';
            } else {
                cardNumberValidationIcon.innerHTML = '<i class="fa-solid fa-circle-xmark text-danger" title="Tarjeta Inválida"></i>';
            }
        } else {
            cardNumberValidationIcon.innerHTML = '';
        }
    });

    // --- 4. Detección de Tarjeta y Temas (Color Fluido) ---
    const detectCardType = (number) => {
        let visualLogo = '<i class="fa-brands fa-cc-visa"></i>'; // Default fallback
        let themeClass = 'theme-default'; 
        let bodyTheme = 'bg-theme-default';

        const visaRegex = /^4/;
        const mastercardRegex = /^5[1-5]|^22[2-9][1-9]|^2[3-6][0-9][0-9]|^27[0-1][0-9]|^2720/;
        const amexRegex = /^3[47]/;

        isAmex = false;
        cardCvvInput.maxLength = 3; // Reset CVV
        amexFrontCvv.style.display = 'none';

        if (visaRegex.test(number)) {
            visualLogo = '<i class="fa-brands fa-cc-visa fa-2xl"></i>'; 
            themeClass = 'theme-visa'; bodyTheme = 'bg-theme-visa';
        } else if (mastercardRegex.test(number)) {
            visualLogo = '<i class="fa-brands fa-cc-mastercard fa-2xl"></i>';
            themeClass = 'theme-mastercard'; bodyTheme = 'bg-theme-mastercard';
        } else if (amexRegex.test(number)) {
            visualLogo = '<i class="fa-brands fa-cc-amex fa-2xl"></i>';
            themeClass = 'theme-amex'; bodyTheme = 'bg-theme-amex';
            // Configuración "Nivel Dios" para Amex
            isAmex = true;
            cardCvvInput.maxLength = 4;
            amexFrontCvv.style.display = 'block';
        } else if (number.length > 0) {
            visualLogo = '<i class="fa-solid fa-credit-card fa-xl"></i>';
        }

        // Aplicar estilos
        creditCard.className = `credit-card-inner ${themeClass}`;
        bodyElement.className = bodyTheme;
        networkLogoDisplay.innerHTML = visualLogo;
    };

    // --- 5. Titular: Bloquear números y Auto-ajustar fuente ---
    cardNameInput.addEventListener('input', (e) => {
        // Expresión regular para permitir solo letras y espacios
        let cleanName = e.target.value.replace(/[^a-zA-ZñÑáéíóúÁÉÍÓÚ\s]/g, '');
        e.target.value = cleanName;
        
        let upperName = cleanName.toUpperCase() || 'JUAN PÉREZ';
        cardNameDisplay.innerText = upperName;

        // Auto-reducción de fuente si es muy largo
        if (upperName.length > 20) {
            cardNameDisplay.style.fontSize = '0.65rem';
        } else {
            cardNameDisplay.style.fontSize = '0.85rem';
        }
    });

    // Auto-salto al terminar nombre (al dar enter o click fuera)
    cardNameInput.addEventListener('keydown', (e) => {
        if(e.key === 'Enter') cardExpiryInput.focus();
    });

    // --- 6. Fecha Única (MM/YY) con Validaciones Lógicas ---
    cardExpiryInput.addEventListener('input', (e) => {
        let val = e.target.value.replace(/\D/g, ''); // Solo números
        
        // Validación Lógica en tiempo real
        if (val.length >= 2) {
            let month = parseInt(val.substring(0, 2));
            if (month > 12) val = '12' + val.substring(2); // Adiós mes 89
            if (month === 0) val = '01' + val.substring(2);
            
            // Insertar barra automáticamente
            val = val.substring(0, 2) + '/' + val.substring(2, 4);
        }
        
        e.target.value = val;
        cardExpiryDisplay.innerText = val || 'MM/YY';

        // Auto-salto
        if (val.length === 5) {
            vibrate(30);
            cardCvvInput.focus();
        }
    });

    // --- 7. CVV: Lógica Dinámica Amex vs Resto ---
    cardCvvInput.addEventListener('input', (e) => {
        let val = e.target.value.replace(/\D/g, '');
        e.target.value = val;
        let masked = val.replace(/./g, '•');

        if (isAmex) {
            amexFrontCvv.innerText = val; // Muestra números reales en el frente para Amex
            cardCvvDisplay.innerText = ''; 
        } else {
            cardCvvDisplay.innerText = masked || '•••'; // Muestra puntos atrás para el resto
        }
        
        if (val.length === cardCvvInput.maxLength) vibrate([30, 30]); // Doble vibración al terminar
    });

    cardCvvInput.addEventListener('focus', () => {
        // Amex NO se voltea
        if (!isAmex) {
            creditCard.classList.add('is-flipped');
            vibrate(50);
        }
    });

    cardCvvInput.addEventListener('blur', () => {
        creditCard.classList.remove('is-flipped');
    });

    // --- 8. Parallax 3D y Efecto Holográfico (Glare) ---
    const parallaxWrapper = document.getElementById('parallaxWrapper');
    const parallaxContainer = document.getElementById('parallaxContainer');
    const glareEffect = document.getElementById('glareEffect');

    parallaxContainer.addEventListener('mousemove', (e) => {
        // Solo aplicar en escritorio
        if (window.innerWidth < 768) return; 

        const rect = parallaxContainer.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        // Calcular rotación (máximo 15 grados)
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = ((y - centerY) / centerY) * -15;
        const rotateY = ((x - centerX) / centerX) * 15;

        parallaxWrapper.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        
        // Mover destello
        glareEffect.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
        glareEffect.style.opacity = '1';
    });

    parallaxContainer.addEventListener('mouseleave', () => {
        parallaxWrapper.style.transform = `rotateX(0deg) rotateY(0deg)`;
        glareEffect.style.opacity = '0';
    });

    // --- 9. Animación del Botón de Pago ---
    payButton.addEventListener('click', () => {
        // Validar que no esté vacío (validación súper básica para la demo)
        if(cardNumberInput.value.length < 15) return alert("Por favor, ingresa una tarjeta válida.");

        // Estado de Carga
        const originalText = payButton.innerHTML;
        payButton.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Procesando...';
        payButton.classList.add('disabled');

        setTimeout(() => {
            // Estado de Éxito
            payButton.innerHTML = '<i class="fa-solid fa-check"></i> ¡Pago Exitoso!';
            payButton.classList.remove('disabled');
            payButton.classList.add('btn-success-animated');
            vibrate([100, 50, 100]); // Vibración de éxito
            
            // Regresar al estado normal tras 3 segundos
            setTimeout(() => {
                payButton.innerHTML = originalText;
                payButton.classList.remove('btn-success-animated');
                document.getElementById('paymentForm').reset();
                cardNumDisplay.innerText = '•••• •••• •••• ••••';
                cardNameDisplay.innerText = 'JUAN PÉREZ';
                cardExpiryDisplay.innerText = 'MM/YY';
                detectCardType(''); // Reset visual
            }, 3000);
        }, 2000);
    });
});