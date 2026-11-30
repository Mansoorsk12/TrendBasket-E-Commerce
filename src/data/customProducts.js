/**
 * Add your custom products here in VS Code and save the file.
 * Every product you add to CUSTOM_PRODUCTS will automatically appear on:
 *  - Home page ("Featured Products" when featured is true or omitted)
 *  - Categories page (including auto-generated category tabs & dropdowns)
 *  - Search bar, Product Details, Wishlist, Cart, and Ordered Products
 *
 * All prices are in Indian Rupees (INR / ₹).
 *
 * Example product object (uncomment or copy & paste inside the array):
 *
 * {
 *   id: 1001,
 *   name: 'Minimalist Leather Tote Bag',
 *   price: 2499,
 *   category: 'Fashion',
 *   brand: 'TrendBasket Studio',
 *   description: 'Handcrafted everyday leather tote with padded laptop sleeve.',
 *   image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80',
 *   stock: 15,
 *   rating: 4.8,
 *   featured: true,
 * },
 */

export const CUSTOM_PRODUCTS = [
    {
        id: 21,
        name: 'Apple iPhone 17 Pro - Cosmic Orange',
        description:
            'Apple iPhone 17 Pro with stunning Cosmic Orange finish, A19 Pro chip, advanced 48MP camera system, and premium performance.',
        price: 127900,
        image: 'https://www.apple.com/newsroom/images/2025/09/apple-unveils-iphone-17-pro-and-iphone-17-pro-max/article/Apple-iPhone-17-Pro-cosmic-orange-250909_inline.jpg.large.jpg',
        visualType: 'iphone',
        category: 'Electronics',
        rating: 4.9,
        stock: 50,
        featured: true,
    },
];
