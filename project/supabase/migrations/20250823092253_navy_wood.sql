/*
  # Add sample traffic data for analytics demonstration

  1. Sample Data
    - Creates sample upload records for traffic data files
    - Adds corresponding traffic metrics with realistic patterns
    - Includes hourly patterns, vehicle type distributions, and location data

  2. Data Structure
    - Mock Excel uploads with processed status
    - Traffic metrics showing peak hours, vehicle distributions
    - Realistic Indian city traffic patterns (Mumbai, Delhi, Bangalore)

  3. Purpose
    - Demonstrates traffic analytics functionality
    - Shows charts and insights without requiring actual file uploads
    - Provides immediate value for users exploring the platform
*/

-- Insert sample upload records
INSERT INTO uploads (id, user_id, filename, file_url, file_type, rows_count, status, created_at) VALUES
(
  gen_random_uuid(),
  auth.uid(),
  'mumbai_traffic_jan2025.xlsx',
  'https://example.com/sample-file.xlsx',
  'xlsx',
  2847,
  'processed',
  now() - interval '2 days'
),
(
  gen_random_uuid(),
  auth.uid(),
  'delhi_morning_rush.csv',
  'https://example.com/sample-file2.csv',
  'csv',
  1523,
  'processed',
  now() - interval '5 days'
),
(
  gen_random_uuid(),
  auth.uid(),
  'bangalore_weekend_traffic.xlsx',
  'https://example.com/sample-file3.xlsx',
  'xlsx',
  3241,
  'processed',
  now() - interval '1 week'
);

-- Insert corresponding traffic metrics
INSERT INTO traffic_metrics (id, upload_id, summary, created_at)
SELECT 
  gen_random_uuid(),
  u.id,
  CASE 
    WHEN u.filename LIKE '%mumbai%' THEN jsonb_build_object(
      'totalVehicles', 15420,
      'peakHour', '18:00',
      'byVehicleType', jsonb_build_object(
        'car', 6890,
        'bike', 4230,
        'bus', 1240,
        'truck', 890,
        'auto', 2170
      ),
      'topLocations', jsonb_build_array(
        jsonb_build_object('location', 'Bandra-Kurla Complex', 'count', 2340),
        jsonb_build_object('location', 'Andheri Junction', 'count', 2180),
        jsonb_build_object('location', 'Powai Circle', 'count', 1950),
        jsonb_build_object('location', 'Worli Sea Link', 'count', 1820),
        jsonb_build_object('location', 'Dadar Station', 'count', 1670)
      ),
      'hourlyPattern', jsonb_build_object(
        '6', 890, '7', 1450, '8', 2340, '9', 2890, '10', 1980,
        '11', 1560, '12', 1780, '13', 1690, '14', 1420, '15', 1890,
        '16', 2450, '17', 2780, '18', 3120, '19', 2890, '20', 2340,
        '21', 1890, '22', 1450, '23', 980, '0', 560, '1', 340,
        '2', 230, '3', 180, '4', 290, '5', 560
      ),
      'processedAt', now()
    )
    WHEN u.filename LIKE '%delhi%' THEN jsonb_build_object(
      'totalVehicles', 8940,
      'peakHour', '8:00',
      'byVehicleType', jsonb_build_object(
        'car', 3890,
        'bike', 2340,
        'bus', 890,
        'truck', 560,
        'auto', 1260
      ),
      'topLocations', jsonb_build_array(
        jsonb_build_object('location', 'Connaught Place', 'count', 1890),
        jsonb_build_object('location', 'India Gate Circle', 'count', 1670),
        jsonb_build_object('location', 'Karol Bagh', 'count', 1450),
        jsonb_build_object('location', 'Rajouri Garden', 'count', 1230),
        jsonb_build_object('location', 'Lajpat Nagar', 'count', 1120)
      ),
      'hourlyPattern', jsonb_build_object(
        '6', 560, '7', 1230, '8', 1890, '9', 1670, '10', 1340,
        '11', 1120, '12', 1290, '13', 1180, '14', 980, '15', 1340,
        '16', 1780, '17', 2120, '18', 1890, '19', 1560, '20', 1230,
        '21', 980, '22', 780, '23', 560, '0', 340, '1', 230,
        '2', 180, '3', 120, '4', 180, '5', 340
      ),
      'processedAt', now()
    )
    ELSE jsonb_build_object(
      'totalVehicles', 12680,
      'peakHour', '17:00',
      'byVehicleType', jsonb_build_object(
        'car', 5890,
        'bike', 3450,
        'bus', 1120,
        'truck', 780,
        'auto', 1440
      ),
      'topLocations', jsonb_build_array(
        jsonb_build_object('location', 'Electronic City', 'count', 2340),
        jsonb_build_object('location', 'Whitefield Junction', 'count', 2120),
        jsonb_build_object('location', 'Koramangala', 'count', 1890),
        jsonb_build_object('location', 'Indiranagar', 'count', 1670),
        jsonb_build_object('location', 'MG Road', 'count', 1450)
      ),
      'hourlyPattern', jsonb_build_object(
        '6', 780, '7', 1340, '8', 2120, '9', 2450, '10', 1890,
        '11', 1560, '12', 1780, '13', 1670, '14', 1450, '15', 1890,
        '16', 2340, '17', 2780, '18', 2560, '19', 2230, '20', 1890,
        '21', 1450, '22', 1120, '23', 780, '0', 450, '1', 290,
        '2', 180, '3', 120, '4', 230, '5', 450
      ),
      'processedAt', now()
    )
  END,
  u.created_at
FROM uploads u
WHERE u.user_id = auth.uid();