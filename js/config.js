// Konfigurasi umum
const API='';        // kosong = server yang sama (ESP32)
const POLL_MS=2000;
const $=id=>document.getElementById(id);

// --- MQTT (HiveMQ Cloud, WebSocket + TLS) ---
const MQTT_URL='wss://broker.hivemq.com:8884/mqtt';   // broker publik HiveMQ (hanya untuk uji coba)
const MQTT_USER='';   // kredensial KHUSUS dashboard (terlihat publik di kode web!)
const MQTT_PASS='';
const MQTT_PREFIX='aquarium/41e461ea9cb9';   // samakan dengan MQTT_PREFIX di secrets.h

// --- Firebase (login + riwayat) ---
const FB_API_KEY='AIzaSyCawIEZa1grnXMJ--Pq09aePfg9wZdYb78';  // Project settings > General > Web API Key
const FB_URL='https://rekinsa-iot-default-rtdb.asia-southeast1.firebasedatabase.app';      // contoh: https://nama-project-default-rtdb.asia-southeast1.firebasedatabase.app
const FB_NODE='aquarium/utama';                        // samakan dengan FB_NODE di secrets.h
const ADMIN_EMAILS=['paulusadidama123@gmail.com'];               // boleh mengontrol; email lain hanya melihat
