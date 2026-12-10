(function() {
    const section = document.querySelector('.new-arrivals');
    const productGrid = document.getElementById('home-featured-products');

    function hasText(value) {
        return typeof value === 'string' && value.trim().length > 0;
    }

    function isValidPublishedAt(value) {
        if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
            return false;
        }

        const date = new Date(value + 'T00:00:00.000Z');
        return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
    }

    function getProductIssues(product, catalog) {
        const issues = [];
        const pricePresentation = window.productUtils.getPricePresentation(
            product.price,
            product.originalPrice,
            product.currency
        );

        if (!hasText(product.name)) {
            issues.push('name is missing');
        }
        if (pricePresentation.currentPrice === null) {
            issues.push('price or currency is invalid');
        }
        if (!product.catalogImage || !hasText(product.catalogImage.src) ||
            !hasText(product.catalogImage.alt)) {
            issues.push('catalog image source or alt text is missing');
        }
        if (!hasText(product.description)) {
            issues.push('description is missing');
        }
        if (!hasText(product.condition)) {
            issues.push('condition is missing');
        }
        if (product.availability !== 'available' && product.availability !== 'soldOut') {
            issues.push('availability is missing or invalid');
        }
        if (!Array.isArray(product.photos) || !product.photos.length ||
            product.photos.some(function(photo) {
                return !photo || !hasText(photo.src) || !hasText(photo.alt);
            })) {
            issues.push('verified product photos are missing or incomplete');
        }
        if (!Array.isArray(product.categories) || !product.categories.length ||
            !catalog.categories.some(function(category) {
                return category.id === product.categories[0];
            })) {
            issues.push('a valid primary category is missing');
        }
        if (!Array.isArray(product.measurements) || !Array.isArray(product.relatedProducts)) {
            issues.push('product detail data is incomplete');
        }
        if (product.publishedAt !== null && product.publishedAt !== undefined &&
            !isValidPublishedAt(product.publishedAt)) {
            issues.push('publishedAt must be a valid YYYY-MM-DD date');
        }

        return issues;
    }

    function createProductCard(product, formattedPrice) {
        const article = document.createElement('article');
        const link = document.createElement('a');
        const imageContainer = document.createElement('div');
        const image = document.createElement('img');
        const title = document.createElement('h3');
        const price = document.createElement('p');

        article.className = 'products';
        link.href = 'product.html?id=' + encodeURIComponent(product.id);
        link.setAttribute('aria-label', 'View ' + product.name.trim() + ' product details');
        imageContainer.className = 'product-img';
        image.src = product.catalogImage.src.trim();
        image.alt = product.catalogImage.alt.trim();
        image.loading = product.catalogImage.loading || 'lazy';

        if (product.catalogImage.width) {
            image.width = product.catalogImage.width;
        }
        if (product.catalogImage.height) {
            image.height = product.catalogImage.height;
        }

        imageContainer.append(image);
        link.append(imageContainer);

        const metadata = [
            hasText(product.era) ? product.era.trim() : '',
            hasText(product.madeIn) ? 'Made in ' + product.madeIn.trim() : ''
        ].filter(Boolean);
        if (metadata.length) {
            const details = document.createElement('p');
            details.className = 'product-arrivals';
            details.textContent = metadata.join(' · ');
            link.append(details);
        }

        title.textContent = product.name.trim();
        price.className = 'price-product';
        price.textContent = formattedPrice;
        link.append(title, price);
        article.append(link);

        return article;
    }

    function renderHomeFeaturedProducts() {
        const catalog = window.productCatalog;
        if (!catalog || !Array.isArray(catalog.products) ||
            !Array.isArray(catalog.categories) || !productGrid || !section) {
            throw new Error('Home featured products require a valid product catalog and Home section.');
        }

        productGrid.replaceChildren();

        const idError = window.productUtils.getProductIdError(catalog.products);
        if (idError) {
            section.hidden = true;
            console.error('Home featured products were not rendered: ' + idError);
            return;
        }

        const selectedProducts = [];
        catalog.products.forEach(function(product) {
            if (!product || product.featuredOnHome !== true) {
                return;
            }
            if (product.published !== true) {
                console.warn(
                    'Home featured product "' + (product.id || 'unknown') +
                    '" was skipped because it is not published.'
                );
                return;
            }

            const issues = getProductIssues(product, catalog);
            if (issues.length) {
                console.warn(
                    'Home featured product "' + product.id +
                    '" was skipped: ' + issues.join('; ') + '.'
                );
                return;
            }

            selectedProducts.push({
                product: product,
                formattedPrice: window.productUtils.getPricePresentation(
                    product.price,
                    product.originalPrice,
                    product.currency
                ).currentPrice
            });
        });

        if (selectedProducts.length > 4) {
            console.warn(
                'More than four valid products are selected for Home. ' +
                'Showing the first four in product catalog order.'
            );
        }

        selectedProducts.slice(0, 4).forEach(function(item) {
            productGrid.append(createProductCard(item.product, item.formattedPrice));
        });
        section.hidden = productGrid.childElementCount === 0;
    }

    window.renderHomeFeaturedProducts = renderHomeFeaturedProducts;
    renderHomeFeaturedProducts();
})();
