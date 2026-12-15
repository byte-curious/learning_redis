const products = {
  1: { id: 1, name: "Mechanical Keyboard", price: 79 },
  2: { id: 2, name: "Noise-Cancelling Headphones", price: 199 },
  3: { id: 3, name: "Standing Desk", price: 349 },
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function getProductFromDb(id) {
  await sleep(500); // pretend the database is having a Monday
  return products[id] ?? null;
}

export async function updateProductPrice(id, price) {
  await sleep(500);
  const product = products[id];
  if (!product) return null;
  product.price = price;
  return product;
}
