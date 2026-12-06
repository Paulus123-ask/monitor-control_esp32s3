// Konfigurasi umum
const API='';        // kosong = server yang sama (ESP32)
const POLL_MS=2000;  // interval polling sensor
const $=id=>document.getElementById(id);
// Firebase Realtime Database (kosongkan FB_URL untuk mode langsung ke ESP32)
const FB_URL='https://rekinsa-iot-default-rtdb.asia-southeast1.firebasedatabase.app';       // contoh: https://nama-project-default-rtdb.asia-southeast1.firebasedatabase.app
const FB_NODE='Rekinsa/kelompok1';  // ganti angka 1 dengan nomor kelompok Anda
