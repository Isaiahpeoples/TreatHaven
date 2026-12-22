const PRODUCTS = [
  {
    id: "vanilla-cupcake",
    name: "Vanilla Cupcake",
    price: 2.99,
    unit: "each",
    category: "cupcakes",
    image: "./images/inventory-1.jpg",
    description:
      "A soft vanilla cupcake finished with a tall swirl of buttercream and a handful of sprinkles.",
  },
  {
    id: "chocolate-chip-cookies",
    name: "Chocolate Chip Cookies",
    price: 0.75,
    unit: "each",
    category: "cookies",
    image: "./images/inventory-2.jpg",
    description:
      "Bakery-style cookies with a crisp edge, a chewy center, and plenty of melted chocolate chips.",
  },
  {
    id: "sprinkled-donut",
    name: "Sprinkled Donut",
    price: 2.29,
    unit: "each",
    category: "donuts",
    image: "./images/inventory-3.jpg",
    description:
      "A yeast donut dipped in vanilla glaze and covered with rainbow sprinkles.",
  },
  {
    id: "vanilla-icing-cake",
    name: "Vanilla Icing Cake",
    price: 3.99,
    unit: "slice",
    category: "cakes",
    image: "./images/inventory-4.jpeg",
    description:
      "Three layers of vanilla sponge and whipped icing. Sold by the slice, with whole cakes available through catering.",
  },
  {
    id: "cinnamon-roll",
    name: "Cinnamon Roll",
    price: 2.49,
    unit: "each",
    category: "pastries",
    image: "./images/inventory-5.jpg",
    description:
      "A warm spiral of cinnamon sugar under a thin cream-cheese glaze.",
  },
  {
    id: "strawberry-poptart",
    name: "Strawberry Pop-Tart",
    price: 1.99,
    unit: "each",
    category: "pastries",
    image: "./images/inventory-6.jpg",
    description:
      "A flaky hand pie filled with strawberry jam and finished with a light sugar glaze.",
  },
  {
    id: "fudge-brownie",
    name: "Fudge Brownie",
    price: 2.99,
    unit: "each",
    category: "pastries",
    image: "./images/inventory-7.jpg",
    description:
      "A dense chocolate brownie with a shiny top and a ribbon of fudge.",
  },
  {
    id: "red-velvet-cupcake",
    name: "Red Velvet Cupcake",
    price: 2.99,
    unit: "each",
    category: "cupcakes",
    image: "./images/inventory-8.jpeg",
    description:
      "Cocoa-kissed red velvet cake topped with cream-cheese frosting and a few velvet crumbs.",
  },
  {
    id: "strawberry-filling-cake",
    name: "Strawberry Filling Cake",
    price: 3.99,
    unit: "slice",
    category: "cakes",
    image: "./images/inventory-9.jpg",
    description:
      "Vanilla layers, fresh strawberry filling, and a cloud of whipped cream. A Treat Haven favorite.",
  },
  {
    id: "chocolate-iced-donut",
    name: "Chocolate Iced Donut",
    price: 1.75,
    unit: "each",
    category: "donuts",
    image: "./images/inventory-10.jpeg",
    description:
      "A classic glazed donut coated in a smooth chocolate icing.",
  },
  {
    id: "vanilla-cake-pops",
    name: "Vanilla Cake Pops",
    price: 3.25,
    unit: "each",
    category: "pastries",
    image: "./images/inventory-11.jpg",
    description:
      "Bite-size vanilla cake truffles on a stick, dipped and ready for a party box.",
  },
  {
    id: "apple-pie",
    name: "Old-Fashioned Apple Pie",
    price: 3.99,
    unit: "slice",
    category: "pastries",
    image: "./images/inventory-12.jpg",
    description:
      "Tart apples, warm spice, and a butter crust. Sold by the slice.",
  },
];

const CATEGORIES = [
  { id: "all", label: "All" },
  { id: "cakes", label: "Cakes" },
  { id: "cupcakes", label: "Cupcakes" },
  { id: "cookies", label: "Cookies" },
  { id: "donuts", label: "Donuts" },
  { id: "pastries", label: "Pastries" },
];

function getProduct(id) {
  return PRODUCTS.find((product) => product.id === id);
}

function formatMoney(amount) {
  return amount.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  });
}

function formatPrice(product) {
  const label = product.unit === "slice" ? "per slice" : "each";
  return `${formatMoney(product.price)} ${label}`;
}
