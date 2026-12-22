"""Demo catalog used to seed an empty database.

Edit the lists below to change what a fresh deployment ships with. Images are
served from Unsplash's CDN (free to use under the Unsplash License).
"""


def unsplash(photo_id: str, width: int = 1200) -> str:
    return f"https://images.unsplash.com/photo-{photo_id}?auto=format&fit=crop&w={width}&q=80"


CATEGORIES = [
    {
        "name": "Workspace",
        "description": "Thoughtful tools for focused, unhurried work.",
        "image_url": unsplash("1507473885765-e6ed057f782c"),
    },
    {
        "name": "Everyday Carry",
        "description": "Useful pieces built for life on the move.",
        "image_url": unsplash("1553062407-98eeb64c6a62"),
    },
    {
        "name": "Home & Living",
        "description": "Small comforts that make a space feel like yours.",
        "image_url": unsplash("1586023492125-27b2c045efd7"),
    },
    {
        "name": "Audio",
        "description": "Sound gear for deep work and long commutes.",
        "image_url": unsplash("1505740420928-5e560c06d30e"),
    },
]

# `category` refers to a name in CATEGORIES.
PRODUCTS = [
    {
        "name": "Arc Desk Lamp",
        "description": "A warm, fully articulating steel lamp for focused work and quiet evenings. Weighted base, dimmable LED.",
        "price": 89.00,
        "stock_quantity": 18,
        "image": "1507473885765-e6ed057f782c",
        "category": "Workspace",
    },
    {
        "name": "Field Notes Set",
        "description": "Three lay-flat, dot-grid notebooks for sketches, plans, and passing ideas. Recycled paper.",
        "price": 24.00,
        "stock_quantity": 42,
        "image": "1531346878377-a5be20888e57",
        "category": "Workspace",
    },
    {
        "name": "Everyday Canvas Tote",
        "description": "A sturdy waxed-canvas carryall with room for a laptop, a book, and the daily essentials.",
        "price": 38.00,
        "stock_quantity": 26,
        "image": "1544816155-12df9643f363",
        "category": "Everyday Carry",
    },
    {
        "name": "Morning Mug",
        "description": "A weighty matte stoneware mug that keeps its warmth through the first slow coffee of the day.",
        "price": 22.00,
        "stock_quantity": 31,
        "image": "1514228742587-6b1558fcca3d",
        "category": "Home & Living",
    },
    {
        "name": "Grove Ceramic Planter",
        "description": "A glazed planter in soft mint that brings a gentler edge to a desk or shelf. Drainage included.",
        "price": 46.00,
        "stock_quantity": 14,
        "image": "1485955900006-10f4d324d411",
        "category": "Home & Living",
    },
    {
        "name": "Halo Pendant Light",
        "description": "A spun-aluminium pendant that throws a soft pool of light over a table or reading nook.",
        "price": 74.00,
        "stock_quantity": 12,
        "image": "1513506003901-1e6a229e2d15",
        "category": "Home & Living",
    },
    {
        "name": "Tactile Mechanical Keyboard",
        "description": "A compact 75% board with hot-swappable switches and sculpted PBT keycaps in playful colourways.",
        "price": 149.00,
        "stock_quantity": 9,
        "image": "1595225476474-87563907a212",
        "category": "Workspace",
    },
    {
        "name": "Contour Wireless Mouse",
        "description": "A quiet, low-profile mouse shaped to rest the hand. Months of battery on a single charge.",
        "price": 49.00,
        "stock_quantity": 27,
        "image": "1527864550417-7fd91fc51a46",
        "category": "Workspace",
    },
    {
        "name": "Commuter Backpack",
        "description": "Weather-resistant, with a padded 16\" laptop sleeve and a clamshell main compartment.",
        "price": 119.00,
        "stock_quantity": 16,
        "image": "1553062407-98eeb64c6a62",
        "category": "Everyday Carry",
    },
    {
        "name": "Insulated Steel Bottle",
        "description": "Double-wall stainless steel in sage. Cold for 24 hours, hot for 12, and leak-proof in a bag.",
        "price": 32.00,
        "stock_quantity": 40,
        "image": "1602143407151-7111542de6e8",
        "category": "Everyday Carry",
    },
    {
        "name": "Minimal Analog Watch",
        "description": "A clean, numeral-free dial on a soft silicone strap. Sapphire crystal, 5 ATM water resistance.",
        "price": 129.00,
        "stock_quantity": 11,
        "image": "1523275335684-37898b6baf30",
        "category": "Everyday Carry",
    },
    {
        "name": "Shell Lounge Chair",
        "description": "A moulded shell seat on slim oak legs with a steel footrest. Works at a counter or a desk.",
        "price": 189.00,
        "stock_quantity": 6,
        "image": "1581539250439-c96689b516dd",
        "category": "Home & Living",
    },
    {
        "name": "Stoneware Cup Set",
        "description": "Four hand-thrown, speckled cups with a raw clay foot. No two glazes come out quite alike.",
        "price": 54.00,
        "stock_quantity": 20,
        "image": "1610701596007-11502861dcfa",
        "category": "Home & Living",
    },
    {
        "name": "Studio Headphones",
        "description": "Closed-back, over-ear headphones with active noise cancelling and a 40-hour battery.",
        "price": 229.00,
        "stock_quantity": 13,
        "image": "1505740420928-5e560c06d30e",
        "category": "Audio",
    },
    {
        "name": "Halo On-Ear Headphones",
        "description": "Lightweight on-ears with leather cushions and a brushed-metal finish. Folds flat for travel.",
        "price": 139.00,
        "stock_quantity": 17,
        "image": "1484704849700-f032a568e944",
        "category": "Audio",
    },
    {
        "name": "Oak Step Stool",
        "description": "Solid white oak with a pale wash. Reach the top shelf, then use it as a plant stand.",
        "price": 68.00,
        "stock_quantity": 15,
        "image": "1503602642458-232111445657",
        "category": "Home & Living",
    },
]
