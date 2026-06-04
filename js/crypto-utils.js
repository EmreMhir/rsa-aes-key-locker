/* =============================================================
   crypto-utils.js
   RSA-OAEP + SHA-256 helpers + AES key generator + fingerprints
   ============================================================= */

const RSA_ALGORITHM = 'RSA-OAEP';
const RSA_HASH = 'SHA-256';

function assertWebCryptoAvailable() {
  if (!window.crypto || !window.crypto.subtle) {
    throw new Error('Bu tarayıcı Web Crypto API desteklemiyor. Güncel Chrome, Edge veya Firefox kullanın.');
  }
}

/* ---------- BASE64 / BUFFER HELPERS ---------- */
function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return window.btoa(binary);
}

function base64ToArrayBuffer(base64) {
  const clean = base64.replace(/\s/g, '');
  const binary = window.atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

function arrayBufferToHex(buffer) {
  const bytes = new Uint8Array(buffer);
  return Array.from(bytes)
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

function stringToArrayBuffer(value) {
  return new TextEncoder().encode(value).buffer;
}

function arrayBufferToString(buffer) {
  return new TextDecoder().decode(buffer);
}

/* ---------- PEM HELPERS ---------- */
function formatPem(base64Body, type) {
  const lines = base64Body.match(/.{1,64}/g) || [];
  return `-----BEGIN ${type}-----\n${lines.join('\n')}\n-----END ${type}-----`;
}

function pemToArrayBuffer(pem, type) {
  const normalized = pem.trim();
  const begin = `-----BEGIN ${type}-----`;
  const end = `-----END ${type}-----`;

  if (!normalized.includes(begin) || !normalized.includes(end)) {
    throw new Error(`${type} formatı hatalı. PEM başlığı (-----BEGIN ${type}-----) bulunamadı.`);
  }

  const base64 = normalized
    .replace(begin, '')
    .replace(end, '')
    .replace(/\s/g, '');

  if (!base64) {
    throw new Error(`${type} içeriği boş.`);
  }

  return base64ToArrayBuffer(base64);
}

/* ---------- RSA KEY OPERATIONS ---------- */
async function generateRSAKeyPair(modulusLength = 3072) {
  assertWebCryptoAvailable();
  return window.crypto.subtle.generateKey(
    {
      name: RSA_ALGORITHM,
      modulusLength,
      publicExponent: new Uint8Array([1, 0, 1]),
      hash: RSA_HASH,
    },
    true,
    ['encrypt', 'decrypt']
  );
}

async function exportPublicKeyToPem(publicKey) {
  const spki = await window.crypto.subtle.exportKey('spki', publicKey);
  return formatPem(arrayBufferToBase64(spki), 'PUBLIC KEY');
}

async function exportPrivateKeyToPem(privateKey) {
  const pkcs8 = await window.crypto.subtle.exportKey('pkcs8', privateKey);
  return formatPem(arrayBufferToBase64(pkcs8), 'PRIVATE KEY');
}

async function importPublicKeyFromPem(publicKeyPem) {
  assertWebCryptoAvailable();
  const spki = pemToArrayBuffer(publicKeyPem, 'PUBLIC KEY');
  return window.crypto.subtle.importKey(
    'spki', spki,
    { name: RSA_ALGORITHM, hash: RSA_HASH },
    false, ['encrypt']
  );
}

async function importPrivateKeyFromPem(privateKeyPem) {
  assertWebCryptoAvailable();
  const pkcs8 = pemToArrayBuffer(privateKeyPem, 'PRIVATE KEY');
  return window.crypto.subtle.importKey(
    'pkcs8', pkcs8,
    { name: RSA_ALGORITHM, hash: RSA_HASH },
    false, ['decrypt']
  );
}

/* ---------- ENCRYPT / DECRYPT ---------- */
async function encryptAESKeyWithRSA(aesKeyText, publicKeyPem) {
  const publicKey = await importPublicKeyFromPem(publicKeyPem);
  const data = stringToArrayBuffer(aesKeyText);
  const encrypted = await window.crypto.subtle.encrypt(
    { name: RSA_ALGORITHM }, publicKey, data
  );
  return arrayBufferToBase64(encrypted);
}

async function decryptAESKeyWithRSA(encryptedBase64, privateKeyPem) {
  const privateKey = await importPrivateKeyFromPem(privateKeyPem);
  const encryptedBuffer = base64ToArrayBuffer(encryptedBase64);
  const decrypted = await window.crypto.subtle.decrypt(
    { name: RSA_ALGORITHM }, privateKey, encryptedBuffer
  );
  return arrayBufferToString(decrypted);
}

/* ---------- KEY FINGERPRINT ---------- */
/**
 * PEM bir public/private key için SHA-256 fingerprint üretir.
 * Format: "AB:CD:EF:..." (8 byte = 16 karakter gösterim)
 */
async function generatePemFingerprint(pem, type) {
  try {
    const buffer = pemToArrayBuffer(pem, type);
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', buffer);
    const hex = arrayBufferToHex(hashBuffer);
    // İlk 16 karakteri 2'şer 2'şer ":" ile birleştir
    const display = hex.slice(0, 16).match(/.{2}/g).join(':').toUpperCase();
    return display;
  } catch (error) {
    return null;
  }
}

/* ---------- AES KEY GENERATOR ---------- */
/**
 * Belirli uzunlukta rastgele bir AES anahtarı üretir (hex string olarak).
 * bits: 128, 192 veya 256
 */
function generateAESKey(bits = 256) {
  if (![128, 192, 256].includes(bits)) {
    throw new Error('AES anahtarı boyutu 128, 192 veya 256 bit olmalı.');
  }
  const byteLength = bits / 8;
  const bytes = new Uint8Array(byteLength);
  window.crypto.getRandomValues(bytes);
  return arrayBufferToHex(bytes.buffer);
}

/* ---------- DOWNLOAD ---------- */
function downloadTextFile(filename, content) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

/* ---------- CLIPBOARD ---------- */
async function copyFromElement(elementId) {
  const element = document.getElementById(elementId);
  if (!element || !element.value.trim()) {
    throw new Error('Kopyalanacak içerik bulunamadı.');
  }
  await navigator.clipboard.writeText(element.value);
}

async function copyText(text) {
  if (!text) throw new Error('Kopyalanacak içerik boş.');
  await navigator.clipboard.writeText(text);
}

/* ---------- STATUS (legacy, toast tercih edilir) ---------- */
function setStatus(message, type = 'info') {
  const status = document.getElementById('status');
  if (!status) return;
  status.innerHTML = '';
  const icon = type === 'success'
    ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="20 6 9 17 4 12"/></svg>'
    : type === 'error'
      ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>'
      : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>';
  status.innerHTML = `${icon}<span>${message}</span>`;
  status.className = `status ${type}`;
  status.classList.remove('hidden');
}

function clearStatus() {
  const status = document.getElementById('status');
  if (!status) return;
  status.innerHTML = '';
  status.className = 'status hidden';
}

/* ---------- COPY BUTTONS BINDING ---------- */
function bindCopyButtons() {
  document.querySelectorAll('[data-copy]').forEach((button) => {
    button.addEventListener('click', async () => {
      try {
        await copyFromElement(button.dataset.copy);
        if (window.toast) {
          window.toast.success('İçerik panoya kopyalandı.');
        } else {
          setStatus('İçerik panoya kopyalandı.', 'success');
        }
      } catch (error) {
        if (window.toast) {
          window.toast.error(error.message);
        } else {
          setStatus(error.message, 'error');
        }
      }
    });
  });
}

/* ---------- FILE DROP / FILE INPUT HELPER ---------- */
/**
 * Bir textarea elementine drag&drop + tıklayarak dosya yükleme yeteneği ekler.
 * Yüklenen dosyanın içeriği textarea'ya yazılır.
 */
function attachFileDropToTextarea(textareaId, dropZoneId, acceptedExts = ['.pem', '.txt', '.json', '.key']) {
  const textarea = document.getElementById(textareaId);
  const zone = document.getElementById(dropZoneId);
  if (!textarea || !zone) return;

  const fileInput = document.createElement('input');
  fileInput.type = 'file';
  fileInput.accept = acceptedExts.join(',');
  fileInput.style.display = 'none';
  document.body.appendChild(fileInput);

  const readFile = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      textarea.value = e.target.result;
      textarea.dispatchEvent(new Event('input'));
      textarea.dispatchEvent(new Event('change'));
      if (window.toast) window.toast.info(`Dosya yüklendi: ${file.name}`);
    };
    reader.onerror = () => {
      if (window.toast) window.toast.error('Dosya okunamadı.');
    };
    reader.readAsText(file);
  };

  zone.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) readFile(file);
    fileInput.value = '';
  });

  ['dragenter', 'dragover'].forEach(evt =>
    zone.addEventListener(evt, (e) => { e.preventDefault(); zone.classList.add('dragover'); })
  );
  ['dragleave', 'drop'].forEach(evt =>
    zone.addEventListener(evt, (e) => { e.preventDefault(); zone.classList.remove('dragover'); })
  );
  zone.addEventListener('drop', (e) => {
    const file = e.dataTransfer.files[0];
    if (file) readFile(file);
  });
}

document.addEventListener('DOMContentLoaded', bindCopyButtons);
