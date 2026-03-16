document.addEventListener('DOMContentLoaded', () => {
    // Inputs del formulario
    const cardNumberInput = document.getElementById('cardNumber');
    const cardNameInput = document.getElementById('cardName');
    const cardMonthInput = document.getElementById('cardMonth');
    const cardYearInput = document.getElementById('cardYear');
    const cardCvvInput = document.getElementById('cardCvv');
    const payButton = document.getElementById('payButton');

    // Elementos de visualización
    const cardNumDisplay = document.getElementById('cardNumDisplay');
    const cardNameDisplay = document.getElementById('cardNameDisplay');
    const cardExpiryDisplay = document.getElementById('cardExpiryDisplay'); // Variable de caducidad añadida
    const cardCvvDisplay = document.getElementById('cardCvvDisplay');
    const creditCard = document.getElementById('creditCard');
    const networkLogoDisplay = document.getElementById('networkLogoDisplay');
    const formCardIcon = document.getElementById('formCardIcon');
    const cardNumberValidationIcon = document.getElementById('cardNumberValidationIcon');

    // 1. Número de Tarjeta: Sincronizar, formatear y detectar tipo
    cardNumberInput.addEventListener('input', (e) => {
        let val = e.target.value.replace(/\D/g, ''); 
        // Agrupar de a 4 números
        let formattedStr = val.match(/.{1,4}/g)?.join(' ') || '';
        e.target.value = formattedStr; 
        cardNumDisplay.innerText = formattedStr || '#### #### #### ####';

        detectCardType(val); // Llamar a la función de temas dinámicos
    });

    // Función principal para cambiar temas según la tarjeta
    const detectCardType = (number) => {
        let iconHtmlForm = '';
        let iconHtmlVisual = 'VISA'; // Texto por defecto
        let validationHtml = '';
        let themeClass = 'theme-default'; 

        const visaRegex = /^4/;
        const mastercardRegex = /^5[1-5]|^22[2-9][1-9]|^2[3-6][0-9][0-9]|^27[0-1][0-9]|^2720/;
        const amexRegex = /^3[47]/;

        if (visaRegex.test(number)) {
            iconHtmlForm = '<i class="fa-brands fa-cc-visa text-white"></i>';
            iconHtmlVisual = '<i class="fa-brands fa-cc-visa fa-lg"></i>'; 
            validationHtml = '<i class="fa-solid fa-circle-check" style="color:#2ecc71;"></i>';
            themeClass = 'theme-visa';

        } else if (mastercardRegex.test(number)) {
            iconHtmlForm = '<i class="fa-brands fa-cc-mastercard text-white"></i>';
            iconHtmlVisual = '<i class="fa-brands fa-cc-mastercard fa-lg"></i>';
            validationHtml = '<i class="fa-solid fa-circle-check" style="color:#2ecc71;"></i>';
            themeClass = 'theme-mastercard';

        } else if (amexRegex.test(number)) {
            iconHtmlForm = '<i class="fa-brands fa-cc-amex text-white"></i>';
            iconHtmlVisual = '<i class="fa-brands fa-cc-amex fa-lg"></i>';
            validationHtml = '<i class="fa-solid fa-circle-check" style="color:#2ecc71;"></i>';
            themeClass = 'theme-amex';

        } else if (number.length > 0) {
            // Número ingresado pero no coincide
            validationHtml = '<i class="fa-solid fa-circle-xmark" style="color:#e74c3c;"></i>';
            iconHtmlVisual = '####';
            themeClass = 'theme-default';
        }

        // Aplicar el tema al contenedor de la tarjeta 3D
        creditCard.classList.remove('theme-default', 'theme-visa', 'theme-mastercard', 'theme-amex');
        creditCard.classList.add(themeClass);

        // Actualizar Iconos
        formCardIcon.innerHTML = iconHtmlForm;
        networkLogoDisplay.innerHTML = iconHtmlVisual;
        cardNumberValidationIcon.innerHTML = validationHtml;
    };

    // 2. Titular de Tarjeta: Capitalización automática
    cardNameInput.addEventListener('input', (e) => {
        let name = e.target.value;
        let capitalizedName = name.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
        
        e.target.value = capitalizedName; 
        cardNameDisplay.innerText = capitalizedName.toUpperCase() || 'EJ. JUAN PÉREZ';
    });

    // 3. Mes y Año (Solo números, salto automático y sincronización)
    const updateExpiryDisplay = () => {
        let month = cardMonthInput.value || 'MM';
        let year = cardYearInput.value || 'AA';
        cardExpiryDisplay.innerText = `${month}/${year}`;
    };

    cardMonthInput.addEventListener('input', (e) => {
        e.target.value = e.target.value.replace(/\D/g, '');
        if (e.target.value.length === 2) {
            cardYearInput.focus(); 
        }
        updateExpiryDisplay();
    });

    cardYearInput.addEventListener('input', (e) => {
        e.target.value = e.target.value.replace(/\D/g, '');
        if (e.target.value.length === 2) {
            cardCvvInput.focus(); 
        }
        updateExpiryDisplay();
    });

    // 4. CVV: Ocultar y sincronizar
    cardCvvInput.addEventListener('input', (e) => {
        e.target.value = e.target.value.replace(/\D/g, '');
        cardCvvDisplay.innerText = e.target.value.replace(/./g, '*') || '***';
    });

    // 5. Animación de Voltear Tarjeta
    cardCvvInput.addEventListener('focus', () => {
        creditCard.classList.add('is-flipped');
    });

    cardCvvInput.addEventListener('blur', () => {
        creditCard.classList.remove('is-flipped');
    });

    // 6. Botón de Pago
    payButton.addEventListener('click', () => {
        alert('Procesando pago seguro...');
    });
});