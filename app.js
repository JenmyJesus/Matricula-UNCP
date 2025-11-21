document.addEventListener('DOMContentLoaded', () => {
    
    // ==========================================
    // 1. VARIABLES DE ESTADO Y CONFIGURACIÓN
    // ==========================================
    const MAX_CREDITOS = 22;
    let currentStep = 1;
    let creditosAcumulados = 0;
    let cursosSeleccionados = [];

    // Referencias al DOM (Elementos HTML)
    const views = [
        document.getElementById('view-1'), // Dashboard
        document.getElementById('view-2'), // Selección
        document.getElementById('view-3')  // Confirmación
    ];
    
    const steps = [
        document.getElementById('step-indicator-1'),
        document.getElementById('step-indicator-2'),
        document.getElementById('step-indicator-3')
    ];

    const btnNext = document.getElementById('btn-next');
    const btnPrev = document.getElementById('btn-prev');
    const btnSubmit = document.getElementById('btn-submit');
    
    const counterDisplay = document.getElementById('counter-display');
    const checkboxes = document.querySelectorAll('input[name="curso"]');
    const successModal = document.getElementById('success-modal');
    const termsCheck = document.getElementById('terms-check');

    // ==========================================
    // 2. LÓGICA DE NAVEGACIÓN (STEPPER)
    // ==========================================
    
    btnNext.addEventListener('click', () => {
        if (currentStep === 2 && creditosAcumulados === 0) {
            alert("Debes seleccionar al menos un curso para continuar.");
            return;
        }
        
        if (currentStep < 3) {
            currentStep++;
            actualizarVista();
        }
    });

    btnPrev.addEventListener('click', () => {
        if (currentStep > 1) {
            currentStep--;
            actualizarVista();
        }
    });

    function actualizarVista() {
        // 1. Ocultar todas las vistas y mostrar la actual
        views.forEach((view, index) => {
            if (index + 1 === currentStep) {
                view.classList.remove('hidden');
                view.classList.add('active');
            } else {
                view.classList.add('hidden');
                view.classList.remove('active');
            }
        });

        // 2. Actualizar la barra de progreso (Stepper)
        steps.forEach((step, index) => {
            if (index + 1 <= currentStep) {
                step.classList.add('active');
            } else {
                step.classList.remove('active');
            }
        });

        // 3. Controlar visibilidad de botones
        if (currentStep === 1) {
            btnPrev.classList.add('hidden');
            btnPrev.disabled = true;
            btnNext.classList.remove('hidden');
            btnSubmit.classList.add('hidden');
        } else if (currentStep === 2) {
            btnPrev.classList.remove('hidden');
            btnPrev.disabled = false;
            btnNext.classList.remove('hidden');
            btnSubmit.classList.add('hidden');
        } else if (currentStep === 3) {
            generarResumen(); // Generamos la lista final
            btnPrev.classList.remove('hidden');
            btnNext.classList.add('hidden');
            btnSubmit.classList.remove('hidden');
        }
        
        // Scroll suave hacia arriba
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // ==========================================
    // 3. LÓGICA DE CRÉDITOS (MATEMÁTICA)
    // ==========================================

    checkboxes.forEach(checkbox => {
        checkbox.addEventListener('change', (e) => {
            const creditosCurso = parseFloat(e.target.getAttribute('data-creditos'));
            const nombreCurso = e.target.closest('.course-card').querySelector('.course-title').innerText;
            const codigoCurso = e.target.value;

            if (e.target.checked) {
                // Intentar agregar
                if (creditosAcumulados + creditosCurso > MAX_CREDITOS) {
                    e.target.checked = false; // Desmarcar visualmente
                    alert(`¡Límite excedido! No puedes superar los ${MAX_CREDITOS} créditos.`);
                } else {
                    creditosAcumulados += creditosCurso;
                    // Agregar al array de objetos
                    cursosSeleccionados.push({
                        codigo: codigoCurso,
                        nombre: nombreCurso,
                        creditos: creditosCurso
                    });
                }
            } else {
                // Quitar curso
                creditosAcumulados -= creditosCurso;
                // Filtrar el array para quitar el curso desmarcado
                cursosSeleccionados = cursosSeleccionados.filter(curso => curso.codigo !== codigoCurso);
            }

            actualizarContadorUI();
        });
    });

    function actualizarContadorUI() {
        counterDisplay.innerText = `${creditosAcumulados} / ${MAX_CREDITOS}`;
        
        // Cambiar color si está cerca del límite (UX Visual)
        if (creditosAcumulados >= 20) {
            counterDisplay.style.color = '#d63031'; // Rojo alerta
        } else {
            counterDisplay.style.color = '#005B3C'; // Verde normal
        }
    }

    // ==========================================
    // 4. RESUMEN FINAL Y CONFIRMACIÓN
    // ==========================================

    function generarResumen() {
        const listaResumen = document.getElementById('summary-list');
        const totalDisplay = document.getElementById('final-credits');
        
        listaResumen.innerHTML = ''; // Limpiar lista anterior

        if (cursosSeleccionados.length === 0) {
            listaResumen.innerHTML = '<li class="empty-state">No hay cursos seleccionados.</li>';
            return;
        }

        // Crear elementos HTML por cada curso seleccionado
        cursosSeleccionados.forEach(curso => {
            const li = document.createElement('li');
            li.innerHTML = `
                <span><strong>${curso.codigo}</strong> - ${curso.nombre}</span>
                <span>${curso.creditos} crd.</span>
            `;
            listaResumen.appendChild(li);
        });

        totalDisplay.innerText = creditosAcumulados;
    }

    // Manejar el botón final de Confirmar
    btnSubmit.addEventListener('click', () => {
        if (!termsCheck.checked) {
            alert("Debes aceptar los términos y condiciones para finalizar la matrícula.");
            // Efecto visual de error (vibración o color rojo momentáneo)
            termsCheck.parentElement.style.color = 'red';
            setTimeout(() => {
                termsCheck.parentElement.style.color = 'inherit';
            }, 1000);
            return;
        }

        // Si todo está OK, mostrar el Modal
        successModal.classList.remove('hidden');
        
        // Simular envío de datos...
        console.log("Enviando matrícula JSON:", JSON.stringify(cursosSeleccionados));
    });

});