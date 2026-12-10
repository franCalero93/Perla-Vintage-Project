(function() {
    const productCatalog = window.productCatalog;
    const productLayout = document.querySelector('.product-layout');
    const productNotFound = document.getElementById('product-not-found');
    const productErrorMessage = document.getElementById('product-error-message');
    const breadcrumbCategory = document.getElementById('product-breadcrumb-category');
    const productName = document.getElementById('product-name');
    const productPrice = document.getElementById('product-price');
    const comparePrice = document.getElementById('product-compare-price');
    const saleBadge = document.getElementById('product-sale-badge');
    const productAvailability = document.getElementById('product-availability');
    const productDescription = document.getElementById('product-description');
    const productAttributes = document.getElementById('product-attributes');
    const productVintageDetails = document.getElementById('product-vintage-details');
    const productCondition = document.getElementById('product-condition');
    const productSizes = document.getElementById('product-sizes');
    const productMeasurements = document.getElementById('product-measurements');
    const pendingMeasurements = document.getElementById('measurements-pending');
    const measurementsSection = document.querySelector('.product-measurements');
    const productAction = document.getElementById('product-action');
    const questionTrigger = document.getElementById('product-question-trigger');
    const questionDialog = document.getElementById('product-question-dialog');
    const questionClose = document.getElementById('product-question-close');
    const questionProduct = document.getElementById('product-question-product');
    const questionForm = document.getElementById('product-question-form');
    const questionName = document.getElementById('question-name');
    const questionEmail = document.getElementById('question-email');
    const questionMessage = document.getElementById('question-message');
    const questionStatus = document.getElementById('product-question-status');
    const questionSubmit = document.getElementById('product-question-submit');
    const questionFields = [
        {
            input: questionName,
            error: document.getElementById('question-name-error'),
            requiredMessage: 'Please enter your name.'
        },
        {
            input: questionEmail,
            error: document.getElementById('question-email-error'),
            requiredMessage: 'Please enter your email address.'
        },
        {
            input: questionMessage,
            error: document.getElementById('question-message-error'),
            requiredMessage: 'Please enter your question.'
        }
    ];
    const productGallery = document.querySelector('.product-gallery');
    const mainProductImage = document.getElementById('product-main-image');
    const productThumbnails = document.getElementById('product-thumbnails');
    const productImageAnnouncement = document.getElementById('product-image-announcement');
    const previousProductPhoto = document.getElementById('product-gallery-previous');
    const nextProductPhoto = document.getElementById('product-gallery-next');
    const relatedProducts = document.getElementById('related-products');
    const relatedProductsGrid = document.getElementById('related-products-grid');
    let activePhotos = [];
    let currentProductImageIndex = 0;

    function validateProduct(product) {
        if (!product || typeof product.name !== 'string' || !product.name.trim()) {
            throw new Error('Product data must include a name.');
        }
        if (product.availability !== null && product.availability !== undefined &&
            product.availability !== 'available' && product.availability !== 'soldOut') {
            throw new Error('Availability must be "available", "soldOut", or unset for draft data.');
        }
        if (!Array.isArray(product.photos) || !Array.isArray(product.measurements) ||
            !Array.isArray(product.relatedProducts) || !Array.isArray(product.categories)) {
            throw new Error('Product photos, measurements, and related products must be arrays.');
        }
        if (!product.categories.length || !productCatalog.categories.some(function(category) {
            return category.id === product.categories[0];
        })) {
            throw new Error('Product data must include a valid primary category.');
        }

        product.photos.forEach(function(photo) {
            if (!photo || typeof photo.src !== 'string' || !photo.src.trim()) {
                throw new Error('Each product photo must include a source path.');
            }
        });

        product.measurements.forEach(function(measurement) {
            const centimeters = measurement && Number(measurement.cm);
            const inches = measurement && Number(measurement.inches);
            const hasCentimeters = Number.isFinite(centimeters) && centimeters > 0;
            const hasInches = Number.isFinite(inches) && inches > 0;
            if (!measurement || typeof measurement.label !== 'string' ||
                !measurement.label.trim() ||
                (!hasCentimeters && !hasInches)) {
                throw new Error('Each measurement must include a label and a positive value in inches or centimeters.');
            }
        });

    }

    function renderPrice(product) {
        const pricing = document.getElementById('product-pricing');
        const pricePresentation = window.productUtils.getPricePresentation(
            product.price,
            product.originalPrice,
            product.currency
        );

        pricing.hidden = pricePresentation.currentPrice === null;
        productPrice.textContent = pricePresentation.currentPrice || '';
        comparePrice.hidden = !pricePresentation.isSale;
        saleBadge.hidden = !pricePresentation.isSale;

        if (pricePresentation.isSale) {
            comparePrice.textContent = pricePresentation.originalPrice;
            productPrice.classList.add('product-price-on-sale');
        } else {
            comparePrice.textContent = '';
            productPrice.classList.remove('product-price-on-sale');
        }
    }

    function renderAttributes(product) {
        productAttributes.replaceChildren();
        productCondition.replaceChildren();
        productSizes.replaceChildren();
        const fields = [
            ['Brand', product.brand],
            ['Material', product.material],
            ['Color', product.color],
            ['Era', product.era],
            ['Made in', product.madeIn]
        ];
        const conditionFields = [
            ['Condition', product.condition],
            ['Condition notes', product.conditionNotes]
        ];
        const sizeFields = [
            ['Original size', product.size],
            ['Modern size equivalent', product.modernSize]
        ];

        function appendFields(container, items) {
            items.forEach(function(field) {
                if (typeof field[1] !== 'string' || !field[1].trim()) {
                    return;
                }

                const row = document.createElement('div');
                const label = document.createElement('dt');
                const value = document.createElement('dd');
                label.textContent = field[0];
                value.textContent = field[1].trim();
                row.append(label, value);
                container.append(row);
            });
        }

        appendFields(productAttributes, fields);
        appendFields(productCondition, conditionFields);
        appendFields(productSizes, sizeFields);
        productAttributes.hidden = productAttributes.childElementCount === 0;
        productVintageDetails.hidden = productCondition.childElementCount === 0;
        productSizes.hidden = productSizes.childElementCount === 0;
    }

    function renderMeasurements(measurements) {
        productMeasurements.replaceChildren();

        measurements.forEach(function(measurement) {
            const row = document.createElement('div');
            const label = document.createElement('dt');
            const value = document.createElement('dd');
            const inchValue = Number(measurement.inches);
            const centimeterValue = Number(measurement.cm);
            const hasInches = Number.isFinite(inchValue) && inchValue > 0;
            const inches = hasInches
                ? String(inchValue)
                : (centimeterValue / 2.54).toFixed(1);
            const centimeters = hasInches
                ? (inchValue * 2.54).toFixed(1)
                : String(centimeterValue);

            label.textContent = measurement.label;
            value.textContent = hasInches
                ? inches + ' in | ' + centimeters + ' cm'
                : centimeters + ' cm (' + inches + ' in)';
            row.append(label, value);
            productMeasurements.append(row);
        });

        measurementsSection.hidden = measurements.length === 0;
        pendingMeasurements.hidden = true;
    }

    function showProductImage(index, announce) {
        currentProductImageIndex = index;
        const image = activePhotos[index];
        mainProductImage.src = image.src;
        const imageAlt = typeof image.alt === 'string' && image.alt.trim()
            ? image.alt.trim()
            : 'Photo of ' + productName.textContent;
        mainProductImage.alt = imageAlt;
        productImageAnnouncement.textContent = announce
            ? 'Image ' + (index + 1) + ' of ' + activePhotos.length +
                ' for ' + productName.textContent + ': ' + imageAlt
            : '';

        productThumbnails.querySelectorAll('.product-thumbnail').forEach(
            function(button, buttonIndex) {
                button.setAttribute('aria-pressed', String(buttonIndex === index));
            }
        );
    }

    function showAdjacentProductImage(direction) {
        if (!activePhotos.length) {
            return;
        }

        const nextIndex = (currentProductImageIndex + direction + activePhotos.length) % activePhotos.length;
        if (activePhotos.length < 2) {
            return;
        }
        showProductImage(nextIndex, true);
    }

    function renderPhotos(photos) {
        activePhotos = photos;
        currentProductImageIndex = 0;
        productThumbnails.replaceChildren();
        productGallery.hidden = photos.length === 0;
        productLayout.classList.toggle('product-layout-no-gallery', photos.length === 0);
        previousProductPhoto.hidden = photos.length < 2;
        nextProductPhoto.hidden = photos.length < 2;

        photos.forEach(function(image, index) {
            const thumbnail = document.createElement('button');
            const thumbnailImage = document.createElement('img');
            thumbnail.className = 'product-thumbnail';
            thumbnail.type = 'button';
            thumbnail.setAttribute(
                'aria-label',
                'View photo ' + (index + 1) + ' of ' + productName.textContent
            );
            thumbnail.setAttribute('aria-pressed', String(index === 0));
            thumbnailImage.src = image.src;
            thumbnailImage.alt = '';
            thumbnail.append(thumbnailImage);
            thumbnail.addEventListener('click', function() {
                showProductImage(index, true);
            });
            productThumbnails.append(thumbnail);
        });

        if (photos.length) {
            showProductImage(0, true);
        } else {
            productImageAnnouncement.textContent = '';
        }
    }

    function renderAvailability(availability) {
        const isAvailable = availability === 'available';
        const isSoldOut = availability === 'soldOut';
        const hasAvailability = isAvailable || isSoldOut;

        productAvailability.hidden = !hasAvailability;
        productAvailability.textContent = isAvailable ? 'Available' : 'Sold Out';
        productAction.hidden = !hasAvailability;
        productAction.textContent = 'ADD TO CART';
        productAction.disabled = !isAvailable;
        productAction.classList.toggle('product-action-sold-out', isSoldOut);
    }

    function clearQuestionErrors() {
        questionFields.forEach(function(field) {
            field.input.removeAttribute('aria-invalid');
            field.error.textContent = '';
        });
        questionStatus.hidden = true;
        questionStatus.textContent = '';
    }

    function closeQuestionDialog() {
        if (questionDialog.open) {
            questionDialog.close();
            questionTrigger.focus();
        }
    }

    questionTrigger.addEventListener('click', function() {
        clearQuestionErrors();
        questionForm.reset();
        questionProduct.textContent = productName.textContent;
        questionSubmit.hidden = false;
        questionDialog.showModal();
        questionName.focus();
    });

    questionClose.addEventListener('click', closeQuestionDialog);

    questionDialog.addEventListener('click', function(event) {
        if (event.target === questionDialog) {
            closeQuestionDialog();
        }
    });

    questionDialog.addEventListener('keydown', function(event) {
        if (event.key === 'Escape') {
            event.preventDefault();
            closeQuestionDialog();
        }
    });

    questionDialog.addEventListener('cancel', function(event) {
        event.preventDefault();
        closeQuestionDialog();
    });

    function isQuestionFieldValid(field) {
        const value = field.input.value.trim();
        if (!value) {
            return false;
        }

        if (field.input === questionEmail) {
            const emailInput = document.createElement('input');
            emailInput.type = 'email';
            emailInput.value = value;
            return emailInput.validity.valid;
        }

        return true;
    }

    questionFields.forEach(function(field) {
        field.input.addEventListener('input', function() {
            if (field.input.getAttribute('aria-invalid') !== 'true' ||
                !isQuestionFieldValid(field)) {
                return;
            }

            field.input.removeAttribute('aria-invalid');
            field.error.textContent = '';
        });
    });

    questionForm.addEventListener('submit', function(event) {
        event.preventDefault();
        clearQuestionErrors();

        questionFields.forEach(function(field) {
            field.input.value = field.input.value.trim();
        });

        let firstInvalidField = null;
        questionFields.forEach(function(field) {
            let errorMessage = '';
            if (!field.input.value) {
                errorMessage = field.requiredMessage;
            } else if (field.input === questionEmail && !field.input.validity.valid) {
                errorMessage = 'Please enter a valid email address.';
            }

            if (errorMessage) {
                field.input.setAttribute('aria-invalid', 'true');
                field.error.textContent = errorMessage;
                firstInvalidField = firstInvalidField || field.input;
            }
        });

        if (firstInvalidField) {
            firstInvalidField.focus();
            return;
        }

        questionForm.reset();
        questionStatus.textContent =
            'Your question has been prepared, but email delivery is not connected yet.';
        questionStatus.hidden = false;
        questionSubmit.hidden = true;
        questionStatus.focus();
    });

    function renderRelatedProducts(products) {
        relatedProductsGrid.replaceChildren();
        const seenIds = new Set();
        const validProducts = [];

        products.forEach(function(productId) {
            if (typeof productId !== 'string' || !productId.trim()) {
                console.warn('Product "' + productName.dataset.productId +
                    '" has an invalid related product ID; recommendation skipped.');
                return;
            }
            if (productId === productName.dataset.productId) {
                console.warn('Product "' + productId +
                    '" cannot recommend itself; recommendation skipped.');
                return;
            }
            if (seenIds.has(productId)) {
                console.warn('Product "' + productName.dataset.productId +
                    '" repeats related product ID "' + productId + '"; duplicate recommendation skipped.');
                return;
            }

            seenIds.add(productId);
            const product = productCatalog.products.find(function(item) {
                return item.id === productId;
            });

            if (!product) {
                console.warn('Product "' + productName.dataset.productId +
                    '" recommends unknown product ID "' + productId + '"; recommendation skipped.');
                return;
            }

            if (!product.catalogImage || !product.catalogImage.src) {
                console.warn('Related product "' + productId +
                    '" has no catalog image; recommendation skipped.');
                return;
            }

            validProducts.push(product);
        });

        validProducts.forEach(function(product) {
            const card = document.createElement('a');
            const image = document.createElement('img');
            const name = document.createElement('h3');
            const pricePresentation = window.productUtils.getPricePresentation(
                product.price,
                product.originalPrice,
                product.currency
            );

            card.className = 'related-product-card';
            card.href = 'product.html?id=' + encodeURIComponent(product.id);
            image.src = product.catalogImage.src;
            image.alt = product.catalogImage.alt || product.name;
            name.textContent = product.name;
            card.append(image, name);

            if (pricePresentation.currentPrice !== null) {
                const pricing = document.createElement('div');
                const price = document.createElement('p');

                pricing.className = 'related-product-pricing';
                price.className = 'product-price';
                price.textContent = pricePresentation.currentPrice;
                pricing.append(price);

                if (pricePresentation.isSale) {
                    const originalPrice = document.createElement('del');
                    const saleBadge = document.createElement('span');

                    originalPrice.className = 'product-compare-price';
                    originalPrice.textContent = pricePresentation.originalPrice;
                    saleBadge.className = 'product-sale-badge';
                    saleBadge.textContent = 'Sale';
                    pricing.append(originalPrice, saleBadge);
                }

                card.append(pricing);
            }

            relatedProductsGrid.append(card);
        });

        relatedProducts.hidden = validProducts.length === 0;
    }

    function renderProductPage(product) {
        validateProduct(product);
        productLayout.hidden = false;
        productNotFound.hidden = true;
        questionTrigger.hidden = false;
        productName.textContent = product.name;
        productName.dataset.productId = product.id;
        questionProduct.textContent = product.name;
        document.title = product.name + ' | Perla Vintage NYC';
        const category = productCatalog.categories.find(function(item) {
            return item.id === product.categories[0];
        });
        breadcrumbCategory.textContent = category.label;
        const description = typeof product.description === 'string'
            ? product.description.trim()
            : '';
        productDescription.textContent = description;
        productDescription.hidden = !description;
        renderPrice(product);
        renderAttributes(product);
        renderMeasurements(product.measurements);
        renderPhotos(product.photos);
        renderAvailability(product.availability);
        renderRelatedProducts(product.relatedProducts);
    }

    function showProductNotFound(message) {
        productLayout.hidden = true;
        relatedProducts.hidden = true;
        productNotFound.hidden = false;
        productErrorMessage.textContent = message;
        document.title = 'Product Not Found | Perla Vintage NYC';
    }

    previousProductPhoto.addEventListener('click', function() {
        showAdjacentProductImage(-1);
    });

    nextProductPhoto.addEventListener('click', function() {
        showAdjacentProductImage(1);
    });

    productGallery.addEventListener('keydown', function(event) {
        const target = event.target;
        if (productGallery.hidden || activePhotos.length < 2 ||
            !(target instanceof Element) ||
            target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])') ||
            !target.closest('#product-gallery-previous, #product-gallery-next, .product-thumbnail')) {
            return;
        }

        if (event.key === 'ArrowLeft') {
            event.preventDefault();
            showAdjacentProductImage(-1);
        } else if (event.key === 'ArrowRight') {
            event.preventDefault();
            showAdjacentProductImage(1);
        }
    });

    window.renderProductPage = renderProductPage;
    const productIdError = window.productUtils.getProductIdError(productCatalog.products);
    const requestedProductId = new URLSearchParams(window.location.search).get('id');
    const matchingProducts = productCatalog.products.filter(function(product) {
        return product && product.id === requestedProductId;
    });

    if (productIdError) {
        showProductNotFound('Product catalog data error: ' + productIdError);
        console.error('Product catalog data error: ' + productIdError);
    } else if (matchingProducts.length === 1) {
        try {
            renderProductPage(matchingProducts[0]);
        } catch (error) {
            if (!(error instanceof Error)) {
                throw error;
            }

            showProductNotFound('Product data error: ' + error.message);
            console.error('Product data error for "' + requestedProductId + '":', error);
        }
    } else if (requestedProductId) {
        showProductNotFound('The product "' + requestedProductId + '" could not be found.');
    } else {
        showProductNotFound('No product was specified.');
    }
})();
