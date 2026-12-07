CREATE TABLE Customers (
    customer_id SERIAL PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    phone_number VARCHAR(15) NOT NULL,
    birth_date DATE NOT NULL
);

CREATE TYPE status_book AS ENUM ('Оплачено', 'Отменено', 'Ожидание подтверждения', 'Обработка', 'Ошибка оплаты', 'Истекло время бронирования');

CREATE TABLE Bookings (
    booking_id SERIAL PRIMARY KEY,
    customer_id INT REFERENCES Customers(customer_id),
    date_booking DATE NOT NULL,
    flight_id INT REFERENCES Flights(flight_id),
    seat_id INT REFERENCES Seats(seat_id),
    status_booking status_book DEFAULT 'Ожидание подтверждения' NOT NULL
);

CREATE TABLE Flights (
    flight_id SERIAL PRIMARY KEY,
    date_flight TIMESTAMPTZ NOT NULL,
    airplane_id INT REFERENCES Airplanes(airplane_id),
    airport_id INT REFERENCES Airports(airport_id)
);

CREATE TABLE Airplanes (
    airplane_id SERIAL PRIMARY KEY,
    airline_id INT REFERENCES Airlines(airline_id),
    model VARCHAR(50) NOT NULL
);

CREATE TABLE Airlines (
    airline_id SERIAL PRIMARY KEY,
    name_airline VARCHAR(50) NOT NULL
);

CREATE TABLE Seats (
    seat_id SERIAL PRIMARY KEY,
    airplane_id INT REFERENCES Airplanes(airplane_id),
    name_seat VARCHAR(5) NOT NULL
);

CREATE TABLE Airports (
    airport_id SERIAL PRIMARY KEY,
    name_airport VARCHAR(100) NOT NULL, 
    city_id INT REFERENCES Cities(city_id)
);

CREATE TABLE Cities (
    city_id SERIAL PRIMARY KEY,
    name_city VARCHAR(50) NOT NULL,
    country_id INT REFERENCES Countries(country_id)
);

CREATE TABLE Countries (
    country_id SERIAL PRIMARY KEY,
    name_country VARCHAR(50) NOT NULL
);

INSERT INTO Countries (name_country) VALUES
('Россия'),
('Германия'),
('Франция'),
('Турция'),
('Испания'),
('Италия'),
('Китай'),
('ОАЭ');

INSERT INTO Airlines (name_airline) VALUES
('Аэрофлот'),
('S7 Airlines'),
('Lufthansa'),
('Air France'),
('Turkish Airlines'),
('Emirates'),
('Победа'),
('Россия');

INSERT INTO Cities (name_city, country_id) VALUES
('Москва', 1),
('Санкт-Петербург', 1),
('Казань', 1),
('Берлин', 2),
('Мюнхен', 2),
('Париж', 3),
('Стамбул', 4),
('Барселона', 5),
('Рим', 6),
('Пекин', 7),
('Дубай', 8);

INSERT INTO Airports (name_airport, city_id) VALUES
('Шереметьево', 1),
('Домодедово', 1),
('Пулково', 2),
('Казань (Международный)', 3),
('Берлин-Бранденбург', 4),
('Мюнхен (Франц Йозеф Штраус)', 5),
('Шарль де Голль', 6),
('Стамбул (Истикляль)', 7),
('Барселона-Эль-Прат', 8),
('Фьюмичино', 9),
('Пекин (Дасин)', 10),
('Дубай (Международный)', 11);

INSERT INTO Airplanes (airline_id, model) VALUES
(1, 'Boeing 737-800'),
(1, 'Airbus A320'),
(2, 'Airbus A319'),
(2, 'Boeing 737 MAX 8'),
(3, 'Airbus A350-900'),
(4, 'Boeing 777-300ER'),
(5, 'Airbus A321neo'),
(6, 'Airbus A380-800'),
(7, 'Boeing 737-800'),
(8, 'Sukhoi Superjet 100');

INSERT INTO Seats (airplane_id, name_seat)
SELECT p.id, p.id || chr(64 + s)
FROM (VALUES (1,6),(2,4),(3,4),(4,5),(5,6),(6,6),(7,4),(8,6),(9,5),(10,4)) AS p(id, cnt)
CROSS JOIN generate_series(1, 6) AS s
WHERE s <= p.cnt
ORDER BY p.id, s;

