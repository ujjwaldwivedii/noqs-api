INSERT INTO merchants (merchant_id, merchant_code, name) VALUES
    (1, 'MRC001', 'NoQs Cafe Group'),
    (2, 'MRC002', 'Spice Route Foods');

INSERT INTO branches (branch_id, merchant_id, branch_code, name, city, is_active) VALUES
    (1, 1, 'LKO-01', 'Hazratganj',      'Lucknow', 1),
    (2, 1, 'LKO-02', 'Gomti Nagar',     'Lucknow', 1),
    (3, 1, 'DEL-01', 'Connaught Place', 'Delhi',   1),
    (4, 2, 'KNP-01', 'Civil Lines',     'Kanpur',  1);

INSERT INTO menu_items (item_id, category, name, description, image, price) VALUES
    (1, 'Snacks',   'Crispy Samosa', 'Potato and pea filling with mint chutney.', '/images/samosa.jpg', 30),
    (2, 'Snacks',   'Grilled Paneer and Vegetable Club Sandwich', 'Toasted multigrain bread with paneer, capsicum, onion, tomato and green chutney.', '/images/sandwich.jpg', 120),
    (3, 'Drinks',   'Masala Chai', 'Hot spiced tea.', '/images/tea.jpg', 20),
    (4, 'Drinks',   'Cold Coffee', 'Chilled coffee with ice cream.', '/images/cold-coffee.jpg', 80),
    (5, 'Drinks',   'Fresh Orange Juice', 'Press to order.', '/images/juice.jpg', 60),
    (6, 'Meals',    'Mini North Indian Thali', 'Dal, paneer, rice, two rotis and salad.', '/images/thali.jpg', 150),
    (7, 'Meals',    'Veg Hakka Noodles', 'Wok-tossed noodles with vegetables.', '/images/noodles.jpg', 100),
    (8, 'Desserts', 'Brownie', 'Warm chocolate brownie with hot fudge sauce and vanilla ice cream.', '/images/brownie.jpg', 90);