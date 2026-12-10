(function() {
    'use strict';

    const frame = document.getElementById('product-frame');
    const scenarioSelect = document.getElementById('scenario-select');
    const runAllButton = document.getElementById('run-all-scenarios');
    const scenarioNote = document.getElementById('scenario-note');
    const labStatus = document.getElementById('lab-status');
    const scenarioResults = document.getElementById('scenario-results');

    const scenarioNotes = {
        'available-complete': 'Copia de pv-003 con su contenido completo y disponibilidad actual.',
        'single-photo': 'Copia de pv-003 para verificar la ficha con una sola foto y sin flechas.',
        'multiple-photos': 'Copia de pv-006: prueba técnica de navegación; las fotos no están validadas como galería comercial.',
        'sold-out': 'Copia de pv-003 con availability cambiado solo en la copia a soldOut.',
        'partial-information': 'Copia de pv-003 con algunos campos opcionales omitidos solo en la copia.',
        'no-optional-information': 'Copia de pv-004, que no tiene información opcional ni fotos de galería.'
    };

    let frameWindow = null;
    let originalProductsSnapshot = '';
    let frameErrors = [];

    function clone(value) {
        return JSON.parse(JSON.stringify(value));
    }

    function setStatus(message, state) {
        labStatus.textContent = message;
        labStatus.dataset.state = state || '';
    }

    function sourceProduct(id) {
        const catalog = frameWindow && frameWindow.productCatalog;
        const product = catalog && catalog.products.find(function(item) {
            return item && item.id === id;
        });

        if (!product) {
            throw new Error('No se encontró el producto base "' + id + '" en el catálogo del iframe.');
        }

        return clone(product);
    }

    function createFixture(scenarioId) {
        let fixture;

        if (scenarioId === 'available-complete') {
            fixture = sourceProduct('pv-003');
            fixture.id = 'test-fixture-available-complete';
        } else if (scenarioId === 'single-photo') {
            fixture = sourceProduct('pv-003');
            fixture.id = 'test-fixture-single-photo';
        } else if (scenarioId === 'multiple-photos') {
            fixture = sourceProduct('pv-006');
            fixture.id = 'test-fixture-multiple-photos-technical';
        } else if (scenarioId === 'sold-out') {
            fixture = sourceProduct('pv-003');
            fixture.id = 'test-fixture-sold-out';
            fixture.availability = 'soldOut';
        } else if (scenarioId === 'partial-information') {
            fixture = sourceProduct('pv-003');
            fixture.id = 'test-fixture-partial-information';
            fixture.brand = null;
            fixture.conditionNotes = null;
            fixture.modernSize = null;
            fixture.measurements = [];
        } else if (scenarioId === 'no-optional-information') {
            fixture = sourceProduct('pv-004');
            fixture.id = 'test-fixture-no-optional-information';
        } else {
            throw new Error('Escenario desconocido: "' + scenarioId + '".');
        }

        return fixture;
    }

    function resetQuestionForm() {
        const document = frameWindow.document;
        const dialog = document.getElementById('product-question-dialog');
        const form = document.getElementById('product-question-form');

        if (dialog && dialog.open) {
            dialog.close();
        }

        if (form) {
            form.reset();
            form.querySelectorAll('[aria-invalid]').forEach(function(field) {
                field.removeAttribute('aria-invalid');
            });
            form.querySelectorAll('.product-question-error').forEach(function(error) {
                error.textContent = '';
            });
        }

        const status = document.getElementById('product-question-status');
        if (status) {
            status.hidden = true;
            status.textContent = '';
        }

        const submit = document.getElementById('product-question-submit');
        if (submit) {
            submit.hidden = false;
        }
    }

    function isVisible(document, selector) {
        const element = document.querySelector(selector);
        return Boolean(element && !element.hidden);
    }

    function fieldLabels(document, selector) {
        return Array.from(document.querySelectorAll(selector + ' dt')).map(function(label) {
            return label.textContent.trim();
        });
    }

    function verifyScenario(scenarioId, fixture) {
        const document = frameWindow.document;
        const checks = [];
        const productName = document.getElementById('product-name');
        const galleryPhotos = document.querySelectorAll('#product-thumbnails .product-thumbnail');
        const previous = document.getElementById('product-gallery-previous');
        const next = document.getElementById('product-gallery-next');
        const action = document.getElementById('product-action');
        const availability = document.getElementById('product-availability');
        const questionTrigger = document.getElementById('product-question-trigger');
        const originalProductsUnchanged =
            JSON.stringify(frameWindow.productCatalog.products) === originalProductsSnapshot;

        function check(label, passed) {
            checks.push({ label: label, passed: Boolean(passed) });
        }

        check('Ficha renderizada con el nombre esperado', !document.querySelector('.product-layout').hidden &&
            productName.textContent === fixture.name);
        check('Productos originales sin cambios', originalProductsUnchanged);

        if (scenarioId === 'available-complete') {
            check('Foto, descripción, condición, atributos, talla y medidas visibles',
                galleryPhotos.length === 1 &&
                isVisible(document, '#product-description') &&
                isVisible(document, '#product-vintage-details') &&
                isVisible(document, '#product-attributes') &&
                isVisible(document, '#product-sizes') &&
                isVisible(document, '.product-measurements'));
            check('Available y Add to Cart habilitado',
                !availability.hidden && availability.textContent === 'Available' &&
                !action.hidden && !action.disabled);
        } else if (scenarioId === 'single-photo') {
            check('Una foto y controles de galería ocultos',
                galleryPhotos.length === 1 && previous.hidden && next.hidden);
        } else if (scenarioId === 'multiple-photos') {
            const mainImage = document.getElementById('product-main-image');
            const initialSource = mainImage.getAttribute('src');

            check('Tres fotos y controles de navegación visibles',
                galleryPhotos.length === 3 && !previous.hidden && !next.hidden);
            next.click();
            const advancedSource = mainImage.getAttribute('src');
            previous.click();
            check('Anterior y siguiente cambian la foto y permiten volver',
                advancedSource !== initialSource && mainImage.getAttribute('src') === initialSource);
        } else if (scenarioId === 'sold-out') {
            check('Sold Out visible y Add to Cart deshabilitado',
                !availability.hidden && availability.textContent === 'Sold Out' &&
                !action.hidden && action.disabled);
            check('I Have a Question continúa disponible', !questionTrigger.hidden);
        } else if (scenarioId === 'partial-information') {
            const sizeLabels = fieldLabels(document, '#product-sizes');
            const conditionLabels = fieldLabels(document, '#product-condition');
            const attributeLabels = fieldLabels(document, '#product-attributes');

            check('Se conserva la información presente y se omiten los campos vacíos',
                isVisible(document, '#product-description') &&
                conditionLabels.indexOf('Condition') !== -1 &&
                conditionLabels.indexOf('Condition notes') === -1 &&
                sizeLabels.indexOf('Original size') !== -1 &&
                sizeLabels.indexOf('Modern size equivalent') === -1 &&
                attributeLabels.indexOf('Brand') === -1 &&
                !isVisible(document, '.product-measurements'));
        } else if (scenarioId === 'no-optional-information') {
            check('Información opcional y galería vacías ocultas',
                galleryPhotos.length === 0 &&
                !isVisible(document, '.product-gallery') &&
                !isVisible(document, '#product-description') &&
                !isVisible(document, '#product-vintage-details') &&
                !isVisible(document, '#product-attributes') &&
                !isVisible(document, '#product-sizes') &&
                !isVisible(document, '.product-measurements') &&
                availability.hidden && action.hidden &&
                !questionTrigger.hidden);
        }

        return {
            passed: checks.every(function(item) {
                return item.passed;
            }),
            checks: checks,
            catalogUnchanged: originalProductsUnchanged
        };
    }

    function renderScenario(scenarioId, updateStatus) {
        const fixture = createFixture(scenarioId);

        resetQuestionForm();
        frameWindow.renderProductPage(fixture);
        scenarioNote.textContent = scenarioNotes[scenarioId];
        const result = verifyScenario(scenarioId, fixture);

        if (updateStatus) {
            setStatus(
                result.passed
                    ? 'Escenario renderizado y verificado: ' + scenarioSelect.options[scenarioSelect.selectedIndex].text
                    : 'El escenario necesita revisión: ' + scenarioSelect.options[scenarioSelect.selectedIndex].text,
                result.passed ? 'success' : 'error'
            );
        }

        return result;
    }

    function displayResults(results) {
        scenarioResults.replaceChildren();

        results.forEach(function(result) {
            const item = document.createElement('li');
            const checkDetails = result.checks.map(function(check) {
                return (check.passed ? '✓ ' : '✗ ') + check.label;
            }).join('; ');
            item.textContent = result.title + ': ' +
                (result.passed ? 'PASS' : 'FAIL') + ' — ' + checkDetails;
            item.dataset.state = result.passed ? 'success' : 'error';
            scenarioResults.append(item);
        });

        const catalogUnchanged = results.every(function(result) {
            return result.catalogUnchanged;
        });
        const catalogResult = document.createElement('li');
        catalogResult.textContent = 'Catálogo original: ' +
            (catalogUnchanged ? 'sin cambios' : 'se detectaron cambios');
        catalogResult.dataset.state = catalogUnchanged ? 'success' : 'error';
        scenarioResults.append(catalogResult);

        const noFrameErrors = frameErrors.length === 0;
        const errorResult = document.createElement('li');
        errorResult.textContent = noFrameErrors
            ? 'Errores JavaScript del iframe durante las pruebas: ninguno detectado.'
            : 'Errores JavaScript del iframe: ' + frameErrors.join(' | ');
        errorResult.dataset.state = noFrameErrors ? 'success' : 'error';
        scenarioResults.append(errorResult);
    }

    async function runAllScenarios() {
        const selectedScenario = scenarioSelect.value;
        const results = [];

        runAllButton.disabled = true;
        scenarioSelect.disabled = true;
        scenarioResults.replaceChildren();
        setStatus('Ejecutando los seis escenarios en el mismo iframe...', '');

        Object.keys(scenarioNotes).forEach(function(scenarioId) {
            try {
                const result = renderScenario(scenarioId, false);
                results.push({
                    title: scenarioNotes[scenarioId],
                    passed: result.passed,
                    checks: result.checks,
                    catalogUnchanged: result.catalogUnchanged
                });
            } catch (error) {
                results.push({
                    title: scenarioNotes[scenarioId],
                    passed: false,
                    checks: [{ label: error.message, passed: false }],
                    catalogUnchanged:
                        JSON.stringify(frameWindow.productCatalog.products) === originalProductsSnapshot
                });
            }
        });

        try {
            const selectedResult = renderScenario(selectedScenario, false);
            if (!selectedResult.passed) {
                setStatus('El escenario seleccionado no superó todas las comprobaciones.', 'error');
            }
        } catch (error) {
            setStatus('Error al restaurar el escenario seleccionado: ' + error.message, 'error');
        }

        displayResults(results);
        const allPassed = results.every(function(result) {
            return result.passed;
        }) && frameErrors.length === 0;
        setStatus(
            allPassed
                ? 'Batería terminada: los seis escenarios pasaron; catálogo original intacto.'
                : 'Batería terminada con fallos. Revisa el detalle de cada escenario.',
            allPassed ? 'success' : 'error'
        );
        runAllButton.disabled = false;
        scenarioSelect.disabled = false;
    }

    function initializeFrame() {
        try {
            frameWindow = frame.contentWindow;

            if (!frameWindow.productCatalog ||
                !Array.isArray(frameWindow.productCatalog.products) ||
                typeof frameWindow.renderProductPage !== 'function') {
                throw new Error('No se encontró el catálogo o window.renderProductPage() en la ficha.');
            }

            originalProductsSnapshot = JSON.stringify(frameWindow.productCatalog.products);
            frameErrors = [];
            frameWindow.addEventListener('error', function(event) {
                frameErrors.push(event.message || 'Error sin mensaje');
            });
            frameWindow.addEventListener('unhandledrejection', function(event) {
                frameErrors.push(String(event.reason || 'Promesa rechazada sin detalle'));
            });

            renderScenario('available-complete', false);
            scenarioSelect.value = 'available-complete';
            scenarioSelect.disabled = false;
            runAllButton.disabled = false;
            frame.classList.add('is-ready');
            setStatus('Ficha lista. Selecciona un escenario o ejecuta la batería completa.', 'success');
        } catch (error) {
            setStatus(
                'No se pudo iniciar el Testing Lab: ' + error.message +
                ' Sirve el repositorio mediante HTTP local para que el harness y el iframe compartan origen.',
                'error'
            );
        }
    }

    scenarioSelect.addEventListener('change', function() {
        scenarioResults.replaceChildren();

        try {
            const result = renderScenario(scenarioSelect.value, true);
            if (!result.passed) {
                displayResults([{
                    title: scenarioNotes[scenarioSelect.value],
                    passed: false,
                    checks: result.checks,
                    catalogUnchanged: result.catalogUnchanged
                }]);
            }
        } catch (error) {
            setStatus('No se pudo renderizar el escenario: ' + error.message, 'error');
        }
    });

    runAllButton.addEventListener('click', runAllScenarios);
    frame.addEventListener('load', initializeFrame, { once: true });
    frame.src = '../product.html?id=pv-003';
})();
