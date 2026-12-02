const HERO_IMAGE = '/menu/inasal.webp'

function iso(daysAgo = 0, minutesAgo = 0) {
  return new Date(Date.now() - daysAgo * 86400000 - minutesAgo * 60000).toISOString()
}

const users = [
  {
    id: 'u-admin',
    name: 'Ana Reyes',
    email: 'admin@fos.ph',
    phone: '09171234567',
    address: 'fos. kitchen, Bagtas, Tanza, Cavite',
    role: 'admin',
    password: 'admin123',
    createdAt: iso(120),
  },
  {
    id: 'u-maria',
    name: 'Maria Santos',
    email: 'maria@fos.ph',
    phone: '09181234567',
    address: 'Blk 4 Lot 12, Brgy. Biwas, Tanza, Cavite',
    role: 'customer',
    password: 'customer123',
    createdAt: iso(64),
  },
  {
    id: 'u-jose',
    name: 'Jose Dela Cruz',
    email: 'jose@fos.ph',
    phone: '09191234567',
    address: '22 Rizal Street, Brgy. Poblacion, Tanza, Cavite',
    role: 'customer',
    password: 'customer123',
    createdAt: iso(38),
  },
]

const categories = [
  {
    id: 'c-starters',
    name: 'Starters',
    description: 'Small plates to open the meal — crisp, shareable, and best while hot.',
    createdAt: iso(120),
  },
  {
    id: 'c-rice-grills',
    name: 'Rice & Grills',
    description: 'Charcoal-grilled mains and rice bowls built for a full meal.',
    createdAt: iso(120),
  },
  {
    id: 'c-noodles',
    name: 'Noodles',
    description: 'Pancit and baked pasta for the table, from quick bowls to party trays.',
    createdAt: iso(120),
  },
  {
    id: 'c-desserts',
    name: 'Desserts',
    description: 'Cold, sweet endings — the ones worth leaving room for.',
    createdAt: iso(120),
  },
  {
    id: 'c-drinks',
    name: 'Drinks',
    description: 'Calamansi, sago, and cold house pours made to order.',
    createdAt: iso(120),
  },
]

