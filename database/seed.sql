-- Local demo accounts: demo@campusfix.test and aina@campusfix.test
-- Password for both: Demo@1234   Security answer for both: blue
-- Coordinates are approximate points around UUM Sintok. Adjust them if you like.
SET NAMES utf8mb4;
INSERT INTO users (id, full_name, email, password_hash, security_question, security_answer_hash) VALUES
(1, 'Demo Student', 'demo@campusfix.test', '$2y$10$cPCXQyZZhUmrxFiclOh7Me4JfBtPB/4ZgHBlkxPo.3fBNR8L/gF1i', 'What is your favourite colour?', '$2y$10$JWrW.kz1JVx/.OhZlii7iOfP/VvebLSrm6UYzOOzX905txuHI8Ufa'),
(2, 'Aina Tester', 'aina@campusfix.test', '$2y$10$cPCXQyZZhUmrxFiclOh7Me4JfBtPB/4ZgHBlkxPo.3fBNR8L/gF1i', 'What is your favourite colour?', '$2y$10$JWrW.kz1JVx/.OhZlii7iOfP/VvebLSrm6UYzOOzX905txuHI8Ufa');

INSERT INTO reports (user_id, title, description, category, building, severity, status, latitude, longitude, created_at) VALUES
(1, 'Exposed wire near stairs', 'A wire is hanging beside the ground floor stairs.', 'electrical', 'School of Computing', 'high', 'pending', 6.4676000, 100.5072000, NOW() - INTERVAL 9 DAY),
(1, 'Leaking tap in washroom', 'The second tap keeps dripping and the floor is wet.', 'plumbing', 'Sultanah Bahiyah Library', 'medium', 'in_progress', 6.4632000, 100.5055000, NOW() - INTERVAL 5 DAY),
(1, 'Broken chair in DKG 2', 'Back row chair has a cracked leg.', 'furniture', 'DKG 2', 'low', 'resolved', 6.4655000, 100.5049000, NOW() - INTERVAL 20 DAY),
(2, 'No Wi-Fi on level 2', 'Wi-Fi drops every few minutes in the study area.', 'network', 'Sultanah Bahiyah Library', 'medium', 'pending', 6.4633000, 100.5057000, NOW() - INTERVAL 3 DAY),
(2, 'Overflowing rubbish bin', 'The bin outside the cafe has not been emptied.', 'cleanliness', 'Varsity Mall', 'low', 'pending', 6.4611000, 100.5021000, NOW() - INTERVAL 1 DAY),
(2, 'Corridor light not working', 'The whole corridor is dark at night.', 'electrical', 'DKG 5', 'high', 'in_progress', 6.4660000, 100.5061000, NOW() - INTERVAL 7 DAY),
(1, 'Blocked drain after rain', 'Water collects at the entrance when it rains.', 'plumbing', 'School of Computing', 'high', 'pending', 6.4674000, 100.5069000, NOW() - INTERVAL 14 DAY),
(2, 'Projector screen stuck', 'The screen does not roll down.', 'other', 'DKG 2', 'medium', 'resolved', NULL, NULL, NOW() - INTERVAL 30 DAY);