INSERT INTO Flights (date_flight, airplane_id, airport_id) VALUES
('2026-10-05 09:00:00+03', 1, 8),
('2026-10-12 14:30:00+03', 9, 8),
('2026-10-20 07:15:00+03', 1, 12),
('2026-11-03 11:40:00+01', 5, 5),
('2026-11-08 16:05:00+03', 9, 8),
('2026-11-15 06:50:00+03', 2, 3),
('2026-11-22 19:20:00+01', 6, 7),
('2026-12-05 10:10:00+03', 7, 8),
('2026-12-12 23:00:00+04', 8, 12),
('2026-12-20 13:25:00+01', 3, 10),
('2027-01-10 08:00:00+03', 1, 9),
('2027-01-18 15:45:00+08', 5, 11);

INSERT INTO Customers (full_name, phone_number, birth_date) VALUES
('Орлов Андрей Сергеевич', '+79151112233', '1990-03-15'),
('Белова Наталья Игоревна', '+79152223344', '1988-11-23'),
('Громов Виктор Павлович', '+79153334455', '1995-03-08'),
('Лебедева Ирина Олеговна', '+79154445566', '1992-07-30'),
('Ковалёв Максим Андреевич', '+79155556677', '1985-12-12'),
('Зайцева Полина Дмитриевна', '+79156667788', '1999-03-25'),
('Крылов Станислав Юрьевич', '+79157778899', '1979-09-05'),
('Попова Елена Викторовна', '+79158889900', '2000-04-18'),
('Захаров Роман Николаевич', '+79159990011', '1969-06-22'),
('Шарова Анастасия Романовна', '+79150001122', '1993-11-10');

INSERT INTO Bookings (customer_id, date_booking, flight_id, seat_id, status_booking) VALUES
(1, '2026-09-20', 1, 1, 'Оплачено'),
(2, '2026-09-21', 1, 2, 'Оплачено'),
(3, '2026-09-28', 2, 42, 'Оплачено'),
(4, '2026-10-02', 3, 3, 'Оплачено'),
(5, '2026-10-10', 4, 20, 'Оплачено'),
(6, '2026-10-18', 5, 43, 'Отменено'),
(7, '2026-11-02', 5, 44, 'Оплачено'),
(8, '2026-11-05', 6, 7, 'Оплачено'),
(9, '2026-11-09', 7, 26, 'Ошибка оплаты'),
(10, '2026-11-12', 8, 32, 'Оплачено'),
(1, '2026-11-14', 8, 33, 'Оплачено'),
(2, '2026-11-18', 9, 36, 'Ожидание подтверждения'),
(3, '2026-11-21', 10, 11, 'Обработка'),
(4, '2026-11-25', 11, 4, 'Оплачено'),
(5, '2026-11-28', 12, 21, 'Истекло время бронирования'),
(6, '2026-11-29', 8, 34, 'Оплачено');

-- Найти страну в которую чаще всего летают
SELECT co.name_country, COUNT(*) AS flights_count
FROM Flights f
JOIN Airports a ON a.airport_id = f.airport_id
JOIN Cities c ON c.city_id = a.city_id
JOIN Countries co ON co.country_id = c.country_id
GROUP BY co.name_country
ORDER BY flights_count DESC
LIMIT 1;

-- Сколько совершено бронирований за последний месяц
SELECT COUNT(*) AS bookings_last_month 
FROM Bookings
WHERE date_booking >= '2026-11-01' AND date_booking < '2026-12-01';

-- Среднее количество мест во всех самолетах
SELECT COUNT(*) / (SELECT COUNT(*) FROM Airplanes) AS avg_seats
FROM Seats;

-- Какая модель самолета чаще всего летает
SELECT ap.model, COUNT(*) AS flights_count
FROM Flights f
JOIN Airplanes ap ON ap.airplane_id = f.airplane_id
GROUP BY ap.model
ORDER BY flights_count DESC
LIMIT 1;

-- Найти месяц в котором больше всего день рождений клиентов
SELECT EXTRACT(MONTH FROM birth_date) AS birth_month,
COUNT(*) AS customers_count
FROM Customers
GROUP BY birth_month
ORDER BY customers_count DESC
LIMIT 1;