const menu = [
  {
    id: 'm-01',
    name: 'Lumpia Shanghai',
    slug: 'lumpia-shanghai',
    description:
      'Twelve crisp pork lumpia rolled thin, fried to a shatter, with sweet chili dip on the side.',
    price: 185,
    category: 'Starters',
    image: '/menu/shanghai.webp',
    tags: ['crispy', 'pork', 'shareable'],
    available: true,
    stock: 24,
    prepMinutes: 12,
    featured: false,
  },
  {
    id: 'm-02',
    name: 'Crispy Calamari',
    slug: 'crispy-calamari',
    description:
      'Squid rings in a light batter, dusted with calamansi salt and served with garlic aioli.',
    price: 245,
    category: 'Starters',
    image: '/menu/calamari.webp',
    tags: ['seafood', 'crispy'],
    available: true,
    stock: 15,
    prepMinutes: 15,
    featured: false,
  },
  {
    id: 'm-03',
    name: 'Chicken Inasal',
    slug: 'chicken-inasal',
    description:
      'Annatto and lemongrass chicken thigh grilled over charcoal, with garlic rice and sinamak.',
    price: 325,
    category: 'Rice & Grills',
    image: '/menu/inasal.webp',
    tags: ['grilled', 'chicken', 'rice'],
    available: true,
    stock: 18,
    prepMinutes: 25,
    featured: true,
  },
  {
    id: 'm-04',
    name: 'Beef Tapa Rice',
    slug: 'beef-tapa-rice',
    description:
      'Cured beef sirloin seared hard, served with garlic rice, salted egg, and tomato relish.',
    price: 285,
    category: 'Rice & Grills',
    image: '/menu/tapa.jpg',
    tags: ['beef', 'all-day', 'garlic rice'],
    available: true,
    stock: 20,
    prepMinutes: 20,
    featured: false,
  },
  {
    id: 'm-05',
    name: 'Lechon Kawali Plate',
    slug: 'lechon-kawali-plate',
    description:
      'Pork belly boiled then fried until the skin crackles, with liver sauce and pickled papaya.',
    price: 355,
    category: 'Rice & Grills',
    image: '/menu/kawali.webp',
    tags: ['pork', 'crispy', 'rice'],
    available: true,
    stock: 10,
    prepMinutes: 25,
    featured: true,
  },
  {
    id: 'm-06',
    name: 'Chicken Adobo Bowl',
    slug: 'chicken-adobo-bowl',
    description:
      'Slow-braised chicken in soy, vinegar, and bay leaf, reduced to a glossy sauce over rice.',
    price: 265,
    category: 'Rice & Grills',
    image: '/menu/chicken_adobo.jpg',
    tags: ['classic', 'chicken', 'rice'],
    available: true,
    stock: 22,
    prepMinutes: 20,
    featured: false,
  },
  {
    id: 'm-07',
    name: 'Pancit Bihon',
    slug: 'pancit-bihon',
    description:
      'Rice noodles tossed with chicken, shrimp, cabbage, and carrots — the party tray classic.',
    price: 225,
    category: 'Noodles',
    image: '/menu/pancit.webp',
    tags: ['noodles', 'shareable'],
    available: true,
    stock: 16,
    prepMinutes: 18,
    featured: false,
  },
  {
    id: 'm-08',
    name: 'Baked Mac & Cheese',
    slug: 'baked-mac-and-cheese',
    description:
      'Elbow pasta in a three-cheese béchamel, baked under a crisp cheddar crust.',
    price: 255,
    category: 'Noodles',
    image: '/menu/mac_cheese.jpg',
    tags: ['pasta', 'cheesy', 'comfort'],
    available: true,
    stock: 12,
    prepMinutes: 22,
    featured: true,
  },
  {
    id: 'm-09',
    name: 'Halo-Halo',
    slug: 'halo-halo',
    description:
      'Shaved ice layered with beans, nata, leche flan, ube halaya, and a pour of evaporated milk.',
    price: 165,
    category: 'Desserts',
    image: '/menu/halohalo.jpg',
    tags: ['cold', 'sweet'],
    available: true,
    stock: 14,
    prepMinutes: 10,
    featured: true,
  },
  {
    id: 'm-10',
    name: 'Leche Flan',
    slug: 'leche-flan',
    description:
      'Steamed egg custard with a dark caramel top, cut thick and served chilled.',
    price: 145,
    category: 'Desserts',
    image: '/menu/flan.jpg',
    tags: ['custard', 'chilled'],
    available: false,
    stock: 0,
    prepMinutes: 8,
    featured: false,
  },
  {
    id: 'm-11',
    name: 'Calamansi Soda',
    slug: 'calamansi-soda',
    description:
      'Fresh calamansi pressed to order, topped with soda and a lot of ice.',
    price: 95,
    category: 'Drinks',
    image: '/menu/calamansi.webp',
    tags: ['citrus', 'cold'],
    available: true,
    stock: 30,
    prepMinutes: 5,
    featured: false,
  },
  {
    id: 'm-12',
    name: "Sago't Gulaman",
    slug: 'sagot-gulaman',
    description:
      'Brown sugar syrup, chewy sago, and grass jelly over crushed ice. Stir before drinking.',
    price: 90,
    category: 'Drinks',
    image: '/menu/gulaman.jpg',
    tags: ['sweet', 'cold'],
    available: true,
    stock: 25,
    prepMinutes: 5,
    featured: false,
  },
]

function orderItem(menuId, qty) {
  const dish = menu.find((item) => item.id === menuId)
  return {
    menuItemId: dish.id,
    name: dish.name,
    price: dish.price,
    qty,
    image: dish.image,
  }
}

function buildOrder({
  id,
  orderNumber,
  userId,
  items,
  createdAt,
  status,
  history,
  delivery,
  review = null,
  cancelReason = null,
  rider = null,
}) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0)
  const deliveryFee = subtotal >= 1000 ? 0 : 49
  return {
    id,
    orderNumber,
    userId,
    items,
    subtotal,
    deliveryFee,
    total: subtotal + deliveryFee,
    delivery,
    status,
    statusHistory: history,
    rider,
    review,
    cancelReason,
    createdAt,
    updatedAt: history[history.length - 1]?.at ?? createdAt,
  }
}

