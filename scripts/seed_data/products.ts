import { faker } from "@faker-js/faker";

export const productsData = [
  // Electronics
  { name: "iPhone 16", categoryName: "Electronics" },
  { name: "Samsung Galaxy S25", categoryName: "Electronics" },
  { name: "MacBook Air M4", categoryName: "Electronics" },
  { name: "Dell XPS 15", categoryName: "Electronics" },
  { name: "Sony WH-1000XM5", categoryName: "Electronics" },
  { name: "Apple Watch Series 10", categoryName: "Electronics" },

  // Clothing
  { name: "Men's Cotton T-Shirt", categoryName: "Clothing" },
  { name: "Denim Jeans", categoryName: "Clothing" },
  { name: "Women's Summer Dress", categoryName: "Clothing" },
  { name: "Leather Jacket", categoryName: "Clothing" },
  { name: "Running Shoes", categoryName: "Clothing" },
  { name: "Winter Hoodie", categoryName: "Clothing" },

  // Furniture
  { name: "Ergonomic Office Chair", categoryName: "Furniture" },
  { name: "Wooden Dining Table", categoryName: "Furniture" },
  { name: "King Size Bed", categoryName: "Furniture" },
  { name: "Bookshelf", categoryName: "Furniture" },
  { name: "Study Desk", categoryName: "Furniture" },
  { name: "Three-Seater Sofa", categoryName: "Furniture" },

  // Books
  { name: "Atomic Habits", categoryName: "Books" },
  { name: "Clean Code", categoryName: "Books" },
  { name: "The Pragmatic Programmer", categoryName: "Books" },
  { name: "Deep Work", categoryName: "Books" },
  { name: "Designing Data-Intensive Applications", categoryName: "Books" },
  { name: "The Psychology of Money", categoryName: "Books" },

  // Home Appliances
  { name: "LG Microwave Oven", categoryName: "Home Appliances" },
  { name: "Philips Air Fryer", categoryName: "Home Appliances" },
  { name: "Samsung Refrigerator", categoryName: "Home Appliances" },
  { name: "Dyson Vacuum Cleaner", categoryName: "Home Appliances" },
  { name: "Coffee Maker", categoryName: "Home Appliances" },
  { name: "Washing Machine", categoryName: "Home Appliances" },
];

export function generateProducts() {
  return productsData.map((product) => ({
    ...product,
    description: faker.commerce.productDescription(),
  }));
}
