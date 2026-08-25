// Mirrors the `menu_items` table.
// Prices are in PKR. This is STARTER content standing in for the real
// menu — swap names, descriptions, prices, and images for the real
// menu before launch. Pizza sizes follow the brief's Regular/Large/
// X-Large variant structure; non-pizza items use a flat price.

export const menuItems = [
  // Classic Pizzas
  {
    id: 'itm-classic-chicken-tikka',
    categoryId: 'cat-classic-pizzas',
    name: 'Chicken Tikka Pizza',
    description: 'Marinated chicken tikka, onions, and green peppers over a tandoori-spiced tomato base.',
    image: '/images/menu/chicken-tikka-pizza.jpg',
    isBestseller: true,
    status: 'active',
    basePrice: 799,
    sizes: [
      { id: 'regular', label: 'Regular', priceDelta: 0 },
      { id: 'large', label: 'Large', priceDelta: 400 },
      { id: 'xlarge', label: 'X-Large', priceDelta: 750 },
    ],
  },
  {
    id: 'itm-classic-fajita',
    categoryId: 'cat-classic-pizzas',
    name: 'Chicken Fajita Pizza',
    description: 'Grilled fajita chicken, bell peppers, and red onion with a smoky chipotle drizzle.',
    image: '/images/menu/chicken-fajita-pizza.jpg',
    isBestseller: false,
    status: 'active',
    basePrice: 799,
    sizes: [
      { id: 'regular', label: 'Regular', priceDelta: 0 },
      { id: 'large', label: 'Large', priceDelta: 400 },
      { id: 'xlarge', label: 'X-Large', priceDelta: 750 },
    ],
  },
  {
    id: 'itm-classic-margherita',
    categoryId: 'cat-classic-pizzas',
    name: 'Margherita Pizza',
    description: 'San Marzano tomato sauce, fresh mozzarella, and basil on a hand-stretched crust.',
    image: '/images/menu/margherita-pizza.jpg',
    isBestseller: false,
    status: 'active',
    basePrice: 699,
    sizes: [
      { id: 'regular', label: 'Regular', priceDelta: 0 },
      { id: 'large', label: 'Large', priceDelta: 400 },
      { id: 'xlarge', label: 'X-Large', priceDelta: 750 },
    ],
  },

  // Special Pizzas
  {
    id: 'itm-special-behari-boti',
    categoryId: 'cat-special-pizzas',
    name: 'Behari Boti Pizza',
    description: 'Char-grilled behari boti, sautéed onions, and mint chutney swirl on a spiced base.',
    image: '/images/menu/behari-boti-pizza.jpg',
    isBestseller: true,
    status: 'active',
    basePrice: 949,
    sizes: [
      { id: 'regular', label: 'Regular', priceDelta: 0 },
      { id: 'large', label: 'Large', priceDelta: 450 },
      { id: 'xlarge', label: 'X-Large', priceDelta: 850 },
    ],
  },
  {
    id: 'itm-special-malai-boti',
    categoryId: 'cat-special-pizzas',
    name: 'Malai Boti Supreme',
    description: 'Creamy malai boti, jalapeños, and extra mozzarella with a garlic cream base.',
    image: '/images/menu/malai-boti-pizza.jpg',
    isBestseller: false,
    status: 'active',
    basePrice: 949,
    sizes: [
      { id: 'regular', label: 'Regular', priceDelta: 0 },
      { id: 'large', label: 'Large', priceDelta: 450 },
      { id: 'xlarge', label: 'X-Large', priceDelta: 850 },
    ],
  },

  // Crown Crust
  {
    id: 'itm-crown-cheese',
    categoryId: 'cat-crown-crust',
    name: 'Cheese Crown Crust',
    description: 'Classic toppings ringed by a golden crust crown stuffed with molten mozzarella.',
    image: '/images/menu/crown-crust-cheese.jpg',
    isBestseller: true,
    status: 'active',
    basePrice: 1099,
    sizes: [
      { id: 'regular', label: 'Regular', priceDelta: 0 },
      { id: 'large', label: 'Large', priceDelta: 450 },
      { id: 'xlarge', label: 'X-Large', priceDelta: 850 },
    ],
  },

  // Stuff Crust
  {
    id: 'itm-stuff-crust-chicken',
    categoryId: 'cat-stuff-crust',
    name: 'Chicken Stuff Crust',
    description: 'Chicken tikka pizza with a cheese-stuffed crust edge, baked until it pulls.',
    image: '/images/menu/stuff-crust-chicken.jpg',
    isBestseller: false,
    status: 'active',
    basePrice: 999,
    sizes: [
      { id: 'regular', label: 'Regular', priceDelta: 0 },
      { id: 'large', label: 'Large', priceDelta: 450 },
      { id: 'xlarge', label: 'X-Large', priceDelta: 850 },
    ],
  },

  // Starters
  {
    id: 'itm-starter-garlic-bread',
    categoryId: 'cat-starters',
    name: 'Cheese Garlic Bread',
    description: 'Toasted garlic bread loaded with mozzarella and oregano.',
    image: '/images/menu/garlic-bread.jpg',
    isBestseller: true,
    status: 'active',
    basePrice: 399,
  },
  {
    id: 'itm-starter-nuggets',
    categoryId: 'cat-starters',
    name: 'Chicken Nuggets (6 pcs)',
    description: 'Golden-fried chicken nuggets served with a dip of your choice.',
    image: '/images/menu/chicken-nuggets.jpg',
    isBestseller: false,
    status: 'active',
    basePrice: 449,
  },

  // Crunchy Chicken
  {
    id: 'itm-crunchy-wings',
    categoryId: 'cat-crunchy-chicken',
    name: 'Crunchy Hot Wings (6 pcs)',
    description: 'Double-fried wings tossed in a peri-peri glaze.',
    image: '/images/menu/hot-wings.jpg',
    isBestseller: true,
    status: 'active',
    basePrice: 549,
  },

  // Pastas
  {
    id: 'itm-pasta-alfredo',
    categoryId: 'cat-pastas',
    name: 'Chicken Alfredo Pasta',
    description: 'Penne tossed in a creamy alfredo sauce with grilled chicken strips.',
    image: '/images/menu/alfredo-pasta.jpg',
    isBestseller: false,
    status: 'active',
    basePrice: 649,
  },

  // Fries Fiesta
  {
    id: 'itm-fries-loaded',
    categoryId: 'cat-fries-fiesta',
    name: 'Loaded Cheese Fries',
    description: 'Crispy fries topped with melted cheddar, jalapeños, and a smoky drizzle.',
    image: '/images/menu/loaded-fries.jpg',
    isBestseller: true,
    status: 'active',
    basePrice: 449,
  },

  // Sandwiches
  {
    id: 'itm-sandwich-club',
    categoryId: 'cat-sandwiches',
    name: 'Grilled Chicken Club',
    description: 'Triple-layer sandwich with grilled chicken, cheese, and house sauce.',
    image: '/images/menu/club-sandwich.jpg',
    isBestseller: false,
    status: 'active',
    basePrice: 499,
  },

  // Deal Station
  {
    id: 'itm-deal-solo',
    categoryId: 'cat-deal-station',
    name: 'Solo Deal',
    description: '1 Regular pizza + 1 can of drink — built for a solo craving.',
    image: '/images/menu/solo-deal.jpg',
    isBestseller: true,
    status: 'active',
    basePrice: 899,
  },
  {
    id: 'itm-deal-family',
    categoryId: 'cat-deal-station',
    name: 'Family Deal',
    description: '2 Large pizzas + garlic bread + 1.5L drink — feeds 4-5.',
    image: '/images/menu/family-deal.jpg',
    isBestseller: true,
    status: 'active',
    basePrice: 2799,
  },

  // Platters
  {
    id: 'itm-platter-grand',
    categoryId: 'cat-platters',
    name: 'Grand Platter',
    description: 'Wings, nuggets, fries, and a dip trio — built for sharing.',
    image: '/images/menu/grand-platter.jpg',
    isBestseller: false,
    status: 'active',
    basePrice: 1899,
  },

  // Specials
  {
    id: 'itm-special-of-the-house',
    categoryId: 'cat-specials',
    name: "Chef's Special Pizza",
    description: "Rotating chef special — ask in-store for today's build.",
    image: '/images/menu/chefs-special.jpg',
    isBestseller: false,
    status: 'active',
    basePrice: 999,
    sizes: [
      { id: 'regular', label: 'Regular', priceDelta: 0 },
      { id: 'large', label: 'Large', priceDelta: 450 },
      { id: 'xlarge', label: 'X-Large', priceDelta: 850 },
    ],
  },

  // Super Combos
  {
    id: 'itm-combo-duo',
    categoryId: 'cat-super-combos',
    name: 'Duo Combo',
    description: '1 Large pizza + 4 pc wings + 1L drink.',
    image: '/images/menu/duo-combo.jpg',
    isBestseller: true,
    status: 'active',
    basePrice: 2199,
  },

  // Fried Chicken
  {
    id: 'itm-fried-bucket',
    categoryId: 'cat-fried-chicken',
    name: 'Fried Chicken Bucket (8 pcs)',
    description: 'Crispy fried chicken, hand-breaded and double-fried for crunch.',
    image: '/images/menu/fried-chicken-bucket.jpg',
    isBestseller: true,
    status: 'active',
    basePrice: 1699,
  },

  // Burger Zone
  {
    id: 'itm-burger-zinger',
    categoryId: 'cat-burger-zone',
    name: 'Zinger Burger',
    description: 'Crispy chicken fillet, lettuce, and mayo in a toasted bun.',
    image: '/images/menu/zinger-burger.jpg',
    isBestseller: true,
    status: 'active',
    basePrice: 459,
  },

  // Sides
  {
    id: 'itm-side-coleslaw',
    categoryId: 'cat-sides',
    name: 'Coleslaw',
    description: 'Crisp, creamy house-made coleslaw.',
    image: '/images/menu/coleslaw.jpg',
    isBestseller: false,
    status: 'active',
    basePrice: 199,
  },

  // Beverages
  {
    id: 'itm-bev-cola',
    categoryId: 'cat-beverages',
    name: 'Soft Drink (500ml)',
    description: 'Chilled regular or diet options available.',
    image: '/images/menu/soft-drink.jpg',
    isBestseller: false,
    status: 'active',
    basePrice: 150,
  },

  // Dips
  {
    id: 'itm-dip-garlic-mayo',
    categoryId: 'cat-dips',
    name: 'Garlic Mayo Dip',
    description: 'House-made roasted garlic mayo.',
    image: '/images/menu/garlic-dip.jpg',
    isBestseller: false,
    status: 'active',
    basePrice: 99,
  },

  // Extras / Toppings
  {
    id: 'itm-extra-cheese-item',
    categoryId: 'cat-extras-toppings',
    name: 'Extra Cheese Portion',
    description: 'Add-on mozzarella portion for any pizza.',
    image: '/images/menu/extra-cheese.jpg',
    isBestseller: false,
    status: 'active',
    basePrice: 149,
  },
]

export const getItemsByCategory = (categoryId) =>
  menuItems.filter((item) => item.categoryId === categoryId)

export const getBestsellers = () => menuItems.filter((item) => item.isBestseller)

export const getItemById = (id) => menuItems.find((item) => item.id === id)