const orders = [
  buildOrder({
    id: 'o-1001',
    orderNumber: 'FOS-1001',
    userId: 'u-maria',
    items: [orderItem('m-06', 1), orderItem('m-01', 1), orderItem('m-11', 2)],
    createdAt: iso(5, 40),
    status: 'delivered',
    history: [
      { status: 'pending', at: iso(5, 40) },
      { status: 'preparing', at: iso(5, 32) },
      { status: 'out_for_delivery', at: iso(5, 12) },
      { status: 'delivered', at: iso(5, 2) },
    ],
    delivery: {
      address: 'Blk 4 Lot 12, Brgy. Biwas, Tanza, Cavite',
      contact: '09181234567',
      paymentMethod: 'cod',
      notes: 'Leave with the guard if I do not answer.',
    },
    review: {
      rating: 5,
      comment: 'Adobo was unreal. The lumpia still had a crunch after delivery.',
      createdAt: iso(5, 0),
    },
    rider: {
      name: 'Rico Bautista',
      phone: '09176543210',
      vehicle: 'Honda Click · NCR 4821',
    },
  }),
  buildOrder({
    id: 'o-1002',
    orderNumber: 'FOS-1002',
    userId: 'u-maria',
    items: [orderItem('m-03', 2), orderItem('m-09', 1)],
    createdAt: iso(0, 45),
    status: 'out_for_delivery',
    history: [
      { status: 'pending', at: iso(0, 45) },
      { status: 'preparing', at: iso(0, 38) },
      { status: 'out_for_delivery', at: iso(0, 14) },
    ],
    delivery: {
      address: 'Blk 4 Lot 12, Brgy. Biwas, Tanza, Cavite',
      contact: '09181234567',
      paymentMethod: 'gcash',
      notes: '',
    },
    rider: {
      name: 'Rico Bautista',
      phone: '09176543210',
      vehicle: 'Honda Click · NCR 4821',
    },
  }),
  buildOrder({
    id: 'o-1003',
    orderNumber: 'FOS-1003',
    userId: 'u-jose',
    items: [orderItem('m-08', 1), orderItem('m-12', 1)],
    createdAt: iso(0, 8),
    status: 'pending',
    history: [{ status: 'pending', at: iso(0, 8) }],
    delivery: {
      address: '22 Rizal Street, Brgy. Poblacion, Tanza, Cavite',
      contact: '09191234567',
      paymentMethod: 'cod',
      notes: 'Extra utensils please.',
    },
  }),
  buildOrder({
    id: 'o-1004',
    orderNumber: 'FOS-1004',
    userId: 'u-jose',
    items: [orderItem('m-05', 1), orderItem('m-07', 1)],
    createdAt: iso(2, 90),
    status: 'delivered',
    history: [
      { status: 'pending', at: iso(2, 90) },
      { status: 'preparing', at: iso(2, 82) },
      { status: 'out_for_delivery', at: iso(2, 60) },
      { status: 'delivered', at: iso(2, 48) },
    ],
    delivery: {
      address: '22 Rizal Street, Brgy. Poblacion, Tanza, Cavite',
      contact: '09191234567',
      paymentMethod: 'card',
      notes: '',
    },
  }),
  buildOrder({
    id: 'o-1005',
    orderNumber: 'FOS-1005',
    userId: 'u-maria',
    items: [orderItem('m-04', 1)],
    createdAt: iso(12, 30),
    status: 'cancelled',
    history: [
      { status: 'pending', at: iso(12, 30) },
      {
        status: 'cancelled',
        at: iso(12, 24),
        note: 'Changed my mind',
      },
    ],
    delivery: {
      address: 'Blk 4 Lot 12, Brgy. Biwas, Tanza, Cavite',
      contact: '09181234567',
      paymentMethod: 'cod',
      notes: '',
    },
    cancelReason: 'Changed my mind',
  }),
]

export const seed = {
  version: 3,
  users,
  categories,
  menu,
  orders,
  heroImage: HERO_IMAGE,
}
