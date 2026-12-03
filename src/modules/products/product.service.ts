import { randomUUID } from "node:crypto";
import { Product } from "./product.types";

const products: Product[] = []; 


//1
export const getProducts = async (): Promise<Product[]> => {
  return products;
};


//2
export const createProduct = async (
  productData: Omit<Product, "id">,
): Promise<Product> => {
  const newProduct: Product = {
    id: randomUUID(),
    ...productData,
  };
  //   “This async function accepts product details without an ID, and eventually returns a complete Product.”
  products.push(newProduct);
  return newProduct;
};

//3
export  const getProductById = async (id:string):Promise<Product |undefined> => {
  return products.find((product) => product.id === id);
}

//4
export const updateProduct = async(id:string,product:Omit<Product,"id">):Promise<Product |undefined>  =>{
    //logic to update the product with the given id and new data
    const productIndex = products.findIndex((product)=> product.id === id);
    if(productIndex === -1 || !product){
        return undefined;
    }
    products[productIndex] = {id,...product};
    return products[productIndex];
    //this is used for put
}
//5
export const partialUpdateProduct = async(id:string,product:Partial<Omit<Product,"id">>):Promise<Product |undefined> =>{
    //logic to partially update the product with the given id and new data
    const productIndex = products.findIndex((product)=> product.id === id);
    if(productIndex === -1 || !product){
        return undefined;
    }
    products[productIndex] = {...products[productIndex],...product};
    return products[productIndex];
    //this is used for patch
}

//6
export const deleteProduct =  async(id:string):Promise<Product |undefined> =>{
    //logic to delete the product with the given id
    const productIndex = products.findIndex((product)=> product.id === id);
    if(productIndex === -1){
        return undefined;
    }
    const deletedProduct = products[productIndex];
    products.splice(productIndex,1);
    return deletedProduct;
}