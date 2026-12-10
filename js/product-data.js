/*	Contiene los siete productos ficticios y sus datos. */

window.productCatalog = {
    products: [
        {
            id: 'pv-001',
            published: false,
            featuredOnHome: false,
            publishedAt: null,
            name: 'Burgundy Tote Bag',
            price: 50,
            originalPrice: null,
            currency: 'USD',
            categories: ['new-arrivals', 'accessories'],
            catalogImage: {
                src: 'img/purses.jpeg',
                alt: 'Burgundy tote bag displayed with a black purse and accessories',
                width: 1536,
                height: 2048
            },
            photos: [],
            description: '',
            brand: null,
            color: null,
            material: null,
            era: null,
            madeIn: null,
            size: null,
            measurements: [],
            condition: null,
            conditionNotes: null,
            availability: null,
            relatedProducts: []
        },
        {
            id: 'pv-002',
            published: false,
            featuredOnHome: false,
            publishedAt: null,
            name: 'Assorted Vintage Shoes',
            price: 85,
            originalPrice: null,
            currency: 'USD',
            categories: ['new-arrivals', 'shoes'],
            catalogImage: {
                src: 'img/shoes.jpeg',
                alt: 'Assorted vintage shoes arranged on a table',
                width: 1536,
                height: 2048
            },
            photos: [],
            description: '',
            brand: null,
            color: null,
            material: null,
            era: null,
            madeIn: null,
            size: null,
            measurements: [],
            condition: null,
            conditionNotes: null,
            availability: null,
            relatedProducts: []
        },
        {
            id: 'pv-003',
            published: false,
            featuredOnHome: false,
            publishedAt: null,
            name: 'Printed Short-Sleeve Blouse',
            price: 58,
            originalPrice: null,
            currency: 'USD',
            categories: ['tops'],
            catalogImage: {
                src: 'img/blusa-satinada-anos90-5-scaled.jpg',
                alt: 'Person wearing a short-sleeve blouse with a colorful abstract print',
                loading: 'lazy'
            },
            photos: [
                {
                    src: 'img/blusa-satinada-anos90-5-scaled.jpg',
                    alt: 'Model wearing a white short-sleeve blouse with a colorful abstract print'
                }
            ],
            description: 'A lively vintage blouse with a relaxed, easy drape and a playful abstract print in vivid pink, teal, mustard, and lavender over a soft ivory ground. Finished with a classic button front, open collar, and front patch pockets, it brings an artful 1990s touch to everyday looks.',
            brand: 'Unbranded',
            color: 'Ivory with multicolor abstract print',
            material: 'Lightweight polyester',
            era: '1990s',
            madeIn: 'United States',
            size: 'Vintage 12',
            modernSize: 'L',
            measurements: [
                { label: 'Chest (pit to pit)', inches: 22 },
                { label: 'Shoulders', inches: 16.5 },
                { label: 'Sleeve length', inches: 8.5 },
                { label: 'Length', inches: 25 }
            ],
            condition: 'Very good',
            conditionNotes: 'No visible stains or holes; light signs of wear consistent with age.',
            availability: 'available',
            relatedProducts: ['pv-001', 'pv-002']
        },
        {
            id: 'pv-004',
            published: false,
            featuredOnHome: false,
            publishedAt: null,
            name: 'Embroidered Knit Sweater',
            price: 68,
            originalPrice: null,
            currency: 'USD',
            categories: ['sweaters'],
            catalogImage: {
                src: 'img/Tiendas-segunda-mano-y-vintage-Sevilla-1024x683.jpg',
                alt: 'Embroidered sweater displayed on a rack beneath a vintage sign',
                loading: 'lazy'
            },
            photos: [],
            description: '',
            brand: null,
            color: null,
            material: null,
            era: null,
            madeIn: null,
            size: null,
            measurements: [],
            condition: null,
            conditionNotes: null,
            availability: null,
            relatedProducts: []
        },
        {
            id: 'pv-005',
            published: false,
            featuredOnHome: false,
            publishedAt: null,
            name: 'Light Floral Dress',
            price: 78,
            originalPrice: null,
            currency: 'USD',
            categories: ['dresses'],
            catalogImage: {
                src: 'https://images.unsplash.com/photo-1557771551-634f8d68b0a5?w=600&h=800&fit=crop',
                alt: 'Woman wearing a light floral dress outdoors',
                loading: 'lazy'
            },
            photos: [],
            description: '',
            brand: null,
            color: null,
            material: null,
            era: null,
            madeIn: null,
            size: null,
            measurements: [],
            condition: null,
            conditionNotes: null,
            availability: null,
            relatedProducts: []
        },
        {
            id: 'pv-006',
            published: false,
            featuredOnHome: false,
            publishedAt: null,
            name: 'Vintage Jacket Edit',
            price: 95,
            originalPrice: null,
            currency: 'USD',
            categories: ['jackets-coats'],
            catalogImage: {
                src: 'img/hanger2.jpeg',
                alt: 'Jackets and other garments hanging on a rack',
                width: 1536,
                height: 2048,
                loading: 'lazy'
            },
            photos: [
                {
                    src: 'img/hanger2.jpeg',
                    alt: 'Vintage jackets displayed on a clothing rack'
                },
                {
                    src: 'img/hanger.jpeg',
                    alt: 'Vintage outerwear hanging on a clothing rack'
                },
                {
                    src: 'img/pexels-brandon-retratos-768594541-35035639.jpg',
                    alt: 'Model wearing a black leather jacket on a city street'
                }
            ],
            description: '',
            brand: null,
            color: null,
            material: null,
            era: null,
            madeIn: null,
            size: null,
            measurements: [],
            condition: null,
            conditionNotes: null,
            availability: null,
            relatedProducts: []
        },
        {
            id: 'pv-007',
            published: false,
            featuredOnHome: false,
            publishedAt: null,
            name: 'Vintage Skirt',
            price: 75,
            originalPrice: null,
            currency: 'USD',
            categories: ['bottoms'],
            catalogImage: {
                src: 'img/bagpark.jpeg',
                alt: 'Person wearing a light skirt while carrying vintage garments',
                width: 1070,
                height: 1427,
                loading: 'lazy'
            },
            photos: [],
            description: '',
            brand: null,
            color: null,
            material: null,
            era: null,
            madeIn: null,
            size: null,
            measurements: [],
            condition: null,
            conditionNotes: null,
            availability: null,
            relatedProducts: []
        }
    ],
    categories: [
        { id: 'new-arrivals', label: 'New Arrivals' },
        { id: 'tops', label: 'Tops' },
        { id: 'sweaters', label: 'Sweaters' },
        { id: 'dresses', label: 'Dresses' },
        { id: 'jackets-coats', label: 'Outerwear' },
        { id: 'bottoms', label: 'Bottoms' },
        { id: 'shoes', label: 'Shoes' },
        { id: 'accessories', label: 'Accessories' }
    ],
    unidentifiedNewArrivals: [
        {
            image: {
                src: 'img/pexels-brandon-retratos-768594541-35035639.jpg',
                alt: 'Model wearing a black leather jacket and skirt on a city street',
                width: 2099,
                height: 4000,
                loading: 'lazy'
            },
            name: 'Product details coming soon',
            priceLabel: 'Price coming soon'
        },
        {
            image: {
                src: 'img/pexels-brandon-retratos-768594541-36152612.jpg',
                alt: 'Model wearing a white top, patterned scarf, and jeans',
                width: 2250,
                height: 4000,
                loading: 'lazy'
            },
            name: 'Product details coming soon',
            priceLabel: 'Price coming soon'
        },
        {
            image: {
                src: 'img/pexels-carrverg-27082482.jpg',
                alt: 'Model wearing a red hat, white blouse, and burgundy trousers',
                width: 2768,
                height: 4920,
                loading: 'lazy'
            },
            name: 'Product details coming soon',
            priceLabel: 'Price coming soon'
        }
    ]
};
